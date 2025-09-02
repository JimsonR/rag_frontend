import React from 'react';
import { SearchResult } from '../types/api';

interface SearchResultsProps {
  results: SearchResult[];
  searchMethod: string;
  responseTime: number;
}

const SearchResults: React.FC<SearchResultsProps> = ({ results, searchMethod, responseTime }) => {
  if (!results || results.length === 0) {
    return null;
  }

  return (
    <div className="search-results">
      <div className="results-header">
        <h3>Sources ({results.length} results)</h3>
        <div className="search-info">
          <span className="search-method">Method: {searchMethod}</span>
          <span className="response-time">Response: {responseTime}ms</span>
        </div>
      </div>
      
      <div className="results-list">
        {results.map((result, index) => (
          <div key={index} className="result-item">
            <div className="result-header">
              <span className="result-score">
                Score: {(result.score * 100).toFixed(1)}%
              </span>
              {result.metadata?.title && (
                <span className="result-title">{result.metadata.title}</span>
              )}
            </div>
            
            <div className="result-content">
              <p>{result.content}</p>
            </div>
            
            <div className="result-metadata">
              {result.metadata?.file_path && (
                <span className="metadata-item">
                  📄 {result.metadata.file_path}
                </span>
              )}
              {result.metadata?.page_number && (
                <span className="metadata-item">
                  📖 Page {result.metadata.page_number}
                </span>
              )}
              {result.metadata?.chunk_index !== undefined && (
                <span className="metadata-item">
                  🔗 Chunk {result.metadata.chunk_index}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchResults;
