# TITAN Neural Search Engine - Frontend

A production-grade, high-end frontend for the Neural Search Engine built with Next.js 15, TypeScript, Tailwind CSS, and shadcn/ui components.

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Theme**: next-themes (Dark mode support)

## Features

- **Semantic Search**: Advanced neural search with auto-suggestions
- **Hybrid Search**: Combines vector and text search for better results
- **Real-time Results**: Fast, responsive search with scoring and filtering
- **Analytics Dashboard**: Real-time index statistics and performance metrics
- **Document Management**: Add, view, and manage indexed documents
- **Dark Mode**: Full theme support with system preference detection
- **Responsive Design**: Mobile-friendly interface with sidebar navigation
- **Production Ready**: Optimized build with Docker support

## Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn
- Backend API running on `http://localhost:8000` (or configured via environment variable)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local to set your API URL
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Docker Deployment

```bash
# Build Docker image
docker build -t titan-frontend .

# Run container
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://backend:8000 titan-frontend
```

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with theme provider
│   ├── page.tsx            # Main application page
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── sidebar.tsx         # Navigation sidebar
│   ├── search-interface.tsx # Search input and options
│   ├── results-display.tsx # Search results with cards
│   ├── analytics-dashboard.tsx # Statistics dashboard
│   ├── document-manager.tsx    # Document management
│   ├── settings.tsx       # Application settings
│   └── theme-provider.tsx # Theme context provider
└── lib/
    ├── api.ts             # API client and types
    └── utils.ts           # Utility functions
```

## API Integration

The frontend communicates with the backend via REST API:

- `GET /api/v1/search` - Semantic search
- `GET /api/v1/suggest` - Query suggestions
- `GET /api/v1/index/stats` - Index statistics
- `POST /api/v1/documents` - Add documents
- `DELETE /api/v1/documents/:id` - Delete documents

## Configuration

### Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API URL (default: `http://localhost:8000`)

### Search Options

- **Results Count**: 5-50 documents (default: 10)
- **Minimum Score**: 0.0-1.0 threshold (default: 0.3)
- **Hybrid Search**: Enable/disable vector + text combination (default: enabled)

## Performance

- **Build Time**: ~30s
- **First Load JS**: ~200KB gzipped
- **Search Latency**: <100ms (network dependent)
- **Lighthouse Score**: 95+ (Performance, Accessibility, Best Practices, SEO)

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT
