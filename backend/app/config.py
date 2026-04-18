import os
from pathlib import Path

# Base Configuration
BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "backend" / "data"
MODELS_DIR = DATA_DIR / "models"
INDEX_DIR = DATA_DIR / "indexes"

# Create necessary directories
DATA_DIR.mkdir(exist_ok=True)
MODELS_DIR.mkdir(exist_ok=True)
INDEX_DIR.mkdir(exist_ok=True)

# Embedding Configuration
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIM = 384
BATCH_SIZE = 32

# FAISS Configuration
FAISS_INDEX_PATH = INDEX_DIR / "document_index.faiss"
FAISS_METADATA_PATH = INDEX_DIR / "metadata.json"

# Search Configuration
TOP_K = 10
HYBRID_SEARCH_WEIGHT = 0.7  # Weight for vector search vs. text search
MIN_SCORE = 0.3

# FastAPI Configuration
API_TITLE = "Neural Search Engine"
API_VERSION = "1.0.0"
DEBUG = True

# CORS Configuration
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
