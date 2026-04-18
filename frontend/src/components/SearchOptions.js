import React, { useState, useEffect } from 'react';
import { FiSettings } from 'react-icons/fi';
import '../styles/SearchOptions.css';

const SearchOptions = ({ options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localOptions, setLocalOptions] = useState(options);

  const handleChange = (key, value) => {
    const newOptions = { ...localOptions, [key]: value };
    setLocalOptions(newOptions);
    onChange(newOptions);
  };

  return (
    <div className="search-options-container">
      <button
        className="options-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="Search options"
      >
        <FiSettings />
        <span>Options</span>
      </button>

      {isOpen && (
        <div className="options-panel">
          <div className="option-group">
            <label>Results (top_k)</label>
            <input
              type="number"
              min="1"
              max="100"
              value={localOptions.topK}
              onChange={(e) => handleChange('topK', parseInt(e.target.value))}
              className="option-input"
            />
          </div>

          <div className="option-group">
            <label>
              <input
                type="checkbox"
                checked={localOptions.hybrid}
                onChange={(e) => handleChange('hybrid', e.target.checked)}
              />
              Hybrid Search
            </label>
            <p className="option-help">Use both vector and text search</p>
          </div>

          <div className="option-group">
            <label>Min Score</label>
            <div className="slider-container">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={localOptions.minScore}
                onChange={(e) => handleChange('minScore', parseFloat(e.target.value))}
                className="option-slider"
              />
              <span className="slider-value">{localOptions.minScore.toFixed(2)}</span>
            </div>
          </div>

          <button
            className="close-options"
            onClick={() => setIsOpen(false)}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchOptions;
