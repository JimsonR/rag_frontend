import { useState, useCallback } from 'react';
import ApiService from '../services/api';
import { 
  ValidationRequest, 
  ValidationResponse, 
  ValidationStats, 
  FeedbackRequest, 
  FeedbackResponse 
} from '../types/api';

export interface UseValidationReturn {
  // State
  validationResult: ValidationResponse | null;
  validationStats: ValidationStats | null;
  isValidating: boolean;
  isLoadingStats: boolean;
  isSubmittingFeedback: boolean;
  error: string | null;

  // Actions
  validateResponse: (data: ValidationRequest) => Promise<ValidationResponse | null>;
  loadValidationStats: () => Promise<ValidationStats | null>;
  submitFeedback: (data: FeedbackRequest) => Promise<FeedbackResponse | null>;
  clearError: () => void;
  clearResults: () => void;
}

/**
 * Custom hook for managing validation operations
 * 
 * @example
 * ```tsx
 * const {
 *   validationResult,
 *   validationStats,
 *   isValidating,
 *   error,
 *   validateResponse,
 *   loadValidationStats,
 *   submitFeedback
 * } = useValidation();
 * 
 * // Validate a response
 * const handleValidation = async () => {
 *   const result = await validateResponse({
 *     query: "What is AI?",
 *     response: "AI is artificial intelligence...",
 *     context: "Educational content",
 *     feedback_type: "helpful"
 *   });
 *   
 *   if (result) {
 *     console.log('Validation score:', result.score);
 *   }
 * };
 * ```
 */
export const useValidation = (): UseValidationReturn => {
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null);
  const [validationStats, setValidationStats] = useState<ValidationStats | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateResponse = useCallback(async (data: ValidationRequest): Promise<ValidationResponse | null> => {
    if (isValidating) return null;

    setIsValidating(true);
    setError(null);

    try {
      const result = await ApiService.validateResponse(data);
      setValidationResult(result);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to validate response';
      setError(errorMessage);
      console.error('Validation error:', err);
      return null;
    } finally {
      setIsValidating(false);
    }
  }, [isValidating]);

  const loadValidationStats = useCallback(async (): Promise<ValidationStats | null> => {
    if (isLoadingStats) return null;

    setIsLoadingStats(true);
    setError(null);

    try {
      const stats = await ApiService.getValidationStats();
      setValidationStats(stats);
      return stats;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to load validation statistics';
      setError(errorMessage);
      console.error('Stats loading error:', err);
      return null;
    } finally {
      setIsLoadingStats(false);
    }
  }, [isLoadingStats]);

  const submitFeedback = useCallback(async (data: FeedbackRequest): Promise<FeedbackResponse | null> => {
    if (isSubmittingFeedback) return null;

    setIsSubmittingFeedback(true);
    setError(null);

    try {
      const result = await ApiService.submitFeedback(data);
      
      // Optionally reload stats after successful feedback submission
      setTimeout(() => {
        loadValidationStats();
      }, 1000);

      return result;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to submit feedback';
      setError(errorMessage);
      console.error('Feedback submission error:', err);
      return null;
    } finally {
      setIsSubmittingFeedback(false);
    }
  }, [isSubmittingFeedback, loadValidationStats]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearResults = useCallback(() => {
    setValidationResult(null);
    setValidationStats(null);
    setError(null);
  }, []);

  return {
    // State
    validationResult,
    validationStats,
    isValidating,
    isLoadingStats,
    isSubmittingFeedback,
    error,

    // Actions
    validateResponse,
    loadValidationStats,
    submitFeedback,
    clearError,
    clearResults,
  };
};

export default useValidation;
