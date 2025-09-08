import React from 'react';
import { ValidationResponse } from '../types/api';
import './ValidationSummary.css';

interface ValidationSummaryProps {
  validation: ValidationResponse;
  compact?: boolean;
  className?: string;
}

/**
 * A compact summary component for displaying validation results
 * Can be used in chat messages, search results, or other components
 */
const ValidationSummary: React.FC<ValidationSummaryProps> = ({
  validation,
  compact = false,
  className = ''
}) => {
  const getQualityColor = (score: number) => {
    if (score >= 0.7) return 'high';
    if (score >= 0.4) return 'medium';
    return 'low';
  };

  const getValidityIcon = (isValid: boolean) => {
    return isValid ? '✓' : '✗';
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation.toLowerCase()) {
      case 'approve': return 'approve';
      case 'review': return 'review';
      case 'reject': return 'reject';
      default: return 'review';
    }
  };

  if (compact) {
    return (
      <div className={`validation-summary compact ${className}`}>
        <div className="compact-indicators">
          <span className={`validity-indicator ${validation.is_valid ? 'valid' : 'invalid'}`}>
            {getValidityIcon(validation.is_valid)}
          </span>
          <span className={`quality-indicator ${getQualityColor(validation.quality_score)}`}>
            {(validation.quality_score * 100).toFixed(0)}%
          </span>
          <span className={`grounding-indicator ${validation.validation_details?.grounding.is_grounded ? 'grounded' : 'ungrounded'}`}>
            {validation.validation_details?.grounding.is_grounded ? 'G' : 'U'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`validation-summary ${className}`}>
      <div className="summary-header">
        <span className="summary-title">Validation Summary</span>
        <span className="validation-id">ID: {validation.validation_id.slice(-8)}</span>
      </div>
      
      <div className="summary-metrics">
        <div className="metric">
          <span className="metric-label">Validity:</span>
          <span className={`metric-value validity ${validation.is_valid ? 'valid' : 'invalid'}`}>
            {getValidityIcon(validation.is_valid)} {validation.is_valid ? 'Valid' : 'Invalid'}
          </span>
        </div>
        
        <div className="metric">
          <span className="metric-label">Quality:</span>
          <span className={`metric-value quality ${getQualityColor(validation.quality_score)}`}>
            {(validation.quality_score * 100).toFixed(1)}%
          </span>
        </div>

        {validation.validation_details && (
          <>
            <div className="metric">
              <span className="metric-label">Grounded:</span>
              <span className={`metric-value grounding ${validation.validation_details.grounding.is_grounded ? 'grounded' : 'ungrounded'}`}>
                {getValidityIcon(validation.validation_details.grounding.is_grounded)} {validation.validation_details.grounding.is_grounded ? 'Yes' : 'No'}
              </span>
            </div>
            
            <div className="metric">
              <span className="metric-label">Consistent:</span>
              <span className={`metric-value consistency ${validation.validation_details.factual_consistency.is_consistent ? 'consistent' : 'inconsistent'}`}>
                {getValidityIcon(validation.validation_details.factual_consistency.is_consistent)} {validation.validation_details.factual_consistency.is_consistent ? 'Yes' : 'No'}
              </span>
            </div>

            <div className="metric">
              <span className="metric-label">Recommendation:</span>
              <span className={`metric-value recommendation ${getRecommendationColor(validation.validation_details.overall_quality.recommendation)}`}>
                {validation.validation_details.overall_quality.recommendation.charAt(0).toUpperCase() + validation.validation_details.overall_quality.recommendation.slice(1)}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="summary-timestamp">
        {new Date(validation.timestamp).toLocaleString()}
      </div>
    </div>
  );
};

export default ValidationSummary;
