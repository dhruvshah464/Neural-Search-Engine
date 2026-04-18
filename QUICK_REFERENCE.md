# Quick Reference Guide

## 🚀 Quick Start (5 minutes)

### Terminal 1: Backend
```bash
cd backend
source venv/bin/activate  # or: venv\Scripts\activate on Windows
python populate_sample_data.py  # First time only
python main.py
```

### Terminal 2: Frontend
```bash
cd frontend
npm install  # First time only
npm start
```

Visit: http://localhost:3000

---

## 📝 Command Reference

### Backend

```bash
# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Run server
python main.py

# Run with custom port
python -c "import uvicorn; uvicorn.run('app.main:app', port=8001)"

# Populate sample data
python populate_sample_data.py

# Clear Python cache
find . -type d -name __pycache__ -exec rm -r {} +
```

### Frontend

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm build

# Clear node modules
rm -rf node_modules package-lock.json && npm install

# Run tests
npm test
```

### Docker

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild and start
docker-compose up --build
```

---

## 🔗 API Endpoints Quick Reference

### Health & Info
```
GET  /health
GET  /
```

### Documents
```
POST   /api/v1/documents           # Add single document
POST   /api/v1/documents/bulk      # Add multiple documents
GET    /api/v1/documents/{doc_id}  # Get document
DELETE /api/v1/documents/{doc_id}  # Delete document
```

### Search
```
POST /api/v1/search          # Full search
GET  /api/v1/search?q=...    # Quick search
GET  /api/v1/search?q=...&top_k=10&hybrid=true&min_score=0.3
```

### Suggestions
```
POST /api/v1/suggest         # Full request
GET  /api/v1/suggest?prefix=...&limit=5
```

### Index Management
```
GET  /api/v1/index/stats     # Statistics
POST /api/v1/index/clear     # Clear all documents
```

---

## 🧪 Test Requests (curl)

### Add Document
```bash
curl -X POST "http://localhost:8000/api/v1/documents" \
  -H "Content-Type: application/json" \
  -d '{"id":"doc1","title":"Title","content":"Content"}'
```

### Search
```bash
curl "http://localhost:8000/api/v1/search?q=machine%20learning"
```

### Suggest
```bash
curl "http://localhost:8000/api/v1/suggest?prefix=mach"
```

### Stats
```bash
curl "http://localhost:8000/api/v1/index/stats"
```

### Health
```bash
curl "http://localhost:8000/health"
```

---

## 📁 Important Files

### Backend
- `app/main.py` - FastAPI app
- `app/config.py` - Configuration
- `app/services/` - Business logic
- `data/indexes/` - FAISS index
- `requirements.txt` - Dependencies

### Frontend
- `src/App.js` - Main component
- `src/services/api.js` - API client
- `package.json` - Dependencies
- `public/index.html` - HTML template

---

## ⚙️ Configuration

### Backend (app/config.py)
```python
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIM = 384
TOP_K = 10
HYBRID_SEARCH_WEIGHT = 0.7
MIN_SCORE = 0.3
```

### Frontend (frontend/.env)
```
REACT_APP_API_URL=http://localhost:8000
```

---

## 🐛 Troubleshooting Quick Fixes

| Issue | Solution |
|-------|----------|
| Port 8000 in use | `lsof -i :8000 \| awk '{print $2}' \| xargs kill -9` |
| Port 3000 in use | `lsof -i :3000 \| awk '{print $2}' \| xargs kill -9` |
| Module not found | `pip install -r requirements.txt` or `npm install` |
| venv not activated | `source venv/bin/activate` |
| Backend not responding | Check `http://localhost:8000/health` |
| Frontend can't connect | Check REACT_APP_API_URL |
| No results in search | Verify sample data: check `/api/v1/index/stats` |
| Slow first run | Model downloading (~100MB) - normal |
| CORS errors | Update ALLOWED_ORIGINS in config.py |

---

## 📊 Search Options Explained

| Option | Range | Default | Purpose |
|--------|-------|---------|---------|
| top_k | 1-100 | 10 | Number of results |
| hybrid | true/false | true | Use both vector + text |
| min_score | 0-1 | 0.3 | Minimum relevance |

---

## 🎯 Common Workflows

### Add Custom Documents
```bash
# Create JSON with documents
curl -X POST "http://localhost:8000/api/v1/documents/bulk" \
  -H "Content-Type: application/json" \
  -d '{
    "documents": [
      {"id":"d1","title":"T1","content":"C1"},
      {"id":"d2","title":"T2","content":"C2"}
    ]
  }'
```

### Clear Everything
```bash
curl -X POST "http://localhost:8000/api/v1/index/clear"
```

### Export Index Stats
```bash
curl "http://localhost:8000/api/v1/index/stats" | jq .
```

---

## 📈 Performance Tips

- Smaller model = faster search
- Larger model = better accuracy
- Hybrid search slower but more accurate
- Batch operations faster than individual
- First query loads model (~5s)

---

## 🔗 Documentation Links

- API Docs: http://localhost:8000/docs
- Backend README: `backend/README.md`
- Frontend README: `frontend/README.md`
- Architecture: `ARCHITECTURE.md`
- Getting Started: `GETTING_STARTED.md`

---

## 💡 Pro Tips

1. **Speed up frontend**: Use `npm run build` and serve static
2. **Better results**: Add more documents to index
3. **Debug searches**: Check `similarity` and `relevance_score` separately
4. **Monitor backend**: Watch terminal output for logs
5. **Cache searches**: Frontend stores recent queries
6. **Batch operations**: Use bulk endpoint for speed
7. **Hybrid search**: Combine vector + text for best results

---

## 🚀 Deployment Checklist

- [ ] Backend: `pip install -r requirements.txt`
- [ ] Backend: `python populate_sample_data.py` (optional)
- [ ] Backend: Start with `python main.py`
- [ ] Frontend: `npm install`
- [ ] Frontend: Set `REACT_APP_API_URL`
- [ ] Frontend: `npm run build`
- [ ] Test: Try searches work
- [ ] Deploy: Use Docker or manual

---

## 📞 Support

1. Check Getting Started guide
2. Review API documentation
3. Check browser console for frontend errors
4. Check terminal output for backend errors
5. See ARCHITECTURE for design details

---

**Version:** 1.0.0
**Last Updated:** 2024
