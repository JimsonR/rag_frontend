import axios from 'axios';
import {
    ChatHistoryResponse,
    HealthResponse,
    SearchRequest,
    SearchResponse,
    SessionInfo
} from '../types/api';

// Configure axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export class ApiService {
  /**
   * Search documents with optional chat context
   */
  static async search(request: SearchRequest): Promise<SearchResponse> {
    try {
      const response = await api.post<SearchResponse>('/search', request);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to perform search');
    }
  }

  /**
   * Get chat history for a session
   */
  static async getChatHistory(sessionId: string): Promise<ChatHistoryResponse> {
    try {
      const response = await api.get<ChatHistoryResponse>(`/chat-history/${sessionId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to get chat history');
    }
  }

  /**
   * Clear chat history for a session
   */
  static async clearChatHistory(sessionId: string): Promise<{ cleared: boolean }> {
    try {
      const response = await api.delete(`/chat-history/${sessionId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to clear chat history');
    }
  }

  /**
   * List active sessions
   */
  static async listActiveSessions(): Promise<{ active_sessions: number; sessions: SessionInfo[] }> {
    try {
      const response = await api.get('/sessions');
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to list sessions');
    }
  }

  /**
   * Health check
   */
  static async healthCheck(): Promise<HealthResponse> {
    try {
      const response = await api.get<HealthResponse>('/');
      return response.data;
    } catch (error: any) {
      throw new Error('Health check failed');
    }
  }

  /**
   * Detailed health check
   */
  static async detailedHealthCheck(): Promise<any> {
    try {
      const response = await api.get('/health/detailed');
      return response.data;
    } catch (error: any) {
      throw new Error('Detailed health check failed');
    }
  }

  /**
   * Calculate similarity between two queries
   */
  static async calculateSimilarity(query1: string, query2: string): Promise<any> {
    try {
      const response = await api.post('/search/similarity', null, {
        params: { query1, query2 }
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to calculate similarity');
    }
  }
}

export default ApiService;
