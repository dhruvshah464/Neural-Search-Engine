import numpy as np
from sentence_transformers import SentenceTransformer
from typing import List, Dict
import torch
import asyncio
from concurrent.futures import ThreadPoolExecutor

from app.config import EMBEDDING_MODEL, EMBEDDING_DIM, BATCH_SIZE


class EmbeddingService:
    """Service for generating embeddings using sentence transformers"""
    
    _instance = None
    _executor = ThreadPoolExecutor(max_workers=2)
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if not self._initialized:
            self.model = SentenceTransformer(EMBEDDING_MODEL)
            self.embedding_dim = EMBEDDING_DIM
            self._initialized = True
    
    async def encode_texts(self, texts: List[str], batch_size: int = BATCH_SIZE) -> np.ndarray:
        """
        Encode texts to embeddings asynchronously
        
        Args:
            texts: List of texts to encode
            batch_size: Batch size for encoding
            
        Returns:
            Array of embeddings with shape (len(texts), embedding_dim)
        """
        loop = asyncio.get_event_loop()
        embeddings = await loop.run_in_executor(
            self._executor,
            self._encode_batch,
            texts,
            batch_size
        )
        return embeddings
    
    def _encode_batch(self, texts: List[str], batch_size: int) -> np.ndarray:
        """Encode texts in batches (blocking operation)"""
        embeddings = self.model.encode(
            texts,
            batch_size=batch_size,
            show_progress_bar=False,
            convert_to_numpy=True
        )
        return embeddings.astype(np.float32)
    
    async def encode_single(self, text: str) -> np.ndarray:
        """Encode a single text"""
        embeddings = await self.encode_texts([text])
        return embeddings[0]
    
    def get_embedding_dim(self) -> int:
        """Get embedding dimension"""
        return self.embedding_dim
    
    def get_model_name(self) -> str:
        """Get model name"""
        return EMBEDDING_MODEL


# Singleton instance
_embedding_service: EmbeddingService | None = None


def get_embedding_service() -> EmbeddingService:
    """Get or create embedding service singleton"""
    global _embedding_service
    if _embedding_service is None:
        _embedding_service = EmbeddingService()
    return _embedding_service
