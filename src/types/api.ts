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
