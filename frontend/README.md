# Frontend - Neural Search Engine React App

React-based frontend for the Neural Search Engine with modern UI/UX and real-time search capabilities.

## Features

- **Semantic Search Interface**: Clean and intuitive search interface
- **Real-time Auto-suggest**: Get suggestions as you type
- **Advanced Search Options**: Control search behavior with options
- **Results Visualization**: Beautiful result cards with scoring
- **Index Statistics**: View index metrics and status
- **Responsive Design**: Mobile-friendly interface
- **Fast Performance**: FAISS-powered fast search results

## Tech Stack

- **React 18**: Modern UI library
- **Axios**: HTTP client
- **React Icons**: Icon library
- **CSS3**: Modern styling

## Installation

### Prerequisites

- Node.js 14 or higher
- npm or yarn

### Setup

1. Install dependencies:
```bash
npm install
```

2. Configure API URL (optional):
Create a `.env` file in the frontend directory:
```env
REACT_APP_API_URL=http://localhost:8000
```

## Running the Application

### Development Mode

```bash
npm start
```

The app will open at `http://localhost:3000`

### Production Build

```bash
npm build
```

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── SearchBar.js
│   │   ├── SearchResults.js
│   │   ├── ResultCard.js
│   │   ├── SearchOptions.js
│   │   └── IndexStats.js
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   ├── index.css
│   │   ├── App.css
│   │   ├── SearchBar.css
│   │   ├── SearchResults.css
│   │   ├── ResultCard.css
│   │   ├── SearchOptions.css
│   │   └── IndexStats.css
│   ├── App.js
│   ├── index.js
│   └── App.test.js
├── package.json
├── tsconfig.json
└── README.md
```

## Components

### SearchBar
- Main search input component
- Auto-suggest functionality with debouncing
- Query suggestions on typing
- Clear and search buttons

### SearchResults
- Displays search results
- Shows loading state and error handling
- Result count and search time metrics

### ResultCard
- Individual result display
- Expandable content view
- Score visualization
- Metadata display
- Similarity scores

### SearchOptions
- Configurable search parameters
- Top-K results slider
- Hybrid search toggle
- Minimum score threshold

### IndexStats
- Display index statistics
- Document count
- Embedding model info
- Index size metrics
- Last updated timestamp

## API Integration

The frontend communicates with the backend API at `http://localhost:8000` (configurable via environment variable).

### Available Endpoints

- `GET /api/v1/search?q=...` - Perform search
- `GET /api/v1/suggest?prefix=...` - Get suggestions
- `POST /api/v1/documents` - Add document
- `GET /api/v1/index/stats` - Get index statistics

## Usage

1. **Basic Search**:
   - Enter search query in the search bar
   - Press Enter or click Search button
   - View results with scores

2. **Auto-suggest**:
   - Type in the search bar
   - See suggestions dropdown
   - Click suggestion to search

3. **Adjust Options**:
   - Click "Options" to open settings
   - Adjust number of results (top_k)
   - Toggle hybrid search
   - Set minimum score threshold

4. **View Statistics**:
   - Click "Stats" to see index information
   - View document count and model info
   - Refresh for latest stats

## Styling

The application uses modern CSS with:
- Gradient backgrounds
- Smooth animations
- Responsive design
- Dark mode support (with CSS variables)

Colors:
- Primary: `#667eea` to `#764ba2` (gradient)
- Success: `#27ae60`
- Warning: `#f39c12`
- Error: `#e74c3c`

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers

## Performance Optimization

- Debounced auto-suggest (300ms)
- Lazy component loading
- Optimized re-renders
- Compressed assets
- CSS animations (GPU accelerated)

## Future Enhancements

- [ ] Dark mode toggle
- [ ] Search history
- [ ] Saved searches
- [ ] Custom search filters
- [ ] Bulk document upload
- [ ] User authentication
- [ ] Advanced analytics
- [ ] Export results

## Development

### Adding a New Component

1. Create component file in `src/components/`
2. Add corresponding CSS in `src/styles/`
3. Import and use in `App.js`

### Modifying API Client

Edit `src/services/api.js` to add new endpoints or modify existing ones.

### Styling

Global styles in `src/styles/index.css`
Component styles in respective CSS files

## Environment Variables

```env
REACT_APP_API_URL=http://localhost:8000  # Backend API URL
```

## Testing

```bash
npm test
```

## Build

```bash
npm build
```

Builds production-optimized app in `build/` directory.

## Deployment

### To Netlify:
```bash
npm run build
# Deploy build/ folder
```

### To Vercel:
```bash
vercel deploy
```

### Docker:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## License

MIT
