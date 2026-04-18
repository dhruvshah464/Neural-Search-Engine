import React, { useState } from 'react';
import ResultCard from './ResultCard';
import '../styles/SearchResults.css';

const SearchResults = ({ results, query, loading, error, searchTime }) => {
  const [expandedIndex, setExpandedIndex] = useState(null);

  if (loading) {
    return (
      <div className="search-results-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Searching...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="search-results-container">
        <div className="error-message">
          <h3>Search Error</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="search-results-container">
        <div className="no-results">
          <h3>No results found</h3>
          <p>Try adjusting your search query</p>
        </div>
      </div>
    );
  }

  return (
    <div className="search-results-container">
      <div className="results-header">
        <h2>Search Results</h2>
        <p className="results-info">
          Found <strong>{results.length}</strong> results
          {searchTime && <span className="search-time"> in {searchTime.toFixed(2)}ms</span>}
        </p>
      </div>

      <div className="results-list">
        {results.map((result, index) => (
          <ResultCard
            key={result.id}
            result={result}
            expanded={expandedIndex === index}
            onToggle={() => setExpandedIndex(expandedIndex === index ? null : index)}
          />
        ))}
      </div>
    </div>
  );
};

export default SearchResults;
