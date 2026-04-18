from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import API_TITLE, API_VERSION, ALLOWED_ORIGINS
from app.routes import health, search

# Create FastAPI app
app = FastAPI(
    title=API_TITLE,
    version=API_VERSION,
    description="A vector-based semantic search engine with hybrid search and auto-suggest capabilities",
    contact={
        "name": "Your Name",
        "url": "https://yourwebsite.com",
        "email": "your.email@example.com"
    }
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router)
app.include_router(search.router)


@app.on_event("startup")
async def startup_event():
    """Run on startup"""
    print("Neural Search Engine API starting...")
    print(f"Documentation available at: http://localhost:8000/docs")


@app.on_event("shutdown")
async def shutdown_event():
    """Run on shutdown"""
    print("Neural Search Engine API shutting down...")
