import axios from 'axios';
import {
    AWSHealthResponse,
    ChatHistoryResponse,
    FeedbackRequest,
    FeedbackResponse,
    HealthResponse,
    LambdaResponse,
    ProcessingStatus,
    SearchRequest,
    SearchResponse,
    SessionInfo,
    UploadInfo,
    UploadResponse,
    ValidationRequest,
    ValidationResponse,
    ValidationStats
} from '../types/api';

// Use relative URLs - works with:
// - Development: package.json proxy to localhost:8000
// - Production: nginx proxy to backend container
const API_BASE_URL = '/api';

// Configure axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Default timeout for regular API calls
  headers: {
    'Content-Type': 'application/json',
  },
});

// Configure axios instance for upload operations (longer timeout)
const uploadApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 420000, // 7 minutes timeout for upload/processing operations
  headers: {
    'Content-Type': 'multipart/form-data',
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

// Request interceptor for upload API
uploadApi.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} upload request to ${config.url}`);
    if (config.data instanceof FormData) {
      console.log('Upload request with FormData');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for upload API
uploadApi.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('Upload API Error:', error.response?.data || error.message);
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

  // Upload API Methods

  /**
   * Upload PDF file to S3 and trigger Lambda processing
   */
  static async uploadPDF(file: File, processImmediately: boolean = true): Promise<UploadResponse> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await uploadApi.post<UploadResponse>('/upload', formData, {
        params: {
          process_immediately: processImmediately
        }
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to upload file');
    }
  }

  /**
   * Get processing status for an upload
   */
  static async getProcessingStatus(requestId: string): Promise<ProcessingStatus> {
    try {
      const response = await api.get<ProcessingStatus>(`/status/${requestId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to get processing status');
    }
  }

  /**
   * Trigger Lambda processing manually
   */
  static async triggerLambdaProcessing(requestId: string): Promise<LambdaResponse> {
    try {
      const response = await uploadApi.post<LambdaResponse>(`/trigger-lambda/${requestId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to trigger Lambda processing');
    }
  }

  /**
   * List recent uploads
   */
  static async listRecentUploads(limit: number = 20): Promise<{ total_uploads: number; uploads: UploadInfo[] }> {
    try {
      const response = await api.get('/uploads', {
        params: { limit }
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to list uploads');
    }
  }

  /**
   * Get AWS health status
   */
  static async awsHealthCheck(): Promise<AWSHealthResponse> {
    try {
      const response = await api.get<AWSHealthResponse>('/aws-health');
      return response.data;
    } catch (error: any) {
      throw new Error('AWS health check failed');
    }
  }

  /**
   * Get Lambda execution logs
   */
  static async getLambdaLogs(executionId: string, lines: number = 50): Promise<any> {
    try {
      const response = await api.get(`/lambda-logs/${executionId}`, {
        params: { lines }
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to get Lambda logs');
    }
  }

  /**
   * List S3 files
   */
  static async listS3Files(prefix: string = 'uploads/', limit: number = 20): Promise<any> {
    try {
      const response = await api.get('/s3-files', {
        params: { prefix, limit }
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to list S3 files');
    }
  }

  /**
   * Validate query and response
   */
  static async validateResponse(validationData: ValidationRequest): Promise<ValidationResponse> {
    try {
      const response = await api.post<ValidationResponse>('/validate', validationData);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to validate response');
    }
  }

  /**
   * Submit feedback for validation
   */
  static async submitFeedback(feedbackData: FeedbackRequest): Promise<FeedbackResponse> {
    try {
      const response = await api.post<FeedbackResponse>('/feedback', feedbackData);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to submit feedback');
    }
  }

  /**
   * Get validation statistics
   */
  static async getValidationStats(): Promise<ValidationStats> {
    try {
      const response = await api.get<ValidationStats>('/validation-stats');
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to get validation statistics');
    }
  }
}

export default ApiService;
