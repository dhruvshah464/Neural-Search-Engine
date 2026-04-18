# Backend - Neural Search Engine API

FastAPI-based backend for the Neural Search Engine with FAISS vector indexing and semantic search capabilities.

## Features

- **Vector-based Semantic Search**: Uses sentence transformers for semantic similarity
- **Hybrid Search**: Combines vector and text search for better results
- **Real-time Indexing**: Add and update documents on the fly
- **Auto-suggest**: Intelligent auto-completion based on prefixes
- **FAISS Integration**: Efficient vector similarity search
- **RESTful API**: Clean and intuitive API endpoints
- **API Documentation**: Auto-generated Swagger UI

## Tech Stack

- **FastAPI**: Modern async web framework
- **Sentence Transformers**: State-of-the-art sentence embeddings
- **FAISS**: Efficient similarity search library
- **Uvicorn**: ASGI server
- **Pydantic**: Data validation

## Installation

### Prerequisites

- Python 3.9 or higher
- pip or poetry

### Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

### Development Mode

```bash
python main.py
```

The API will be available at `http://localhost:8000`

- **API Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Production Mode

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Populating Sample Data

To populate the index with sample documents:

```bash
python populate_sample_data.py
```

## API Endpoints

### Health Check
- `GET /health` - Check API health status
- `GET /` - Get API information

### Document Management
- `POST /api/v1/documents` - Add a single document
- `POST /api/v1/documents/bulk` - Bulk add documents
- `GET /api/v1/documents/{doc_id}` - Get a document by ID
- `DELETE /api/v1/documents/{doc_id}` - Delete a document

### Search
- `POST /api/v1/search` - Full search with options
- `GET /api/v1/search?q=...` - Quick search
- `POST /api/v1/suggest` - Get auto-suggestions
- `GET /api/v1/suggest?prefix=...` - Quick suggest

### Index Management
- `GET /api/v1/index/stats` - Get index statistics
- `POST /api/v1/index/clear` - Clear the entire index

## Example Usage

### Add a Document

```bash
curl -X POST "http://localhost:8000/api/v1/documents" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "doc_001",
    "title": "Machine Learning Guide",
    "content": "An introduction to machine learning concepts...",
    "metadata": {"source": "blog", "author": "john"}
  }'
```

### Search

```bash
curl -X GET "http://localhost:8000/api/v1/search?q=machine%20learning&top_k=5"
```

### Get Suggestions

```bash
curl -X GET "http://localhost:8000/api/v1/suggest?prefix=mach&limit=5"
```

## Architecture

### Services

- **EmbeddingService**: Generates embeddings using sentence transformers
- **IndexService**: Manages FAISS index and document metadata
- **SearchService**: Performs vector, text, and hybrid search

### Data Flow

1. Documents are submitted through API
2. Content is encoded to embeddings using sentence transformers
3. Embeddings are stored in FAISS index
4. Metadata is stored in JSON for retrieval
5. Queries are encoded and searched against the index
6. Results are ranked and returned to client

## Configuration

Edit `app/config.py` to customize:

- `EMBEDDING_MODEL`: Sentence transformer model
- `BATCH_SIZE`: Embedding generation batch size
- `TOP_K`: Default number of search results
- `HYBRID_SEARCH_WEIGHT`: Weight balance for hybrid search
- `ALLOWED_ORIGINS`: CORS settings

## Performance Notes

- First request will download the sentence transformer model (~100MB)
- Index is persisted to disk for quick recovery
- FAISS uses L2 distance metric for similarity
- Vector searches are very fast (~1-5ms for typical indexes)

## Project Structure

```
backend/
├── app/
│   ├── models/          # Data models and schemas
│   ├── services/        # Business logic services
│   ├── routes/          # API route definitions
│   └── main.py          # FastAPI app initialization
├── data/
│   ├── indexes/         # FAISS index files
│   └── models/          # Downloaded models cache
├── main.py              # Entry point
├── populate_sample_data.py  # Sample data loader
└── requirements.txt     # Python dependencies
```

## Development

### Adding a New Endpoint

1. Create a route function in `app/routes/`
2. Add request/response models in `app/models/schemas.py`
3. Use services for business logic

### Extending the Search

Modify `SearchService` in `app/services/search_service.py` to add:
- Custom scoring algorithms
- Additional search types
- Re-ranking strategies

## Future Enhancements

- [ ] Support for multiple embedding models
- [ ] Query expansion with synonyms
- [ ] Filter by metadata fields
- [ ] User authentication and rate limiting
- [ ] Batch document updates
- [ ] Document edit history
- [ ] Advanced analytics
- [ ] Cache layer for frequent queries

## License

MIT
