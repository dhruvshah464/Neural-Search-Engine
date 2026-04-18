# Getting Started Guide - Neural Search Engine

Welcome to the Neural Search Engine! This guide will help you get the project up and running quickly.

## Prerequisites

- **Python 3.9+** - For the backend
- **Node.js 14+** - For the frontend
- **Git** - For version control
- **curl or Postman** - For testing APIs (optional)

## Step-by-Step Setup

### 1. Clone the Project

```bash
cd /Users/shahdhruv/Downloads/PROJECTS\ -\ PORTFOLIO/etl
```

### 2. Backend Setup (Part 1: Installation)

```bash
# Navigate to backend
cd backend

# Create Python virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Verify activation (you should see (venv) prefix)
which python

# Install dependencies (this will download ~500MB)
pip install --upgrade pip
pip install -r requirements.txt
```

This will install:
- FastAPI & Uvicorn
- FAISS (vector database)
- Sentence Transformers (embedding model)
- And other dependencies

### 3. Backend Setup (Part 2: Running)

```bash
# Make sure you're in backend directory and venv is activated
cd /path/to/backend

# Populate sample data (first time only)
python populate_sample_data.py

# You should see output like:
# "Populating index with sample documents..."
# "Added 10 documents to the index"
# "Total documents: 10"

# Start the backend server
python main.py

# You should see:
# "Uvicorn running on http://0.0.0.0:8000"
# "Application startup complete"
```

**Backend is now running!** ✅

Visit: http://localhost:8000/docs for interactive API documentation

### 4. Frontend Setup (Part 1: Installation)

Open a **new terminal** and run:

```bash
# Navigate to frontend
cd /path/to/frontend

# Install dependencies (this will download ~200MB)
npm install

# Verify installation
npm list react

# You should see react@18.2.0 or similar
```

### 5. Frontend Setup (Part 2: Running)

```bash
# Make sure you're in frontend directory
cd /path/to/frontend

# Start the development server
npm start

# Your browser will automatically open http://localhost:3000
```

**Frontend is now running!** ✅

## Verification Checklist

✅ Backend is running at http://localhost:8000
✅ Frontend is running at http://localhost:3000
✅ You can see the search interface

## Testing the Setup

### Test Backend

Open a terminal and run:

```bash
# Check health
curl http://localhost:8000/health

# Should return: {"status":"healthy","version":"1.0.0","timestamp":"..."}

# Try a search
curl "http://localhost:8000/api/v1/search?q=machine%20learning&top_k=5"

# Should return search results with scores
```

### Test Frontend

1. Go to http://localhost:3000
2. Type "machine learning" in the search box
3. Press Enter
4. You should see results appear

## Using the Application

### Basic Search

1. **Enter Query**: Type in the search bar
2. **Auto-suggest**: See suggestions as you type
3. **View Results**: Click on results to expand details
4. **Check Stats**: Click "Stats" to see index information

### Search Options

Click "Options" to configure:
- **Results (top_k)**: How many results to show (1-100)
- **Hybrid Search**: Use both vector and text search
- **Min Score**: Filter results by relevance threshold

### Sample Queries to Try

```
- "machine learning"
- "deep learning neural networks"
- "NLP transformers"
- "computer vision"
- "semantic search"
- "clustering algorithms"
```

## API Examples

### Add a Document

```bash
curl -X POST "http://localhost:8000/api/v1/documents" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "my_doc_1",
    "title": "My Custom Document",
    "content": "This is my custom document content with important information.",
    "metadata": {"source": "custom", "topic": "test"}
  }'
```

### Search

```bash
# Simple search
curl "http://localhost:8000/api/v1/search?q=your%20query"

# With options
curl "http://localhost:8000/api/v1/search?q=your%20query&top_k=5&hybrid=true&min_score=0.3"
```

### Get Suggestions

```bash
curl "http://localhost:8000/api/v1/suggest?prefix=mach&limit=5"
```

### Get Index Stats

```bash
curl "http://localhost:8000/api/v1/index/stats"
```

## Troubleshooting

### Issue: Port 8000 already in use

```bash
# Find process using port 8000
lsof -i :8000

# Kill it
kill -9 <PID>

# Or use a different port
uvicorn app.main:app --port 8001
```

### Issue: Port 3000 already in use

```bash
# Kill the process
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Or start on different port
PORT=3001 npm start
```

### Issue: Module not found errors

```bash
# Backend
# Ensure venv is activated and reinstall
pip install -r requirements.txt

# Frontend
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Connection refused" in frontend

```bash
# Make sure backend is running
curl http://localhost:8000/health

# If backend is running, check REACT_APP_API_URL in frontend/.env
# Default is http://localhost:8000
```

### Issue: Embeddings downloading (slow first run)

First run will download the embedding model (~100MB). This is normal and only happens once.

```bash
# Monitor the download
# Check your network is stable
# Wait for "Index Statistics" to show documents
```

## Project Structure Quick Reference

```
Backend:
- app/main.py - FastAPI app
- app/services/ - Business logic (search, indexing, embeddings)
- app/routes/ - API endpoints
- app/models/ - Data schemas
- data/indexes/ - FAISS index files
- populate_sample_data.py - Sample data loader

Frontend:
- src/App.js - Main component
- src/components/ - React components
- src/services/api.js - API client
- src/styles/ - CSS styling
- public/index.html - HTML template
```

## Common Tasks

### Add More Sample Documents

```bash
# Edit backend/populate_sample_data.py
# Modify SAMPLE_DOCUMENTS list
# Run:
python populate_sample_data.py
```

### Change Embedding Model

```bash
# Edit backend/app/config.py
# Change EMBEDDING_MODEL to:
# "sentence-transformers/all-mpnet-base-v2" (larger, more accurate)
# "sentence-transformers/all-distilroberta-v1" (smaller, faster)

# Restart backend
```

### Customize Frontend

Edit `frontend/src/styles/App.css` to change:
- Colors
- Layout
- Fonts
- Animations

## Production Deployment

### Using Docker

```bash
# Build images
docker-compose build

# Run containers
docker-compose up -d

# Access at http://localhost:3000
```

### Stop Services

```bash
# Stop backend
# In backend terminal: Ctrl+C

# Stop frontend
# In frontend terminal: Ctrl+C

# Stop Docker
docker-compose down
```

## Next Steps

1. ✅ Verify everything is running
2. Try sample searches
3. Explore the API documentation
4. Add custom documents
5. Customize the UI
6. Deploy to production

## Performance Tips

- **Faster Searches**: Use smaller embedding model
- **Better Results**: Use larger embedding model
- **Reduce Index Size**: Delete old documents
- **Speed Up Frontend**: Enable caching in browser

## Learning Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [FAISS Documentation](https://github.com/facebookresearch/faiss)
- [Sentence Transformers](https://www.sbert.net/)
- [React Documentation](https://react.dev/)

## Support & Help

1. Check the README files in backend/ and frontend/
2. Review API docs at http://localhost:8000/docs
3. Check browser console for frontend errors
4. Check terminal output for backend errors

## Tips for Success

- Keep both terminals open to monitor services
- Use fresh browser session if things seem cached
- Check that sample data was loaded (visit /api/v1/index/stats)
- Don't use the same port for multiple services
- Ensure Python venv is activated before running backend

---

**Congratulations! You have a fully functional Neural Search Engine! 🎉**

Start with sample searches and explore the power of semantic search.
