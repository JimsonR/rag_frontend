export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface SearchRequest {
  query: string;
  top_k?: number;
  session_id?: string;
  use_new_structure?: boolean;
}

export interface SearchResponse {
  answer: string;
  results: SearchResult[];
  count: number;
  search_method: string;
  session_id: string;
  query_id: string;
  response_time_ms: number;
}

export interface SearchResult {
  score: number;
  metadata: {
    file_path?: string;
    chunk_index?: number;
    title?: string;
    page_number?: number;
    source?: string;
    [key: string]: any;
  };
  content: string;
}

export interface ChatHistoryResponse {
  session_id: string;
  messages: ChatMessage[];
  total_messages: number;
}

export interface HealthResponse {
  status: string;
  redis_connected: boolean;
  timestamp: string;
}

export interface ApiError {
  detail: string;
}

export interface SessionInfo {
  session_id: string;
  message_count: number;
  last_activity?: string;
}

// Upload API Types
export interface UploadResponse {
  success: boolean;
  s3_key: string;
  s3_url: string;
  file_size: number;
  upload_time: string;
  lambda_triggered: boolean;
  request_id?: string;
}

export interface LambdaResponse {
  execution_id: string;
  status: string;
  response_payload?: Record<string, any>;
  error_message?: string;
  execution_time_ms?: number;
  logs_available: boolean;
}

export interface ProcessingStatus {
  request_id: string;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  s3_key: string;
  upload_time: string;
  lambda_execution?: LambdaResponse;
  processing_results?: Record<string, any>;
}

export interface AWSHealthResponse {
  status: string;
  aws_connected: boolean;
  s3_accessible: boolean;
  lambda_accessible: boolean;
  timestamp: string;
}

export interface UploadInfo {
  request_id: string;
  s3_key: string;
  status: string;
  upload_time: string;
  has_results: boolean;
}

// Validation API Types
export interface ValidationRequest {
  query: string;
  response: string;
  context?: string;
  feedback_type?: 'helpful' | 'not_helpful' | 'inaccurate' | 'incomplete';
}

export interface GroundingDetails {
  is_grounded: boolean;
  confidence: number;
  grounding_ratio: number;
  overlapping_terms: number;
  total_response_terms: number;
  method: string;
}

export interface FactualConsistency {
  is_consistent: boolean;
  confidence: number;
  explanation: string;
  method: string;
}

export interface RetrievalQuality {
  retrieval_quality: number;
  coverage: number;
  relevance_scores: number[];
  simple_relevance_scores: number[];
  num_documents: number;
  method: string;
}

export interface OverallQuality {
  score: number;
  is_high_quality: boolean;
  recommendation: string;
  method: string;
}

export interface ValidationDetails {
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

export interface ValidationResponse {
  validation_id: string;
  query: string;
  is_valid: boolean;
  quality_score: number;
  validation_details: ValidationDetails;
  timestamp: string;
  status?: string;
  score?: number;
  feedback?: string;
  suggestions?: string[];
}

export interface FeedbackRequest {
  validation_id: string;
  user_feedback: string;
  rating: number; // 1-5 scale
  additional_notes?: string;
}

export interface FeedbackResponse {
  feedback_id: string;
  status: string;
  message: string;
  timestamp: string;
}

export interface ValidationStats {
  total_validations: number;
  average_score: number;
  feedback_count: number;
  recent_validations: ValidationResponse[];
}
