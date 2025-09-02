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
