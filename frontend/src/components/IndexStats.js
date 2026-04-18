import React, { useState, useEffect } from 'react';
import { searchApi } from '../services/api';
import '../styles/IndexStats.css';

const IndexStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchApi.getStats();
      setStats(data);
    } catch (err) {
      setError('Failed to fetch index statistics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStats();
    }
  }, [isOpen]);

  return (
    <div className="index-stats-container">
      <button
        className="stats-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="Index statistics"
      >
        📊 Stats
      </button>

      {isOpen && (
        <div className="stats-panel">
          <div className="stats-header">
            <h3>Index Statistics</h3>
            <button className="refresh-btn" onClick={fetchStats} disabled={loading}>
              {loading ? '⟳' : '↻'}
            </button>
          </div>

          {error && <div className="stats-error">{error}</div>}

          {stats && (
            <div className="stats-content">
              <div className="stat-item">
                <span className="stat-label">Documents:</span>
                <span className="stat-value">{stats.total_documents}</span>
              </div>

              <div className="stat-item">
                <span className="stat-label">Embedding Dim:</span>
                <span className="stat-value">{stats.embedding_dimension}</span>
              </div>

              <div className="stat-item">
                <span className="stat-label">Index Size:</span>
                <span className="stat-value">{stats.index_size_mb} MB</span>
              </div>

              <div className="stat-item full-width">
                <span className="stat-label">Model:</span>
                <code className="stat-model">{stats.embedding_model}</code>
              </div>

              <div className="stat-item full-width">
                <span className="stat-label">Updated:</span>
                <span className="stat-value">
                  {new Date(stats.last_updated).toLocaleString()}
                </span>
              </div>
            </div>
          )}

          {loading && <div className="stats-loading">Loading...</div>}
        </div>
      )}
    </div>
  );
};

export default IndexStats;
