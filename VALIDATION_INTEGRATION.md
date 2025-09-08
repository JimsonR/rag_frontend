# Validation Integration Documentation

This document explains how to use the new validation endpoints that have been integrated into the RAG frontend.

## Overview

The validation system allows users to validate AI responses, submit feedback, and view validation statistics. It consists of:

1. **Backend validation endpoints** (added to your FastAPI backend)
2. **Frontend API service methods** (in `src/services/api.ts`)
3. **TypeScript types** (in `src/types/api.ts`)
4. **React components** (ValidationPanel)
5. **Custom React hook** (useValidation)

## Backend Endpoints

The following endpoints should be available in your FastAPI backend:

### POST /api/validate
Validates a query-response pair.

**Request Body:**
```json
{
  "query": "What is artificial intelligence?",
  "response": "AI is a field of computer science...",
  "context": "Educational content",
  "feedback_type": "helpful"
}
```

**Response:**
```json
{
  "validation_id": "val_1757325823_1691a908",
  "query": "Why was the password to the petitioner's computer not disclosed?",
  "is_valid": false,
  "quality_score": 0.49818852085816234,
  "validation_details": {
    "query": "Why was the password to the petitioner's computer not disclosed?",
    "response_length": 2269,
    "num_source_documents": 5,
    "timestamp": "2025-09-08T15:33:41.887446",
    "validation_method": "simple",
    "grounding": {
      "is_grounded": false,
      "confidence": 0.23684210526315788,
      "grounding_ratio": 0.23684210526315788,
      "overlapping_terms": 27,
      "total_response_terms": 114,
      "method": "simple_text_overlap"
    },
    "factual_consistency": {
      "is_consistent": true,
      "confidence": 0.6,
      "explanation": "Parsed from non-JSON response",
      "method": "llm_validation_fallback"
    },
    "retrieval_quality": {
      "retrieval_quality": 0.8172583937644958,
      "coverage": 1.6666666666666667,
      "relevance_scores": [0.8447949886322021, 0.8282588720321655, 0.8130511045455933, 0.8004390597343445, 0.7997479438781738],
      "simple_relevance_scores": [0.4375, 0.375, 0.4375, 0.375, 0.375],
      "num_documents": 5,
      "method": "simple_metrics"
    },
    "overall_quality": {
      "score": 0.49818852085816234,
      "is_high_quality": false,
      "recommendation": "review",
      "method": "simple_weighted_average"
    }
  },
  "timestamp": "2025-09-08T15:33:43.625878"
}
```

### POST /api/feedback
Submits feedback for a validation.

**Request Body:**
```json
{
  "validation_id": "val_123456",
  "user_feedback": "Very helpful response",
  "rating": 5,
  "additional_notes": "Could use more examples"
}
```

### GET /api/validation-stats
Returns validation statistics.

**Response:**
```json
{
  "total_validations": 150,
  "average_score": 0.82,
  "feedback_count": 75,
  "recent_validations": [...]
}
```

## Frontend Integration

### 1. API Service Methods

The `ApiService` class now includes three new methods:

```typescript
// Validate a response
const result = await ApiService.validateResponse({
  query: "What is AI?",
  response: "AI is artificial intelligence...",
  context: "Educational content",
  feedback_type: "helpful"
});

// Submit feedback
await ApiService.submitFeedback({
  validation_id: result.validation_id,
  user_feedback: "Great response!",
  rating: 5,
  additional_notes: ""
});

// Get validation statistics
const stats = await ApiService.getValidationStats();
```

### 2. Custom Hook

Use the `useValidation` hook for better state management:

```typescript
import { useValidation } from '../hooks/useValidation';

function MyComponent() {
  const {
    validationResult,
    validationStats,
    isValidating,
    error,
    validateResponse,
    loadValidationStats,
    submitFeedback
  } = useValidation();

  const handleValidate = async () => {
    const result = await validateResponse({
      query: "What is AI?",
      response: "AI is artificial intelligence...",
      context: "Educational content"
    });
    
    if (result) {
      console.log('Validation score:', result.score);
    }
  };

  return (
    <div>
      <button onClick={handleValidate} disabled={isValidating}>
        {isValidating ? 'Validating...' : 'Validate'}
      </button>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
```

### 3. ValidationPanel Component

The `ValidationPanel` component provides a complete UI for validation:

```tsx
import ValidationPanel from './components/ValidationPanel';

function App() {
  return (
    <ValidationPanel
      query="What is artificial intelligence?"
      response="AI is a field of computer science..."
      onValidationComplete={(result) => {
        console.log('Validation completed:', result);
      }}
    />
  );
}
```

### 4. Navigation Integration

The validation panel has been integrated into the main app navigation as a third tab:

- **Chat Tab**: Normal chat interface
- **Upload & Manage Tab**: File upload and management
- **Validation Tab**: Response validation interface

## Features

### ValidationPanel Component Features

1. **Enhanced Result Display**: 
   - **Summary Section**: Quick overview with validity, quality score, and timestamp
   - **Detailed Analysis**: Comprehensive breakdown of validation metrics
   - **Grounding Analysis**: Shows how well the response is grounded in source documents
   - **Factual Consistency**: Indicates if the response is factually consistent
   - **Retrieval Quality**: Displays document relevance scores and coverage metrics
   - **Overall Assessment**: Final quality score and recommendation

2. **Visual Indicators**:
   - Color-coded badges for validity (✓ Valid / ✗ Invalid)
   - Quality score with color-coding (High: Green, Medium: Yellow, Low: Red)
   - Grounding status indicators
   - Recommendation badges (Approve, Review, Reject)

3. **Document Analysis**:
   - Response length and source document count
   - Individual document relevance scores
   - Grounding ratio and overlapping terms analysis

4. **Real-time Validation**: Validate responses and get comprehensive analysis
5. **Feedback System**: Submit ratings and additional feedback
6. **Statistics View**: View validation statistics and recent validations
7. **Error Handling**: Clear error messages and error dismissal
8. **Loading States**: Visual feedback during API calls

### ValidationSummary Component

A compact component for displaying validation results in other parts of the app:

```tsx
import ValidationSummary from './components/ValidationSummary';

// Full summary
<ValidationSummary validation={validationResult} />

// Compact mode for inline display
<ValidationSummary validation={validationResult} compact={true} />
```

The compact mode shows essential indicators:
- ✓/✗ for validity
- Quality percentage
- G/U for grounded/ungrounded status

### Auto-population

When users navigate to the validation tab after a chat conversation, the panel automatically populates with the last query and response from the chat.

## TypeScript Types

All validation operations are fully typed with enhanced validation details:

```typescript
interface ValidationRequest {
  query: string;
  response: string;
  context?: string;
  feedback_type?: 'helpful' | 'not_helpful' | 'inaccurate' | 'incomplete';
}

interface ValidationResponse {
  validation_id: string;
  query: string;
  is_valid: boolean;
  quality_score: number;
  validation_details: ValidationDetails;
  timestamp: string;
  // Legacy fields for backward compatibility
  status?: string;
  score?: number;
  feedback?: string;
  suggestions?: string[];
}

interface ValidationDetails {
  query: string;
  response_length: number;
  num_source_documents: number;
  timestamp: string;
  validation_method: string;
  grounding: GroundingDetails;
  factual_consistency: FactualConsistency;
  retrieval_quality: RetrievalQuality;
  overall_quality: OverallQuality;
}

interface GroundingDetails {
  is_grounded: boolean;
  confidence: number;
  grounding_ratio: number;
  overlapping_terms: number;
  total_response_terms: number;
  method: string;
}

interface FactualConsistency {
  is_consistent: boolean;
  confidence: number;
  explanation: string;
  method: string;
}

interface RetrievalQuality {
  retrieval_quality: number;
  coverage: number;
  relevance_scores: number[];
  simple_relevance_scores: number[];
  num_documents: number;
  method: string;
}

interface OverallQuality {
  score: number;
  is_high_quality: boolean;
  recommendation: string;
  method: string;
}

interface FeedbackRequest {
  validation_id: string;
  user_feedback: string;
  rating: number;
  additional_notes?: string;
}

interface ValidationStats {
  total_validations: number;
  average_score: number;
  feedback_count: number;
  recent_validations: ValidationResponse[];
}
```

## Styling

The validation components include comprehensive CSS with:

- Responsive design for mobile and desktop
- Dark mode support
- Consistent styling with the rest of the app
- Loading and error states
- Accessible color schemes

## Usage Examples

### Basic Validation
```tsx
const { validateResponse } = useValidation();

await validateResponse({
  query: "Explain machine learning",
  response: "Machine learning is a subset of AI...",
});
```

### With Feedback
```tsx
const { validateResponse, submitFeedback } = useValidation();

const result = await validateResponse(data);
if (result) {
  await submitFeedback({
    validation_id: result.validation_id,
    user_feedback: "Excellent explanation!",
    rating: 5
  });
}
```

### Statistics Dashboard
```tsx
const { loadValidationStats, validationStats } = useValidation();

await loadValidationStats();
console.log('Total validations:', validationStats?.total_validations);
```

## Error Handling

The validation system includes comprehensive error handling:

- Network errors are caught and displayed to users
- Validation failures show specific error messages
- Users can dismiss errors and retry operations
- Loading states prevent multiple simultaneous requests

## Development Notes

- All API calls use relative URLs and work with the existing proxy configuration
- The validation tab integrates seamlessly with the existing navigation system
- The component is designed to be reusable in other parts of the application
- The custom hook provides a clean separation of concerns
