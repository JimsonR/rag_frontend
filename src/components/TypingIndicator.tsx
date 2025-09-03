import React from 'react';
import './TypingIndicator.css';

interface TypingIndicatorProps {
  className?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ className = '' }) => {
  return (
    <div className={`message-container assistant-message typing-indicator-container ${className}`}>
      <div className="message-header">
        <span className="message-role">Assistant</span>
        <span className="message-timestamp">thinking...</span>
      </div>
      <div className="message-content assistant-content">
        <div className="typing-indicator">
          <div className="typing-text">
            <span>Thinking</span>
            <div className="typing-dots">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
          </div>
          <div className="thinking-animation">
            <div className="pulse-circle"></div>
            <div className="pulse-circle"></div>
            <div className="pulse-circle"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
