from fastapi import APIRouter, HTTPException
from datetime import datetime

from app.models.schemas import HealthResponse

router = APIRouter(tags=["health"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health Check",
    description="Check if the API is running"
)
async def health_check():
    """Perform a health check on the API"""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        timestamp=datetime.now()
    )


@router.get(
    "/",
    summary="API Root",
    description="Get basic API information"
)
async def root():
    """Get API information"""
    return {
        "name": "Neural Search Engine API",
        "version": "1.0.0",
        "description": "Vector-based search system with semantic similarity",
        "documentation": "/docs"
    }
