import { Activity, RotateCcw, Settings, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import ApiService from '../services/api';
import { HealthResponse, SessionInfo } from '../types/api';

interface SidebarProps {
  sessionId: string | null;
  onClearHistory: () => void;
  onNewSession: () => void;
  onSwitchSession: (sessionId: string) => void;
  isLoading: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessionId, 
  onClearHistory, 
  onNewSession, 
  onSwitchSession,
  isLoading 
}) => {
  const [activeSessions, setActiveSessions] = useState<SessionInfo[]>([]);
  const [healthStatus, setHealthStatus] = useState<HealthResponse | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadActiveSessions();
    checkHealth();
  }, []);

  const loadActiveSessions = async () => {
    try {
      const response = await ApiService.listActiveSessions();
      setActiveSessions(response.sessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  };

  const checkHealth = async () => {
    try {
      const health = await ApiService.healthCheck();
      setHealthStatus(health);
    } catch (error) {
      console.error('Health check failed:', error);
    }
  };

  const handleClearHistory = async () => {
    if (sessionId && window.confirm('Are you sure you want to clear this chat history?')) {
      try {
        await ApiService.clearChatHistory(sessionId);
        onClearHistory();
        loadActiveSessions();
      } catch (error) {
        console.error('Failed to clear history:', error);
      }
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>RAG Chatbot</h2>
        <button
          onClick={onNewSession}
          className="new-session-button"
          disabled={isLoading}
        >
          <RotateCcw size={16} />
          New Chat
        </button>
      </div>

      <div className="sidebar-section">
        <h3>Current Session</h3>
        {sessionId ? (
          <div className="session-info">
            <p className="session-id">ID: {sessionId.slice(-8)}</p>
            <button
              onClick={handleClearHistory}
              className="clear-button"
              disabled={isLoading}
            >
              <Trash2 size={14} />
              Clear History
            </button>
          </div>
        ) : (
          <p className="no-session">No active session</p>
        )}
      </div>

      <div className="sidebar-section">
        <h3>Active Sessions ({activeSessions.length})</h3>
        <div className="sessions-list">
          {activeSessions.map((session) => (
            <div 
              key={session.session_id} 
              className={`session-item ${session.session_id === sessionId ? 'active' : ''}`}
              onClick={() => onSwitchSession(session.session_id)}
              style={{ cursor: 'pointer' }}
            >
              <span className="session-name">
                {session.session_id.slice(-8)}
              </span>
              <span className="message-count">
                {session.message_count} msgs
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="settings-button"
        >
          <Settings size={16} />
          Settings
        </button>
        
        {showSettings && (
          <div className="settings-panel">
            <div className="health-status">
              <div className="health-item">
                <Activity size={14} />
                <span>API: {healthStatus?.status || 'Unknown'}</span>
              </div>
              <div className="health-item">
                <span className={`status-indicator ${healthStatus?.redis_connected ? 'connected' : 'disconnected'}`}>
                  Redis: {healthStatus?.redis_connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
            
            <button onClick={checkHealth} className="refresh-health">
              Refresh Status
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
