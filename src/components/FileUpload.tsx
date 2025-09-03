import { AlertCircle, CheckCircle, File, Loader, Upload, XCircle } from 'lucide-react';
import React, { useRef, useState } from 'react';
import ApiService from '../services/api';
import { ProcessingStatus, UploadResponse } from '../types/api';

interface FileUploadProps {
  onUploadComplete?: (response: UploadResponse) => void;
  onUploadProgress?: (progress: number) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadComplete, onUploadProgress }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];
    
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are allowed');
      return;
    }
    
    // Validate file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB');
      return;
    }
    
    uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    setError(null);
    setUploadResult(null);
    setProcessingStatus(null);
    
    try {
      onUploadProgress?.(10);
      
      const response = await ApiService.uploadPDF(file, true);
      setUploadResult(response);
      onUploadComplete?.(response);
      onUploadProgress?.(50);
      
      // Start polling for processing status if Lambda was triggered
      if (response.lambda_triggered && response.request_id) {
        pollProcessingStatus(response.request_id);
      } else {
        onUploadProgress?.(100);
      }
      
    } catch (error: any) {
      setError(error.message || 'Upload failed');
      onUploadProgress?.(0);
    } finally {
      setUploading(false);
    }
  };

  const pollProcessingStatus = (requestId: string) => {
    let attempts = 0;
    const maxAttempts = 390; // 390 attempts * 1 second = 6.5 minutes
    
    const poll = async () => {
      try {
        const status = await ApiService.getProcessingStatus(requestId);
        setProcessingStatus(status);
        
        if (status.status === 'completed') {
          onUploadProgress?.(100);
          return;
        } else if (status.status === 'failed') {
          setError('Processing failed');
          onUploadProgress?.(100);
          return;
        } else if (attempts < maxAttempts) {
          attempts++;
          setTimeout(poll, 1000);
          onUploadProgress?.(50 + (attempts / maxAttempts) * 40); // 50-90%
        } else {
          setError('Processing timeout after 6.5 minutes');
          onUploadProgress?.(100);
        }
      } catch (error: any) {
        setError('Failed to check processing status');
        onUploadProgress?.(100);
      }
    };
    
    poll();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const getStatusIcon = () => {
    if (uploading) return <Loader className="animate-spin" size={20} />;
    if (processingStatus?.status === 'completed') return <CheckCircle size={20} className="text-green-500" />;
    if (processingStatus?.status === 'failed' || error) return <XCircle size={20} className="text-red-500" />;
    if (processingStatus?.status === 'processing') return <Loader className="animate-spin" size={20} />;
    if (uploadResult) return <AlertCircle size={20} className="text-blue-500" />;
    return <Upload size={20} />;
  };

  const getStatusText = () => {
    if (uploading) return 'Uploading to S3...';
    if (processingStatus?.status === 'processing') return 'Processing document (may take up to 6.5 minutes for larger files)...';
    if (processingStatus?.status === 'completed') return 'Processing completed successfully';
    if (processingStatus?.status === 'failed') return 'Processing failed';
    if (error) return error;
    if (uploadResult) return 'Upload completed, processing started...';
    return 'Drop a PDF file here or click to browse';
  };

  return (
    <div className="file-upload-container">
      <div
        className={`file-upload-area ${isDragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="file-input-hidden"
        />
        
        <div className="upload-content">
          {getStatusIcon()}
          <p className="upload-text">{getStatusText()}</p>
          
          {uploadResult && (
            <div className="upload-details">
              <p className="file-info">
                <File size={16} />
                {Math.round(uploadResult.file_size / 1024)} KB uploaded
              </p>
              {uploadResult.request_id && (
                <p className="request-id">ID: {uploadResult.request_id.slice(-8)}</p>
              )}
            </div>
          )}
          
          {processingStatus && (
            <div className="processing-details">
              <p className="status-info">Status: {processingStatus.status}</p>
              {processingStatus.lambda_execution && (
                <p className="execution-info">
                  Execution: {processingStatus.lambda_execution.status}
                  {processingStatus.lambda_execution.execution_time_ms && (
                    <span> ({processingStatus.lambda_execution.execution_time_ms}ms)</span>
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      
      {!uploading && !uploadResult && (
        <div className="upload-help">
          <p>Supported: PDF files up to 50MB</p>
          <p>Processing time: Up to 6.5 minutes for larger documents</p>
          <p>The document will be processed and added to the knowledge base</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
