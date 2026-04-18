import faiss
import json
import numpy as np
from typing import List, Dict, Tuple, Optional
from pathlib import Path
from datetime import datetime
import asyncio

from app.config import (
    FAISS_INDEX_PATH,
    FAISS_METADATA_PATH,
    EMBEDDING_DIM,
    TOP_K,
    MIN_SCORE
)
from app.services.embedding_service import get_embedding_service


class IndexService:
    """Service for managing FAISS index and document metadata"""
    
    def __init__(self):
        self.index_path = Path(FAISS_INDEX_PATH)
        self.metadata_path = Path(FAISS_METADATA_PATH)
        self.embedding_service = get_embedding_service()
        self.index = None
        self.metadata = {}
        self.id_to_index = {}
        self._load_or_create_index()
    
    def _load_or_create_index(self):
        """Load existing index or create new one"""
        if self.index_path.exists() and self.metadata_path.exists():
            self.index = faiss.read_index(str(self.index_path))
            with open(self.metadata_path, 'r') as f:
                data = json.load(f)
                self.metadata = data.get('metadata', {})
                self.id_to_index = data.get('id_to_index', {})
        else:
            # Create new index (L2 distance metric)
            self.index = faiss.IndexFlatL2(EMBEDDING_DIM)
            self.metadata = {}
            self.id_to_index = {}
    
    async def add_documents(self, documents: List[Dict]) -> int:
        """
        Add documents to the index
        
        Args:
            documents: List of dicts with 'id', 'title', 'content', 'metadata'
            
        Returns:
            Number of documents added
        """
        if not documents:
            return 0
        
        # Extract content for embedding
        contents = [f"{doc['title']} {doc['content']}" for doc in documents]
        
        # Generate embeddings
        embeddings = await self.embedding_service.encode_texts(contents)
        
        # Normalize for better performance
        faiss.normalize_L2(embeddings)
        
        # Add to index
        start_idx = self.index.ntotal
        self.index.add(embeddings)
        
        # Store metadata
        for i, doc in enumerate(documents):
            doc_id = doc['id']
            idx = start_idx + i
            self.id_to_index[doc_id] = idx
            self.metadata[doc_id] = {
                'title': doc['title'],
                'content': doc['content'],
                'metadata': doc.get('metadata', {}),
                'added_at': datetime.now().isoformat()
            }
        
        # Save index and metadata
        await asyncio.get_event_loop().run_in_executor(
            None,
            self._save_index
        )
        
        return len(documents)
    
    def _save_index(self):
        """Save index and metadata to disk"""
        self.index_path.parent.mkdir(parents=True, exist_ok=True)
        faiss.write_index(self.index, str(self.index_path))
        
        self.metadata_path.parent.mkdir(parents=True, exist_ok=True)
        with open(self.metadata_path, 'w') as f:
            json.dump({
                'metadata': self.metadata,
                'id_to_index': self.id_to_index,
                'last_updated': datetime.now().isoformat()
            }, f, indent=2)
    
    async def search(self, query_embedding: np.ndarray, k: int = TOP_K) -> List[Tuple[str, float]]:
        """
        Search for similar documents
        
        Args:
            query_embedding: Query embedding vector
            k: Number of results to return
            
        Returns:
            List of (doc_id, score) tuples
        """
        if self.index.ntotal == 0:
            return []
        
        # Prepare query
        query = query_embedding.reshape(1, -1).astype(np.float32)
        faiss.normalize_L2(query)
        
        # Search
        distances, indices = await asyncio.get_event_loop().run_in_executor(
            None,
            lambda: self.index.search(query, k)
        )
        
        # Convert indices back to doc_ids
        results = []
        index_to_id = {v: k for k, v in self.id_to_index.items()}
        
        for i, distance in enumerate(distances[0]):
            idx = indices[0][i]
            if idx in index_to_id:
                doc_id = index_to_id[idx]
                # Convert L2 distance to similarity score (0-1)
                similarity = 1 / (1 + distance)
                results.append((doc_id, similarity))
        
        return results
    
    def get_document(self, doc_id: str) -> Optional[Dict]:
        """Get document by ID"""
        if doc_id in self.metadata:
            return {
                'id': doc_id,
                **self.metadata[doc_id]
            }
        return None
    
    def get_statistics(self) -> Dict:
        """Get index statistics"""
        index_size = self.index_path.stat().st_size / (1024 * 1024) if self.index_path.exists() else 0
        
        return {
            'total_documents': self.index.ntotal,
            'embedding_dimension': EMBEDDING_DIM,
            'embedding_model': self.embedding_service.get_model_name(),
            'index_size_mb': round(index_size, 2),
            'last_updated': datetime.now().isoformat()
        }
    
    async def delete_document(self, doc_id: str) -> bool:
        """
        Note: FAISS doesn't support true deletion. This marks as deleted.
        For production, use FAISS IDMap wrapper
        """
        if doc_id in self.metadata:
            del self.metadata[doc_id]
            if doc_id in self.id_to_index:
                del self.id_to_index[doc_id]
            await asyncio.get_event_loop().run_in_executor(
                None,
                self._save_index
            )
            return True
        return False
    
    async def clear_index(self):
        """Clear all documents from index"""
        self.index = faiss.IndexFlatL2(EMBEDDING_DIM)
        self.metadata = {}
        self.id_to_index = {}
        await asyncio.get_event_loop().run_in_executor(
            None,
            self._save_index
        )


# Singleton instance
_index_service: IndexService | None = None


def get_index_service() -> IndexService:
    """Get or create index service singleton"""
    global _index_service
    if _index_service is None:
        _index_service = IndexService()
    return _index_service
