import React, { useState, useEffect } from 'react';
import { ValidationRequest } from '../types/api';
import { useValidation } from '../hooks/useValidation';
import './ValidationPanel.css';

interface ValidationPanelProps {
  query?: string;
  response?: string;
  onValidationComplete?: (result: any) => void;
}

const ValidationPanel: React.FC<ValidationPanelProps> = ({
  query = '',
  response = '',
  onValidationComplete
}) => {
  const {
    validationResult,
    validationStats,
    isValidating,
    isLoadingStats,
    isSubmittingFeedback,
    error,
    validateResponse,
    loadValidationStats,
    submitFeedback,
    clearError
  } = useValidation();

  const [validationData, setValidationData] = useState<ValidationRequest>({
    query,
    response,
    context: '',
    feedback_type: undefined
  });
  const [showStats, setShowStats] = useState(false);

  useEffect(() => {
    setValidationData(prev => ({ ...prev, query, response }));
  }, [query, response]);

  const handleValidation = async () => {
    if (!validationData.query.trim() || !validationData.response.trim()) {
      return;
    }

    const result = await validateResponse(validationData);
    if (result && onValidationComplete) {
      onValidationComplete(result);
    }
  };

  const handleLoadStats = async () => {
    const stats = await loadValidationStats();
    if (stats) {
      setShowStats(true);
    }
  };

  const handleSubmitFeedback = async (rating: number, feedback: string) => {
    if (!validationResult) return;

    await submitFeedback({
      validation_id: validationResult.validation_id,
      user_feedback: feedback,
      rating,
      additional_notes: ''
    });
  };

  return (
    <div className="validation-panel">
      <div className="validation-header">
        <h3>Response Validation</h3>
        <button
          onClick={handleLoadStats}
          className="stats-button"
          disabled={isValidating || isLoadingStats}
        >
          {isLoadingStats ? 'Loading...' : 'View Stats'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} style={{ marginLeft: '10px', fontSize: '12px' }}>
            ✕
          </button>
        </div>
      )}

      <div className="validation-form">
        <div className="form-group">
          <label htmlFor="query">Query:</label>
          <textarea
            id="query"
            value={validationData.query}
            onChange={(e) => setValidationData(prev => ({ ...prev, query: e.target.value }))}
            placeholder="Enter the user query..."
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="response">Response:</label>
          <textarea
            id="response"
            value={validationData.response}
            onChange={(e) => setValidationData(prev => ({ ...prev, response: e.target.value }))}
            placeholder="Enter the AI response..."
            rows={4}
          />
        </div>

        <div className="form-group">
          <label htmlFor="context">Context (optional):</label>
          <textarea
            id="context"
            value={validationData.context || ''}
            onChange={(e) => setValidationData(prev => ({ ...prev, context: e.target.value }))}
            placeholder="Additional context..."
            rows={2}
          />
        </div>

        <div className="form-group">
          <label htmlFor="feedback-type">Feedback Type:</label>
          <select
            id="feedback-type"
            value={validationData.feedback_type || ''}
            onChange={(e) => setValidationData(prev => ({ 
              ...prev, 
              feedback_type: e.target.value as any || undefined 
            }))}
          >
            <option value="">Select feedback type</option>
            <option value="helpful">Helpful</option>
            <option value="not_helpful">Not Helpful</option>
            <option value="inaccurate">Inaccurate</option>
            <option value="incomplete">Incomplete</option>
          </select>
        </div>

        <button
          onClick={handleValidation}
          disabled={isValidating}
          className="validate-button"
        >
          {isValidating ? 'Validating...' : 'Validate Response'}
        </button>
      </div>

      {validationResult && (
        <div className="validation-result">
          <h4>Validation Result</h4>
          <div className="result-details">
            <div className="result-summary">
              <p><strong>Validation ID:</strong> {validationResult.validation_id}</p>
              <p><strong>Valid:</strong> 
                <span className={`validity-badge ${validationResult.is_valid ? 'valid' : 'invalid'}`}>
                  {validationResult.is_valid ? '✓ Valid' : '✗ Invalid'}
                </span>
              </p>
              <p><strong>Quality Score:</strong> 
                <span className={`quality-score ${validationResult.quality_score >= 0.7 ? 'high' : validationResult.quality_score >= 0.4 ? 'medium' : 'low'}`}>
                  {(validationResult.quality_score * 100).toFixed(1)}%
                </span>
              </p>
              <p><strong>Timestamp:</strong> {new Date(validationResult.timestamp).toLocaleString()}</p>
            </div>

            {validationResult.validation_details && (
              <div className="validation-details">
                <h5>Detailed Analysis</h5>
                
                <div className="detail-section">
                  <h6>Document Analysis</h6>
                  <p><strong>Response Length:</strong> {validationResult.validation_details.response_length} characters</p>
                  <p><strong>Source Documents:</strong> {validationResult.validation_details.num_source_documents}</p>
                  <p><strong>Method:</strong> {validationResult.validation_details.validation_method}</p>
                </div>

                <div className="detail-section">
                  <h6>Grounding Analysis</h6>
                  <p><strong>Is Grounded:</strong> 
                    <span className={`grounding-badge ${validationResult.validation_details.grounding.is_grounded ? 'grounded' : 'not-grounded'}`}>
                      {validationResult.validation_details.grounding.is_grounded ? '✓ Grounded' : '✗ Not Grounded'}
                    </span>
                  </p>
                  <p><strong>Confidence:</strong> {(validationResult.validation_details.grounding.confidence * 100).toFixed(1)}%</p>
                  <p><strong>Grounding Ratio:</strong> {(validationResult.validation_details.grounding.grounding_ratio * 100).toFixed(1)}%</p>
                  <p><strong>Overlapping Terms:</strong> {validationResult.validation_details.grounding.overlapping_terms} / {validationResult.validation_details.grounding.total_response_terms}</p>
                </div>

                <div className="detail-section">
                  <h6>Factual Consistency</h6>
                  <p><strong>Is Consistent:</strong> 
                    <span className={`consistency-badge ${validationResult.validation_details.factual_consistency.is_consistent ? 'consistent' : 'inconsistent'}`}>
                      {validationResult.validation_details.factual_consistency.is_consistent ? '✓ Consistent' : '✗ Inconsistent'}
                    </span>
                  </p>
                  <p><strong>Confidence:</strong> {(validationResult.validation_details.factual_consistency.confidence * 100).toFixed(1)}%</p>
                  <p><strong>Explanation:</strong> {validationResult.validation_details.factual_consistency.explanation}</p>
                </div>

                <div className="detail-section">
                  <h6>Retrieval Quality</h6>
                  <p><strong>Overall Quality:</strong> {(validationResult.validation_details.retrieval_quality.retrieval_quality * 100).toFixed(1)}%</p>
                  <p><strong>Coverage:</strong> {validationResult.validation_details.retrieval_quality.coverage.toFixed(2)}</p>
                  <p><strong>Documents Retrieved:</strong> {validationResult.validation_details.retrieval_quality.num_documents}</p>
                  
                  {validationResult.validation_details.retrieval_quality.relevance_scores.length > 0 && (
                    <div className="relevance-scores">
                      <strong>Document Relevance Scores:</strong>
                      <div className="score-list">
                        {validationResult.validation_details.retrieval_quality.relevance_scores.map((score, index) => (
                          <span key={index} className="relevance-score">
                            Doc {index + 1}: {(score * 100).toFixed(1)}%
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="detail-section">
                  <h6>Overall Assessment</h6>
                  <p><strong>Quality Score:</strong> {(validationResult.validation_details.overall_quality.score * 100).toFixed(1)}%</p>
                  <p><strong>High Quality:</strong> 
                    <span className={`quality-badge ${validationResult.validation_details.overall_quality.is_high_quality ? 'high' : 'low'}`}>
                      {validationResult.validation_details.overall_quality.is_high_quality ? '✓ High Quality' : '⚠ Needs Review'}
                    </span>
                  </p>
                  <p><strong>Recommendation:</strong> 
                    <span className={`recommendation ${validationResult.validation_details.overall_quality.recommendation}`}>
                      {validationResult.validation_details.overall_quality.recommendation.charAt(0).toUpperCase() + validationResult.validation_details.overall_quality.recommendation.slice(1)}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Legacy fields for backward compatibility */}
            {validationResult.status && (
              <p><strong>Status:</strong> {validationResult.status}</p>
            )}
            {validationResult.score !== undefined && (
              <p><strong>Legacy Score:</strong> {validationResult.score || 'N/A'}</p>
            )}
            {validationResult.feedback && (
              <p><strong>Feedback:</strong> {validationResult.feedback}</p>
            )}
            {validationResult.suggestions && validationResult.suggestions.length > 0 && (
              <div>
                <strong>Suggestions:</strong>
                <ul>
                  {validationResult.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="feedback-section">
            <h5>Submit Additional Feedback</h5>
            <div className="rating-buttons">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  onClick={() => handleSubmitFeedback(rating, `Rating: ${rating}/5`)}
                  className="rating-button"
                  disabled={isSubmittingFeedback}
                >
                  {rating}⭐
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showStats && validationStats && (
        <div className="validation-stats">
          <h4>Validation Statistics</h4>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Total Validations:</span>
              <span className="stat-value">{validationStats.total_validations}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Average Score:</span>
              <span className="stat-value">{validationStats.average_score?.toFixed(2) || 'N/A'}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Feedback Count:</span>
              <span className="stat-value">{validationStats.feedback_count}</span>
            </div>
          </div>

          {validationStats.recent_validations && validationStats.recent_validations.length > 0 && (
            <div className="recent-validations">
              <h5>Recent Validations</h5>
              <div className="recent-list">
                {validationStats.recent_validations.slice(0, 5).map((validation, index) => (
                  <div key={validation.validation_id || index} className="recent-item">
                    <span className="validation-score">
                      Score: {validation.score || 'N/A'}
                    </span>
                    <span className="validation-time">
                      {new Date(validation.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => setShowStats(false)}
            className="close-stats-button"
          >
            Close Stats
          </button>
        </div>
      )}
    </div>
  );
};

export default ValidationPanel;
