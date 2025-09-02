import React, { useEffect, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import './App.css';
import ChatInput from './components/ChatInput';
import ChatMessage from './components/ChatMessage';
import SearchResults from './components/SearchResults';
import Sidebar from './components/Sidebar';
import ApiService from './services/api';
import { ChatMessage as ChatMessageType, SearchResponse } from './types/api';

function App() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [lastSearchResponse, setLastSearchResponse] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initialize with a new session
    handleNewSession();
  }, []);

  const handleNewSession = () => {
    const newSessionId = `session_${uuidv4().replace(/-/g, '').slice(0, 12)}_${Math.floor(Date.now() / 1000)}`;
    setSessionId(newSessionId);
    setMessages([]);
    setLastSearchResponse(null);
    setError(null);
  };

  const handleSendMessage = async (messageContent: string) => {
    if (!sessionId) return;

    const userMessage: ChatMessageType = {
      role: 'user',
      content: messageContent,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const searchRequest = {
        query: messageContent,
        top_k: 5,
        session_id: sessionId,
        use_new_structure: true,
      };

      const response = await ApiService.search(searchRequest);
      
      const assistantMessage: ChatMessageType = {
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setLastSearchResponse(response);
      setSessionId(response.session_id); // Update session ID from response

    } catch (error: any) {
      console.error('Search failed:', error);
      setError(error.message || 'Failed to get response');
      
      const errorMessage: ChatMessageType = {
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    setLastSearchResponse(null);
    setError(null);
  };

  const handleSwitchSession = async (newSessionId: string) => {
    try {
      setIsLoading(true);
      setSessionId(newSessionId);
      
      // Load chat history for the new session
      const chatHistory = await ApiService.getChatHistory(newSessionId);
      setMessages(chatHistory.messages);
      setLastSearchResponse(null);
      setError(null);
    } catch (error: any) {
      console.error('Failed to switch session:', error);
      setError('Failed to load session history');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <Sidebar
        sessionId={sessionId}
        onClearHistory={handleClearHistory}
        onNewSession={handleNewSession}
        onSwitchSession={handleSwitchSession}
        isLoading={isLoading}
      />
      
      <div className="main-content">
        <div className="chat-container">
          <div className="messages-container">
            {messages.length === 0 && (
              <div className="welcome-message">
                <h2>Welcome to RAG Chatbot</h2>
                <p>Ask me anything about your documents. I'll search through the knowledge base to provide you with relevant information.</p>
                <div className="example-questions">
                  <h3>Example questions you can ask:</h3>
                  <ul>
                    <li>"What is the main topic of the document?"</li>
                    <li>"Can you summarize the key points?"</li>
                    <li>"Tell me about [specific topic]"</li>
                  </ul>
                </div>
              </div>
            )}
            
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                isLatest={index === messages.length - 1}
              />
            ))}
            
            {error && (
              <div className="error-message">
                <p>⚠️ {error}</p>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            disabled={!sessionId}
          />
        </div>

        {lastSearchResponse && (
          <div className="results-panel">
            <SearchResults
              results={lastSearchResponse.results}
              searchMethod={lastSearchResponse.search_method}
              responseTime={lastSearchResponse.response_time_ms}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
