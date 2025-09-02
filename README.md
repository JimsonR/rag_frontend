# RAG Chatbot Frontend

A React TypeScript frontend for the RAG (Retrieval-Augmented Generation) chatbot that provides an intelligent document search and chat interface.

## Features

- **Interactive Chat Interface**: Clean, modern chat UI with message history
- **Real-time Search**: Semantic search through document knowledge base
- **Session Management**: Multiple chat sessions with persistent history
- **Source Display**: View search results and sources alongside chat responses
- **Health Monitoring**: Real-time API and system health status
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **React 18** with TypeScript
- **Axios** for API communication
- **React Markdown** for rich text rendering
- **Lucide React** for icons
- **CSS3** with modern styling

## API Integration

The frontend integrates with your FastAPI backend that provides:

- Vector search with chat history context
- Redis-based session management
- MongoDB document storage
- OpenAI embeddings

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- FastAPI backend running on http://localhost:8000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
REACT_APP_API_URL=http://localhost:8000
```

3. Start the development server:
```bash
npm start
```

The application will open at http://localhost:3000

### Building for Production

```bash
npm run build
```

## Configuration

### Environment Variables

- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:8000)

### API Endpoints Used

- `POST /search` - Perform semantic search with chat context
- `GET /chat-history/{session_id}` - Retrieve chat history
- `DELETE /chat-history/{session_id}` - Clear chat history
- `GET /sessions` - List active sessions
- `GET /` - Health check
- `GET /health/detailed` - Detailed system status

## Components

### Core Components

- **App.tsx**: Main application component with state management
- **ChatMessage.tsx**: Individual chat message display
- **ChatInput.tsx**: Message input with send functionality
- **SearchResults.tsx**: Display search results and metadata
- **Sidebar.tsx**: Session management and system status

### Services

- **api.ts**: Axios-based API service with error handling
- **types/api.ts**: TypeScript interfaces for API responses

## Features in Detail

### Chat Interface
- Real-time messaging with loading indicators
- Markdown support for rich assistant responses
- Message timestamps and role indicators
- Auto-scroll to latest messages

### Session Management
- Unique session IDs for conversation context
- Session persistence with Redis backend
- Clear history functionality
- New session creation

### Search Results
- Source documents with relevance scores
- Metadata display (file paths, page numbers)
- Response time monitoring
- Search method indication

### Health Monitoring
- API connectivity status
- Redis connection monitoring
- Real-time health checks
- System component status

## Styling

The application uses a modern, clean design with:

- Blue and gray color scheme
- Responsive layout for all screen sizes
- Smooth animations and transitions
- Accessible color contrasts
- Mobile-optimized interface

## Error Handling

- Graceful API error handling
- User-friendly error messages
- Network error recovery
- Loading state management

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development

### Project Structure

```
src/
├── components/          # React components
├── services/           # API services
├── types/             # TypeScript interfaces
├── App.tsx            # Main app component
├── App.css            # Main styles
├── index.tsx          # React entry point
└── index.css          # Global styles
```

### Code Style

- TypeScript strict mode enabled
- Functional components with hooks
- Consistent naming conventions
- Error boundaries for robustness

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
