import numpy as np
from typing import List, Dict, Tuple
import asyncio
import time
from difflib import SequenceMatcher

from app.services.embedding_service import get_embedding_service
from app.services.index_service import get_index_service
from app.config import HYBRID_SEARCH_WEIGHT, MIN_SCORE


class SearchService:
    """Service for semantic and hybrid search"""
    
    def __init__(self):
        self.embedding_service = get_embedding_service()
        self.index_service = get_index_service()
    
    async def vector_search(self, query: str, top_k: int = 10) -> List[Dict]:
        """
        Pure vector-based semantic search
        
        Args:
            query: Search query string
            top_k: Number of results to return
            
        Returns:
            List of search results with scores
        """
        # Generate query embedding
        query_embedding = await self.embedding_service.encode_single(query)
        
        # Search in index
        results = await self.index_service.search(query_embedding, k=top_k * 2)
        
        # Enrich results with full document data
        enriched_results = []
        for doc_id, similarity in results:
            doc = self.index_service.get_document(doc_id)
            if doc:
                enriched_results.append({
                    'id': doc_id,
                    'title': doc['title'],
                    'content': doc['content'],
                    'metadata': doc.get('metadata', {}),
                    'similarity': float(similarity),
                    'score': float(similarity),
                    'search_type': 'vector'
                })
        
        return enriched_results[:top_k]
    
    async def text_search(self, query: str, top_k: int = 10) -> List[Dict]:
        """
        Text-based BM25-like search using fuzzy matching
        
        Args:
            query: Search query string
            top_k: Number of results to return
            
        Returns:
            List of search results with scores
        """
        query_lower = query.lower()
        query_terms = set(query_lower.split())
        
        results = []
        
        # Score all documents
        for doc_id, doc_meta in self.index_service.metadata.items():
            title = doc_meta['title'].lower()
            content = doc_meta['content'].lower()
            full_text = f"{title} {content}"
            
            # Calculate BM25-like score
            score = self._calculate_text_score(
                query_lower,
                query_terms,
                title,
                content,
                full_text
            )
            
            if score > 0:
                results.append({
                    'id': doc_id,
                    'title': doc_meta['title'],
                    'content': doc_meta['content'],
                    'metadata': doc_meta.get('metadata', {}),
                    'relevance_score': float(score),
                    'score': float(score),
                    'search_type': 'text'
                })
        
        # Sort by score
        results.sort(key=lambda x: x['score'], reverse=True)
        
        return results[:top_k]
    
    def _calculate_text_score(
        self,
        query: str,
        query_terms: set,
        title: str,
        content: str,
        full_text: str
    ) -> float:
        """Calculate text similarity score"""
        score = 0.0
        
        # Title matches (higher weight)
        if query in title:
            score += 2.0
        title_term_matches = sum(1 for term in query_terms if term in title)
        score += title_term_matches * 0.5
        
        # Content matches (lower weight)
        if query in content:
            score += 1.0
        content_term_matches = sum(1 for term in query_terms if term in content)
        score += content_term_matches * 0.2
        
        # Fuzzy matching
        ratio = SequenceMatcher(None, query, full_text).ratio()
        score += ratio * 0.3
        
        return score / len(query_terms) if query_terms else 0
    
    async def hybrid_search(
        self,
        query: str,
        top_k: int = 10,
        vector_weight: float = HYBRID_SEARCH_WEIGHT
    ) -> List[Dict]:
        """
        Hybrid search combining vector and text search
        
        Args:
            query: Search query
            top_k: Number of results
            vector_weight: Weight for vector search (0-1)
            
        Returns:
            Combined and ranked results
        """
        text_weight = 1 - vector_weight
        
        # Run both searches in parallel
        vector_results, text_results = await asyncio.gather(
            self.vector_search(query, top_k * 2),
            self.text_search(query, top_k * 2)
        )
        
        # Combine results
        combined = {}
        
        # Add vector search results
        for i, result in enumerate(vector_results):
            doc_id = result['id']
            score = result['similarity'] * vector_weight
            combined[doc_id] = {
                **result,
                'combined_score': score,
                'vector_score': result['similarity'],
                'text_score': 0.0
            }
        
        # Add/merge text search results
        for i, result in enumerate(text_results):
            doc_id = result['id']
            text_score = result['relevance_score'] * text_weight
            
            if doc_id in combined:
                combined[doc_id]['combined_score'] += text_score
                combined[doc_id]['text_score'] = result['relevance_score']
            else:
                combined[doc_id] = {
                    **result,
                    'combined_score': text_score,
                    'vector_score': 0.0,
                    'text_score': result['relevance_score']
                }
        
        # Sort by combined score
        sorted_results = sorted(
            combined.values(),
            key=lambda x: x['combined_score'],
            reverse=True
        )
        
        # Update score field and return top_k
        for result in sorted_results:
            result['score'] = result['combined_score']
        
        return sorted_results[:top_k]
    
    async def search(
        self,
        query: str,
        top_k: int = 10,
        hybrid: bool = True,
        min_score: float = MIN_SCORE
    ) -> Tuple[List[Dict], float]:
        """
        Main search method
        
        Args:
            query: Search query
            top_k: Number of results
            hybrid: Use hybrid search or pure vector
            min_score: Minimum score threshold
            
        Returns:
            Tuple of (results, search_time_ms)
        """
        start_time = time.time()
        
        if hybrid:
            results = await self.hybrid_search(query, top_k)
        else:
            results = await self.vector_search(query, top_k)
        
        # Filter by minimum score
        filtered_results = [r for r in results if r.get('score', 0) >= min_score]
        
        search_time_ms = (time.time() - start_time) * 1000
        
        return filtered_results, search_time_ms
    
    async def get_suggestions(self, prefix: str, limit: int = 5) -> List[str]:
        """
        Get auto-suggestions based on prefix
        
        Args:
            prefix: Prefix to search for
            limit: Number of suggestions
            
        Returns:
            List of suggested titles/queries
        """
        prefix_lower = prefix.lower()
        suggestions = []
        
        # Search in titles
        for doc_id, doc_meta in self.index_service.metadata.items():
            title = doc_meta['title'].lower()
            if title.startswith(prefix_lower):
                suggestions.append((doc_meta['title'], 1.0))
            elif prefix_lower in title:
                # Partial match
                idx = title.find(prefix_lower)
                score = 0.7 - (idx / len(title) * 0.2)  # Earlier match = higher score
                suggestions.append((doc_meta['title'], score))
        
        # Sort by score
        suggestions.sort(key=lambda x: x[1], reverse=True)
        
        # Deduplicate and return top suggestions
        seen = set()
        unique_suggestions = []
        for suggestion, _ in suggestions:
            if suggestion not in seen:
                seen.add(suggestion)
                unique_suggestions.append(suggestion)
                if len(unique_suggestions) >= limit:
                    break
        
        return unique_suggestions


# Singleton instance
_search_service: SearchService | None = None


def get_search_service() -> SearchService:
    """Get or create search service singleton"""
    global _search_service
    if _search_service is None:
        _search_service = SearchService()
    return _search_service
