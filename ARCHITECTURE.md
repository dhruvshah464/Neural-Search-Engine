# Architecture & Design Document

## System Overview

Neural Search Engine is a complete end-to-end semantic search system combining vector-based retrieval with traditional text search.

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React)                         │
│  - Search UI                                                │
│  - Results Display                                          │
│  - Auto-suggest                                             │
│  - Statistics Dashboard                                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                    HTTP/REST
                         │
┌────────────────────────▼────────────────────────────────────┐
│                 Backend (FastAPI)                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Search Routes (/api/v1)                 │  │
│  │ - POST /documents  (add)                             │  │
│  │ - POST /search     (search)                          │  │
│  │ - POST /suggest    (auto-suggest)                    │  │
│  │ - GET /index/stats (statistics)                      │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │           Service Layer                              │  │
│  │  ┌──────────────────────────────────────────────┐   │  │
│  │  │ SearchService                                │   │  │
│  │  │ - vector_search()                            │   │  │
│  │  │ - text_search()                              │   │  │
│  │  │ - hybrid_search()                            │   │  │
│  │  │ - get_suggestions()                          │   │  │
│  │  └──────────────────────────────────────────────┘   │  │
│  │  ┌──────────────────────────────────────────────┐   │  │
│  │  │ IndexService                                 │   │  │
│  │  │ - add_documents()                            │   │  │
│  │  │ - search()                                   │   │  │
│  │  │ - get_statistics()                           │   │  │
│  │  │ - delete_document()                          │   │  │
│  │  └──────────────────────────────────────────────┘   │  │
│  │  ┌──────────────────────────────────────────────┐   │  │
│  │  │ EmbeddingService                             │   │  │
│  │  │ - encode_texts() (async)                     │   │  │
│  │  │ - encode_single()                            │   │  │
│  │  │ - get_embedding_dim()                        │   │  │
│  │  └──────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Data & Persistence Layer                     │  │
│  │  ┌──────────────────────────────────────────────┐   │  │
│  │  │ FAISS Index      │ Metadata JSON            │   │  │
│  │  │ (embeddings)     │ (titles, content, tags)  │   │  │
│  │  └──────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```
App (Main Container)
├── Header (Logo, Title)
├── SearchBar
│   ├── Input Field
│   ├── Search Button
│   └── Suggestions Dropdown
├── SearchOptions (Collapsible)
│   ├── Top-K Slider
│   ├── Hybrid Toggle
│   └── Min Score Slider
├── IndexStats (Collapsible)
│   ├── Document Count
│   ├── Index Size
│   └── Model Info
└── SearchResults
    ├── Results Header
    └── ResultCard[] (Expandable)
        ├── Title + Score Badge
        ├── Content
        └── Metadata
```

### Backend Services

#### EmbeddingService
```
Purpose: Convert text to vector embeddings
- Loads sentence transformer model on startup
- Encodes texts in batches for efficiency
- Uses thread pool for async operations
- Returns normalized float32 embeddings
```

#### IndexService
```
Purpose: Manage FAISS index and document metadata
- Creates/loads FAISS index
- Stores metadata in JSON
- Maintains ID to index mapping
- Persists to disk automatically
```

#### SearchService
```
Purpose: Perform searches
Methods:
- vector_search(): Pure semantic search
- text_search(): BM25-like text search
- hybrid_search(): Combined scoring
- get_suggestions(): Prefix-based suggestions
```

## Data Flow

### Adding a Document

```
1. User submits document via API
   └─> POST /api/v1/documents

2. Document stored in request model
   └─> DocumentRequest(id, title, content, metadata)

3. EmbeddingService encodes content
   └─> Embedding vector (384 dimensions)

4. IndexService adds to FAISS
   └─> Vector stored in index
   └─> Metadata stored in JSON

5. Response returned
   └─> {"success": true, "documents_added": 1}

6. Index persisted to disk
   └─> data/indexes/document_index.faiss
   └─> data/indexes/metadata.json
```

### Searching

```
1. User enters query in frontend
   └─> SearchBar → API call

2. Query sent to backend
   └─> GET /api/v1/search?q=query&top_k=10

3. SearchService processes
   ├─> EmbeddingService encodes query
   ├─> Vector search in FAISS (if hybrid)
   ├─> Text search in metadata (if hybrid)
   └─> Scores combined and ranked

4. Results formatted
   └─> SearchResult[] with scores and metadata

5. Frontend receives response
   └─> Parse JSON
   └─> Display results with scores
   └─> Show search time
```

### Auto-suggest

```
1. User types prefix
   └─> SearchBar handles input

2. Debounce timer (300ms)
   └─> Wait for user to stop typing

3. API request sent
   └─> GET /api/v1/suggest?prefix=query

4. SearchService matches titles
   └─> Prefix matching
   └─> Fuzzy scoring
   └─> Sort and return top N

5. Frontend displays dropdown
   └─> User can click suggestion
```

## Key Algorithms

### Vector Search (FAISS)
```
1. Normalize query vector (L2)
2. Use FAISS IndexFlatL2 for search
3. L2 distance to similarity: score = 1 / (1 + distance)
4. Return top_k results
```

### Text Search
```
1. Split query into terms
2. For each document:
   a. Title matches (weight: 0.5)
   b. Content matches (weight: 0.2)
   c. Fuzzy matching (weight: 0.3)
3. Calculate BM25-like score
4. Rank by score
```

### Hybrid Search
```
1. Run vector search
2. Run text search (parallel)
3. Combine scores:
   - combined_score = vector_score × 0.7 + text_score × 0.3
4. Re-rank by combined score
5. Return top_k
```

## Database Schema

### FAISS Index
```
Type: IndexFlatL2 (flat index with L2 distance)
Dimensions: 384 (sentence transformer output)
Storage: data/indexes/document_index.faiss
Format: FAISS binary format
```

### Metadata JSON
```json
{
  "metadata": {
    "doc_001": {
      "title": "Document Title",
      "content": "Full document content...",
      "metadata": {"source": "blog", "author": "john"},
      "added_at": "2024-01-15T10:30:00"
    }
  },
  "id_to_index": {
    "doc_001": 0,
    "doc_002": 1
  },
  "last_updated": "2024-01-15T10:35:00"
}
```

## API Specification

### Search Endpoint
```
GET /api/v1/search?q=query&top_k=10&hybrid=true&min_score=0.3
POST /api/v1/search
  {
    "query": "search terms",
    "top_k": 10,
    "hybrid": true,
    "min_score": 0.3
  }
```

### Response
```json
{
  "query": "search terms",
  "results": [
    {
      "id": "doc_001",
      "title": "Document Title",
      "content": "Excerpt of content...",
      "score": 0.95,
      "similarity": 0.92,
      "relevance_score": 0.94,
      "metadata": {}
    }
  ],
  "total_results": 1,
  "search_time_ms": 45.2,
  "hybrid": true
}
```

## Performance Characteristics

### Search Performance
```
Query embedding generation: ~10ms
FAISS index search: ~1-5ms
Text search: ~5-20ms
Hybrid search: ~15-25ms
Result formatting: ~5ms
Total: ~15-50ms per query
```

### Indexing Performance
```
Embedding generation (batch): ~50ms per 32 docs
FAISS add: ~5ms
JSON save: ~10ms
Total: ~100-200ms per batch
```

### Memory Usage
```
Sentence transformer model: ~400MB
FAISS index (1000 docs): ~5MB
Metadata JSON (1000 docs): ~2MB
Total: ~400MB baseline + growth per doc
```

## Error Handling

### Client Errors
- 400: Bad request (invalid parameters)
- 404: Not found (document not found)
- 422: Validation error (invalid input)

### Server Errors
- 500: Internal error (backend failure)
- Service exceptions caught and logged

### Recovery
- Graceful degradation
- Fallback to text search if vector unavailable
- Index auto-loads on startup

## Security Considerations

### Input Validation
- Pydantic models validate all inputs
- Query length limited to 500 chars
- Document content size limited
- ID format validated

### CORS
- Whitelist specific origins
- Only allow necessary methods
- Credentials handled securely

### Rate Limiting
- Can be added via middleware
- Configurable per endpoint
- Current: No limit (for development)

## Scalability

### Horizontal
- API is stateless
- Can run multiple instances
- FAISS index must be shared/replicated
- Use shared storage or database

### Vertical
- Batch processing for indexing
- Async operations for I/O
- Thread pool for embeddings
- Efficient data structures

### Improvements for Scale
- Add caching layer (Redis)
- Use IVF index for FAISS (faster)
- Shard index by partition
- Use vector database (Weaviate, Pinecone)

## Testing Strategy

### Backend Tests
```python
# Unit tests
- EmbeddingService encoding
- IndexService CRUD
- SearchService algorithms

# Integration tests
- Full search pipeline
- API endpoints
- Error handling

# Performance tests
- Search latency
- Index size
- Memory usage
```

### Frontend Tests
```javascript
// Component tests
- SearchBar functionality
- Results rendering
- Options panel

// Integration tests
- API integration
- Error handling
- User workflows
```

## Deployment

### Development
- Single machine, backend + frontend
- Reloading enabled
- Debug logging

### Production
- Containerized (Docker)
- Multiple backend instances
- Separate storage
- Monitoring/logging
- Health checks

## Future Improvements

### Phase 1 (Quick wins)
- [ ] Query expansion with synonyms
- [ ] Metadata filtering
- [ ] Document deletion/editing
- [ ] Search history

### Phase 2 (Advanced)
- [ ] User authentication
- [ ] Saved searches
- [ ] Analytics dashboard
- [ ] Rate limiting

### Phase 3 (Scale)
- [ ] Database persistence
- [ ] Distributed index
- [ ] Advanced ranking
- [ ] Query rewriting

---

This architecture is designed for extensibility and maintains clean separation of concerns. Each component can be independently tested, deployed, and scaled.
