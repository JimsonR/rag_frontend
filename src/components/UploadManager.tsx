import { AlertCircle, CheckCircle, Clock, Cloud, Database, Eye, RefreshCw, XCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import ApiService from '../services/api';
import { AWSHealthResponse, ProcessingStatus, UploadInfo } from '../types/api';

interface UploadManagerProps {
  refreshTrigger?: number;
}

const UploadManager: React.FC<UploadManagerProps> = ({ refreshTrigger = 0 }) => {
  const [uploads, setUploads] = useState<UploadInfo[]>([]);
  const [selectedUpload, setSelectedUpload] = useState<ProcessingStatus | null>(null);
  const [awsHealth, setAwsHealth] = useState<AWSHealthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUploads();
    checkAWSHealth();
  }, [refreshTrigger]);

  const loadUploads = async () => {
    try {
      setLoading(true);
      const response = await ApiService.listRecentUploads(10);
      setUploads(response.uploads);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const checkAWSHealth = async () => {
    try {
      const health = await ApiService.awsHealthCheck();
      setAwsHealth(health);
    } catch (error: any) {
      console.error('AWS health check failed:', error);
    }
  };

  const viewUploadDetails = async (requestId: string) => {
    try {
      const status = await ApiService.getProcessingStatus(requestId);
      setSelectedUpload(status);
    } catch (error: any) {
      setError(error.message);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={16} className="text-green-500" />;
      case 'failed':
        return <XCircle size={16} className="text-red-500" />;
      case 'processing':
        return <Clock size={16} className="text-blue-500" />;
      case 'uploaded':
        return <AlertCircle size={16} className="text-yellow-500" />;
      default:
        return <Clock size={16} className="text-gray-500" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${Math.round(bytes / (1024 * 1024))} MB`;
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="upload-manager">
      <div className="upload-manager-header">
        <h3>Document Uploads</h3>
        <div className="header-actions">
          <button onClick={loadUploads} className="refresh-button" disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* AWS Health Status */}
      {awsHealth && (
        <div className="aws-health-status">
          <div className="health-indicators">
            <div className={`health-item ${awsHealth.aws_connected ? 'connected' : 'disconnected'}`}>
              <Cloud size={14} />
              <span>AWS: {awsHealth.aws_connected ? 'Connected' : 'Disconnected'}</span>
            </div>
            <div className={`health-item ${awsHealth.s3_accessible ? 'connected' : 'disconnected'}`}>
              <Database size={14} />
              <span>S3: {awsHealth.s3_accessible ? 'Accessible' : 'Unavailable'}</span>
            </div>
            <div className={`health-item ${awsHealth.lambda_accessible ? 'connected' : 'disconnected'}`}>
              <span>λ: {awsHealth.lambda_accessible ? 'Ready' : 'Unavailable'}</span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="error-message">
          <p>⚠️ {error}</p>
        </div>
      )}

      {/* Uploads List */}
      <div className="uploads-list">
        {loading ? (
          <div className="loading-state">
            <RefreshCw size={20} className="animate-spin" />
            <p>Loading uploads...</p>
          </div>
        ) : uploads.length === 0 ? (
          <div className="empty-state">
            <p>No uploads found</p>
            <p className="empty-help">Upload a PDF document to get started</p>
          </div>
        ) : (
          uploads.map((upload) => (
            <div key={upload.request_id} className="upload-item">
              <div className="upload-summary">
                <div className="upload-info">
                  {getStatusIcon(upload.status)}
                  <div className="upload-details">
                    <p className="upload-key">{upload.s3_key.split('_').pop() || upload.s3_key}</p>
                    <p className="upload-meta">
                      {formatTimestamp(upload.upload_time)} • Status: {upload.status}
                      {upload.has_results && <span> • Has Results</span>}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => viewUploadDetails(upload.request_id)}
                  className="view-details-button"
                >
                  <Eye size={14} />
                  Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Details Modal */}
      {selectedUpload && (
        <div className="upload-details-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Upload Details</h4>
              <button
                onClick={() => setSelectedUpload(null)}
                className="close-button"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="detail-section">
                <h5>Upload Information</h5>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Request ID:</span>
                    <span className="value">{selectedUpload.request_id}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">S3 Key:</span>
                    <span className="value">{selectedUpload.s3_key}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Status:</span>
                    <span className={`value status-${selectedUpload.status}`}>
                      {getStatusIcon(selectedUpload.status)}
                      {selectedUpload.status}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Upload Time:</span>
                    <span className="value">{formatTimestamp(selectedUpload.upload_time)}</span>
                  </div>
                  {selectedUpload.status === 'processing' && (
                    <div className="detail-item">
                      <span className="label">Note:</span>
                      <span className="value processing-note">Processing can take up to 6.5 minutes for larger files</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedUpload.lambda_execution && (
                <div className="detail-section">
                  <h5>Processing Information</h5>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="label">Execution ID:</span>
                      <span className="value">{selectedUpload.lambda_execution.execution_id}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Execution Status:</span>
                      <span className="value">{selectedUpload.lambda_execution.status}</span>
                    </div>
                    {selectedUpload.lambda_execution.execution_time_ms && (
                      <div className="detail-item">
                        <span className="label">Execution Time:</span>
                        <span className="value">{selectedUpload.lambda_execution.execution_time_ms}ms</span>
                      </div>
                    )}
                    {selectedUpload.lambda_execution.error_message && (
                      <div className="detail-item">
                        <span className="label">Error:</span>
                        <span className="value error">{selectedUpload.lambda_execution.error_message}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedUpload.processing_results && (
                <div className="detail-section">
                  <h5>Processing Results</h5>
                  <pre className="results-json">
                    {JSON.stringify(selectedUpload.processing_results, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadManager;
