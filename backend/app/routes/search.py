from fastapi import APIRouter, HTTPException, Query
from datetime import datetime
from app.models.schemas import (
    DocumentRequest,
    BulkDocumentRequest,
    SearchRequest,
    SearchResponse,
    SuggestRequest,
    SuggestResponse,
    IndexStatistics,
    SearchResult,
    ErrorResponse
)
from app.services.search_service import get_search_service
from app.services.index_service import get_index_service

router = APIRouter(prefix="/api/v1", tags=["search"])

search_service = get_search_service()
index_service = get_index_service()


@router.post(
    "/documents",
    summary="Add a Document",
    description="Add a single document to the search index",
    status_code=201
)
async def add_document(doc: DocumentRequest):
    """Add a single document to the index"""
    try:
        count = await index_service.add_documents([{
            'id': doc.id,
            'title': doc.title,
            'content': doc.content,
            'metadata': doc.metadata or {}
        }])
        
        return {
            "success": True,
            "documents_added": count,
            "message": f"Successfully added document {doc.id}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/documents/bulk",
    summary="Bulk Add Documents",
    description="Add multiple documents to the search index",
    status_code=201
)
async def bulk_add_documents(req: BulkDocumentRequest):
    """Bulk add documents to the index"""
    try:
        documents = [
            {
                'id': doc.id,
                'title': doc.title,
                'content': doc.content,
                'metadata': doc.metadata or {}
            }
            for doc in req.documents
        ]
        
        count = await index_service.add_documents(documents)
        
        return {
            "success": True,
            "documents_added": count,
            "message": f"Successfully added {count} documents"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/search",
    response_model=SearchResponse,
    summary="Search Documents",
    description="Search for documents using vector and/or text search"
)
async def search(req: SearchRequest):
    """Search for documents"""
    try:
        results, search_time = await search_service.search(
            query=req.query,
            top_k=req.top_k,
            hybrid=req.hybrid,
            min_score=req.min_score
        )
        
        # Convert to response format
        search_results = [
            SearchResult(
                id=r['id'],
                title=r['title'],
                content=r['content'][:200] + "..." if len(r['content']) > 200 else r['content'],
                score=r.get('score', 0),
                similarity=r.get('vector_score', 0),
                relevance_score=r.get('text_score', 0),
                metadata=r.get('metadata', {})
            )
            for r in results
        ]
        
        return SearchResponse(
            query=req.query,
            results=search_results,
            total_results=len(search_results),
            search_time_ms=search_time,
            hybrid=req.hybrid
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/search",
    response_model=SearchResponse,
    summary="Quick Search",
    description="Quick search with query parameter"
)
async def quick_search(
    q: str = Query(..., min_length=1, max_length=500, description="Search query"),
    top_k: int = Query(10, ge=1, le=100),
    hybrid: bool = Query(True),
    min_score: float = Query(0.3, ge=0.0, le=1.0)
):
    """Quick search endpoint using query parameters"""
    return await search(SearchRequest(
        query=q,
        top_k=top_k,
        hybrid=hybrid,
        min_score=min_score
    ))


@router.post(
    "/suggest",
    response_model=SuggestResponse,
    summary="Auto-Suggest",
    description="Get auto-suggestions based on prefix"
)
async def suggest(req: SuggestRequest):
    """Get auto-suggestions"""
    try:
        suggestions = await search_service.get_suggestions(
            prefix=req.prefix,
            limit=req.limit
        )
        
        return SuggestResponse(
            prefix=req.prefix,
            suggestions=suggestions,
            count=len(suggestions)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/suggest",
    response_model=SuggestResponse,
    summary="Quick Auto-Suggest",
    description="Get auto-suggestions with query parameter"
)
async def quick_suggest(
    prefix: str = Query(..., min_length=1, max_length=100),
    limit: int = Query(5, ge=1, le=20)
):
    """Quick suggest endpoint using query parameters"""
    return await suggest(SuggestRequest(prefix=prefix, limit=limit))


@router.get(
    "/documents/{doc_id}",
    summary="Get Document",
    description="Get a specific document by ID"
)
async def get_document(doc_id: str):
    """Get a document by ID"""
    doc = index_service.get_document(doc_id)
    
    if not doc:
        raise HTTPException(status_code=404, detail=f"Document {doc_id} not found")
    
    return doc


@router.delete(
    "/documents/{doc_id}",
    summary="Delete Document",
    description="Delete a document from the index"
)
async def delete_document(doc_id: str):
    """Delete a document"""
    try:
        success = await index_service.delete_document(doc_id)
        
        if not success:
            raise HTTPException(status_code=404, detail=f"Document {doc_id} not found")
        
        return {
            "success": True,
            "message": f"Successfully deleted document {doc_id}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/index/stats",
    response_model=IndexStatistics,
    summary="Index Statistics",
    description="Get statistics about the current index"
)
async def get_index_stats():
    """Get index statistics"""
    try:
        stats = index_service.get_statistics()
        return IndexStatistics(
            total_documents=stats['total_documents'],
            embedding_dimension=stats['embedding_dimension'],
            embedding_model=stats['embedding_model'],
            index_size_mb=stats['index_size_mb'],
            last_updated=datetime.fromisoformat(stats['last_updated'])
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/index/clear",
    summary="Clear Index",
    description="Clear all documents from the index (caution!)"
)
async def clear_index():
    """Clear the entire index"""
    try:
        await index_service.clear_index()
        return {
            "success": True,
            "message": "Successfully cleared the index"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
