import React, { useState, useEffect } from 'react';
import { FiGithub } from 'react-icons/fi';
import SearchBar from './components/SearchBar';
import SearchResults from './components/SearchResults';
import SearchOptions from './components/SearchOptions';
import IndexStats from './components/IndexStats';
import { searchApi } from './services/api';
import './styles/App.css';

function App() {
  const [results, setResults] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTime, setSearchTime] = useState(null);
  const [searchOptions, setSearchOptions] = useState({
    topK: 10,
    hybrid: true,
    minScore: 0.3,
  });

  const handleSearch = async (searchQuery) => {
    setQuery(searchQuery);
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const startTime = performance.now();
      const data = await searchApi.search(
        searchQuery,
        searchOptions.topK,
        searchOptions.hybrid,
        searchOptions.minScore
      );
      const endTime = performance.now();

      setResults(data.results || []);
      setSearchTime(endTime - startTime);
    } catch (err) {
      setError('Failed to perform search. Make sure the backend is running.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">🔍 Neural Search Engine</h1>
          <p className="app-subtitle">Vector-based semantic search with hybrid capabilities</p>
        </div>
        <a
          href="https://github.com"
          className="github-link"
          target="_blank"
          rel="noopener noreferrer"
          title="View on GitHub"
        >
          <FiGithub size={24} />
        </a>
      </header>

      <main className="app-main">
        <div className="search-section">
          <SearchBar onSearch={handleSearch} />
          
          <div className="controls-row">
            <SearchOptions options={searchOptions} onChange={setSearchOptions} />
            <IndexStats />
          </div>
        </div>

        <div className="results-section">
          {query && <SearchResults results={results} query={query} loading={loading} error={error} searchTime={searchTime} />}
          {!query && (
            <div className="welcome-section">
              <div className="welcome-content">
                <h2>Welcome to Neural Search Engine</h2>
                <p>Start by entering a search query above to find semantically similar documents.</p>
                
                <div className="feature-grid">
                  <div className="feature-card">
                    <span className="feature-icon">🧠</span>
                    <h3>Semantic Search</h3>
                    <p>Find documents based on meaning, not just keywords</p>
                  </div>
                  <div className="feature-card">
                    <span className="feature-icon">🔀</span>
                    <h3>Hybrid Search</h3>
                    <p>Combines vector and text search for better results</p>
                  </div>
                  <div className="feature-card">
                    <span className="feature-icon">⚡</span>
                    <h3>Real-time</h3>
                    <p>Fast FAISS-based similarity search</p>
                  </div>
                  <div className="feature-card">
                    <span className="feature-icon">💡</span>
                    <h3>Auto-suggest</h3>
                    <p>Intelligent query suggestions as you type</p>
                  </div>
                </div>

                <div className="try-section">
                  <h3>Try searching for:</h3>
                  <div className="sample-queries">
                    <button onClick={() => handleSearch('machine learning')} className="sample-btn">
                      machine learning
                    </button>
                    <button onClick={() => handleSearch('deep learning neural networks')} className="sample-btn">
                      neural networks
                    </button>
                    <button onClick={() => handleSearch('NLP transformers')} className="sample-btn">
                      NLP transformers
                    </button>
                    <button onClick={() => handleSearch('computer vision')} className="sample-btn">
                      computer vision
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>Neural Search Engine © 2024 | Powered by FAISS & Sentence Transformers</p>
      </footer>
    </div>
  );
}

export default App;
