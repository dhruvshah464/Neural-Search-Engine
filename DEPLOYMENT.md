# Deployment Guide

## Deployment Options

### Option 1: Local Development (Recommended for Testing)

#### Prerequisites
- Python 3.9+
- Node.js 14+

#### Steps

1. **Backend Setup**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python populate_sample_data.py
python main.py
```

2. **Frontend Setup (New Terminal)**
```bash
cd frontend
npm install
npm start
```

3. **Access**
- Frontend: http://localhost:3000
- API Docs: http://localhost:8000/docs

---

### Option 2: Docker Compose (Recommended for Production-like)

#### Prerequisites
- Docker Desktop installed
- Docker Compose available

#### Steps

```bash
# From project root
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

#### Access
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

---

### Option 3: Cloud Deployment

#### AWS EC2

```bash
# 1. Launch EC2 instance (Ubuntu 22.04, t3.medium or larger)

# 2. SSH into instance
ssh -i key.pem ubuntu@instance-ip

# 3. Install dependencies
sudo apt update && sudo apt upgrade -y
sudo apt install python3-pip python3-venv nodejs npm -y

# 4. Clone project
git clone <repo-url>
cd neural-search-engine

# 5. Setup backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python populate_sample_data.py

# 6. Setup frontend
cd ../frontend
npm install
npm run build

# 7. Setup systemd services
# Create /etc/systemd/system/neural-backend.service
# Create /etc/systemd/system/neural-frontend.service
# Start services
sudo systemctl start neural-backend
sudo systemctl start neural-frontend

# 8. Setup Nginx reverse proxy
sudo apt install nginx -y
# Configure nginx for ports 3000 and 8000
```

#### Google Cloud Run (Serverless)

```bash
# Using Docker for backend
gcloud run deploy neural-search-backend \
  --source ./backend \
  --platform managed \
  --region us-central1

# Using Cloud Build for frontend
gcloud app deploy frontend/app.yaml
```

#### Heroku

```bash
# Create app
heroku create my-neural-search

# Setup buildpacks
heroku buildpacks:add heroku/python --app my-neural-search
heroku buildpacks:add heroku/nodejs --app my-neural-search

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### DigitalOcean

```bash
# 1. Create Droplet (Ubuntu, 2GB+ RAM)
# 2. SSH into droplet
# 3. Run similar to EC2 setup above
# 4. Use Nginx as reverse proxy
# 5. Setup SSL with Let's Encrypt
```

---

### Option 4: Docker Manual Build

#### Build Images

```bash
# Backend image
cd backend
docker build -t neural-search-backend:1.0 .

# Frontend image
cd ../frontend
docker build -t neural-search-frontend:1.0 .
```

#### Run Containers

```bash
# Backend
docker run -d \
  -p 8000:8000 \
  -v $(pwd)/data:/app/data \
  --name backend \
  neural-search-backend:1.0

# Frontend
docker run -d \
  -p 3000:3000 \
  -e REACT_APP_API_URL=http://localhost:8000 \
  --name frontend \
  neural-search-frontend:1.0
```

#### Push to Registry

```bash
# Login
docker login

# Tag
docker tag neural-search-backend:1.0 yourusername/neural-search-backend:1.0

# Push
docker push yourusername/neural-search-backend:1.0
```

---

## Production Checklist

### Before Deployment

- [ ] Environment variables configured
- [ ] API_URL set correctly in frontend
- [ ] Database/index backing up enabled
- [ ] SSL/HTTPS certificates ready
- [ ] Rate limiting configured
- [ ] Error logging enabled
- [ ] Monitoring setup
- [ ] Backups scheduled

### Security

- [ ] CORS properly configured
- [ ] Input validation enabled
- [ ] Authentication implemented (if needed)
- [ ] Secrets not in code
- [ ] HTTPS enforced
- [ ] Headers secured
- [ ] API rate limiting
- [ ] SQL injection protection (N/A for this project)

### Performance

- [ ] Frontend built (not dev mode)
- [ ] Compression enabled
- [ ] Caching configured
- [ ] Database indexes optimized
- [ ] CDN setup (optional)
- [ ] Load testing done
- [ ] Monitoring alerts set

### Maintenance

- [ ] Backup strategy defined
- [ ] Update process documented
- [ ] Rollback plan ready
- [ ] Health checks configured
- [ ] Logging aggregated
- [ ] Error tracking enabled

---

## Example Nginx Configuration

```nginx
upstream backend {
    server localhost:8000;
}

upstream frontend {
    server localhost:3000;
}

server {
    listen 80;
    server_name yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # API routes to backend
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

---

## Environment Variables

### Backend (app/config.py)
```
DEBUG=False (for production)
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
BATCH_SIZE=32
TOP_K=10
HYBRID_SEARCH_WEIGHT=0.7
MIN_SCORE=0.3
```

### Frontend (.env)
```
REACT_APP_API_URL=https://yourdomain.com
REACT_APP_DEBUG=false
```

---

## Scaling Strategies

### Horizontal Scaling

1. **Multiple Backend Instances**
   - Use load balancer (Nginx, HAProxy, etc.)
   - Share FAISS index (NFS or S3)
   - Use centralized metadata (PostgreSQL)

2. **CDN for Frontend**
   - CloudFront, Cloudflare, etc.
   - Cache static assets
   - Geographic distribution

### Vertical Scaling

1. **Bigger Server**
   - More CPU for embedding
   - More RAM for index
   - SSD for faster index loading

2. **Caching Layer**
   - Redis for query results
   - Browser caching for frontend
   - CDN caching

### Database Upgrade

1. **Vector Database**
   - Move from FAISS to: Weaviate, Pinecone, Milvus
   - Better distributed support
   - Cloud-managed options

---

## Monitoring & Logging

### Backend Monitoring

```python
# Add to app/main.py
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    logger.info("Backend starting up")
```

### Frontend Monitoring

```javascript
// Add to src/services/api.js
apiClient.interceptors.response.use(
  response => {
    console.log('API Success:', response.config.url);
    return response;
  },
  error => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);
```

### Health Checks

```bash
# Backend
curl -f http://localhost:8000/health || exit 1

# Frontend (check if serving)
curl -f http://localhost:3000 || exit 1
```

---

## Disaster Recovery

### Backup Strategy

```bash
# Backup FAISS index
cp -r data/indexes/ backups/indexes-$(date +%s)/

# Backup metadata
cp data/indexes/metadata.json backups/metadata-$(date +%s).json

# Automated backup (cron job)
0 2 * * * /path/to/backup.sh
```

### Restore Procedure

```bash
# Stop services
docker-compose down

# Restore from backup
cp backups/indexes-latest/* data/indexes/

# Start services
docker-compose up -d
```

---

## Performance Tuning

### Backend Optimization

```python
# Use IVF index for large datasets
index = faiss.IndexIVFFlat(quantizer, d, nlist)

# Batch encoding
batch_size = 64  # increase from 32

# Async operations
async def bulk_add():
    # Process multiple documents
    pass
```

### Frontend Optimization

```bash
# Production build
npm run build

# Enable compression in nginx
gzip on;
gzip_types text/plain application/json;
```

---

## Cost Estimation

### AWS EC2
- t3.medium: ~$30/month
- Data transfer: Minimal (~$1/month)
- Storage: S3 (~$1/month)
- **Total: ~$35/month**

### DigitalOcean
- Basic Droplet: ~$5/month
- VPS: ~$12/month
- **Total: ~$12-20/month**

### Heroku
- Backend Dyno: ~$25/month
- Frontend: ~$25/month
- **Total: ~$50/month**

---

## Support & Updates

### Update Dependencies

```bash
# Backend
pip list --outdated
pip install --upgrade <package>

# Frontend
npm outdated
npm update
```

### Version Management

```bash
# Tag releases
git tag -a v1.0 -m "Release version 1.0"
git push origin v1.0

# Semantic versioning
# MAJOR.MINOR.PATCH (1.0.0)
```

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Index file corrupt | Restore from backup |
| High memory usage | Reduce batch size |
| Slow searches | Use IVF index |
| Timeout errors | Increase timeout |
| CORS blocked | Update ALLOWED_ORIGINS |
| 502 errors | Check backend health |
| Blank frontend | Check API_URL |

---

**Last Updated**: 2024
**Version**: 1.0
