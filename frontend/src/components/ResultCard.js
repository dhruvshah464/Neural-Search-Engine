import React from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import '../styles/ResultCard.css';

const ResultCard = ({ result, expanded, onToggle }) => {
  const score = (result.score * 100).toFixed(1);

  return (
    <div className="result-card">
      <div className="result-header" onClick={onToggle}>
        <div className="result-title-section">
          <h3 className="result-title">{result.title}</h3>
          <span className={`score-badge score-${Math.min(Math.floor(score / 20), 4)}`}>
            {score}%
          </span>
        </div>
        <button className="expand-btn">
          {expanded ? <FiChevronUp /> : <FiChevronDown />}
        </button>
      </div>

      {expanded && (
        <div className="result-body">
          <p className="result-content">{result.content}</p>

          <div className="result-metadata">
            <div className="metadata-item">
              <span className="metadata-label">ID:</span>
              <code>{result.id}</code>
            </div>

            {result.similarity > 0 && (
              <div className="metadata-item">
                <span className="metadata-label">Vector Similarity:</span>
                <span className="metadata-value">
                  {(result.similarity * 100).toFixed(1)}%
                </span>
              </div>
            )}

            {result.relevance_score > 0 && (
              <div className="metadata-item">
                <span className="metadata-label">Text Relevance:</span>
                <span className="metadata-value">
                  {(result.relevance_score * 100).toFixed(1)}%
                </span>
              </div>
            )}

            {result.metadata && Object.keys(result.metadata).length > 0 && (
              <div className="metadata-item">
                <span className="metadata-label">Metadata:</span>
                <div className="metadata-tags">
                  {Object.entries(result.metadata).map(([key, value]) => (
                    <span key={key} className="metadata-tag">
                      {key}: {String(value)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultCard;
