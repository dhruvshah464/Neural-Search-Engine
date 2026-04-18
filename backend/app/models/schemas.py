from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

# ==================== Request Models ====================

class DocumentRequest(BaseModel):
    """Model for adding a document to the index"""
    id: str
    title: str
    content: str
    metadata: Optional[dict] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "doc_001",
                "title": "AI in 2024",
                "content": "Artificial Intelligence continues to evolve...",
                "metadata": {"source": "blog", "author": "john"}
            }
        }


class BulkDocumentRequest(BaseModel):
    """Model for bulk adding documents"""
    documents: List[DocumentRequest]
    
    class Config:
        json_schema_extra = {
            "example": {
                "documents": [
                    {
                        "id": "doc_001",
                        "title": "Title 1",
                        "content": "Content 1",
                        "metadata": {}
                    }
                ]
            }
        }


class SearchRequest(BaseModel):
    """Model for search queries"""
    query: str = Field(..., min_length=1, max_length=500)
    top_k: int = Field(10, ge=1, le=100)
    hybrid: bool = Field(True, description="Enable hybrid search (vector + text)")
    min_score: float = Field(0.3, ge=0.0, le=1.0)
    
    class Config:
        json_schema_extra = {
            "example": {
                "query": "machine learning applications",
                "top_k": 5,
                "hybrid": True,
                "min_score": 0.3
            }
        }


class SuggestRequest(BaseModel):
    """Model for auto-suggest requests"""
    prefix: str = Field(..., min_length=1, max_length=100)
    limit: int = Field(5, ge=1, le=20)
    
    class Config:
        json_schema_extra = {
            "example": {
                "prefix": "mach",
                "limit": 5
            }
        }


# ==================== Response Models ====================

class DocumentMetadata(BaseModel):
    """Metadata for a document result"""
    id: str
    title: str
    score: float
    similarity: float
    relevance_score: Optional[float] = None
    custom_metadata: Optional[dict] = None


class SearchResult(BaseModel):
    """Single search result"""
    id: str
    title: str
    content: str
    score: float
    similarity: float
    relevance_score: Optional[float] = None
    metadata: Optional[dict] = None


class SearchResponse(BaseModel):
    """Response for search queries"""
    query: str
    results: List[SearchResult]
    total_results: int
    search_time_ms: float
    hybrid: bool
    
    class Config:
        json_schema_extra = {
            "example": {
                "query": "AI applications",
                "results": [
                    {
                        "id": "doc_001",
                        "title": "AI Title",
                        "content": "AI content...",
                        "score": 0.95,
                        "similarity": 0.92,
                        "relevance_score": 0.94,
                        "metadata": {}
                    }
                ],
                "total_results": 1,
                "search_time_ms": 45.2,
                "hybrid": True
            }
        }


class SuggestResponse(BaseModel):
    """Response for auto-suggest"""
    prefix: str
    suggestions: List[str]
    count: int


class IndexStatistics(BaseModel):
    """Statistics about the index"""
    total_documents: int
    embedding_dimension: int
    embedding_model: str
    index_size_mb: float
    last_updated: datetime
    
    class Config:
        json_schema_extra = {
            "example": {
                "total_documents": 1500,
                "embedding_dimension": 384,
                "embedding_model": "sentence-transformers/all-MiniLM-L6-v2",
                "index_size_mb": 12.5,
                "last_updated": "2024-01-15T10:30:00Z"
            }
        }


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    version: str
    timestamp: datetime


class ErrorResponse(BaseModel):
    """Standard error response"""
    error: str
    detail: Optional[str] = None
    timestamp: datetime
