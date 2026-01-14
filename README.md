# Fyora AI - Chat Application with RAG & Web Search

A production-ready conversational AI application featuring Retrieval Augmented Generation (RAG) and real-time web search capabilities.

![Fyora AI](https://img.shields.io/badge/Fyora-AI-6366f1?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.9+-blue?style=flat-square)
![React](https://img.shields.io/badge/React-18+-61dafb?style=flat-square)
![LangChain](https://img.shields.io/badge/LangChain-0.1+-green?style=flat-square)

## ✨ Features

### Core Functionality
- **💬 Conversational Chat Interface** - Clean, intuitive UI with message history and real-time streaming
- **📄 RAG System** - Upload documents (PDF, TXT, DOCX, MD) for context-aware responses
- **🌐 Web Search** - Toggle real-time web search per query with source citations
- **🗂️ Thread Management** - Create, switch, and delete conversation threads
- **📊 Source Citations** - Clear indication of documents and web sources used

### Technical Highlights
- Real-time streaming responses (token-by-token display)
- Auto-generated thread titles based on first message
- Conversation memory with last 10 messages context
- Responsive design with mobile support
- Dark theme with modern UI animations

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| **Backend** | FastAPI (Python) |
| **Frontend** | React + Vite + Tailwind CSS |
| **LLM** | Groq API (Llama 3.3 70B) |
| **Vector DB** | ChromaDB |
| **Database** | SQLite |
| **Web Search** | Tavily API |
| **AI Framework** | LangChain |

## 📁 Project Structure

```
Fyora AI/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Environment configuration
│   │   ├── database.py          # SQLite setup
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/             # API endpoints
│   │   ├── services/            # Core services (RAG, LLM, Search)
│   │   └── utils/               # Document processing
│   ├── uploads/                 # Uploaded documents
│   ├── chroma_db/               # Vector database
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── hooks/               # Custom hooks
│   │   ├── services/            # API client
│   │   └── App.jsx              # Main application
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- Groq API Key ([Get free key](https://console.groq.com))
- Tavily API Key ([Get free key](https://tavily.com))

### 1. Clone the Repository
```bash
git clone https://github.com/Aryan-s16/RAG-Based-Chatbot-with-Web-Browsing-Enabled.git
cd fyora-ai
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your API keys:
# GROQ_API_KEY=your_groq_api_key
# TAVILY_API_KEY=your_tavily_api_key

# Start backend server
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Open Application
Visit `http://localhost:5173` in your browser.

## 📖 Usage Guide

### Creating a Conversation
1. Click "New Chat" in the sidebar
2. Type your message and press Enter
3. The thread title auto-generates from your first message

### Uploading Documents (RAG)
1. Drag & drop files into the upload zone, or click to select
2. Supported formats: PDF, TXT, DOCX, MD
3. Documents are chunked and embedded for retrieval

### Using Web Search
1. Click the globe icon (🌐) to enable web search
2. Your query will search the web for current information
3. Sources are cited in the response

### Switching Threads
- Click any thread in the sidebar to switch
- Delete threads with the trash icon (appears on hover)

## 🗄️ Database Schema

```sql
-- Conversation threads
CREATE TABLE threads (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

-- Chat messages
CREATE TABLE messages (
    id TEXT PRIMARY KEY,
    thread_id TEXT REFERENCES threads(id),
    role TEXT NOT NULL,  -- 'user' or 'assistant'
    content TEXT NOT NULL,
    sources TEXT,        -- JSON array of citations
    created_at TIMESTAMP
);

-- Document metadata
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_path TEXT NOT NULL,
    chunk_count INTEGER,
    uploaded_at TIMESTAMP
);
```

**Design Justification:**
- SQLite chosen for simplicity and zero-configuration setup
- Foreign keys enable cascade delete for thread cleanup
- JSON storage for flexible source citations
- Vector embeddings stored separately in ChromaDB for efficient similarity search

## 🔧 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/threads/` | GET | List all threads |
| `/api/threads/` | POST | Create new thread |
| `/api/threads/{id}` | PATCH | Update thread title |
| `/api/threads/{id}` | DELETE | Delete thread |
| `/api/threads/{id}/messages/` | GET | Get thread messages |
| `/api/threads/{id}/messages/chat` | POST | Send message (streaming) |
| `/api/documents/upload` | POST | Upload document |
| `/api/documents/` | GET | List documents |
| `/api/health` | GET | Health check |

## 🎨 UI Features

- **Dark Theme** - Easy on the eyes with vibrant accents
- **Streaming Indicators** - Visual feedback for thinking, searching, generating
- **Markdown Rendering** - Code blocks, lists, links in responses
- **Source Cards** - Click to view document/web sources
- **Responsive Design** - Works on desktop and mobile
- **Animations** - Smooth transitions and micro-interactions

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GROQ_API_KEY` | Groq API key for LLM | Yes |
| `TAVILY_API_KEY` | Tavily API key for web search | Yes |
| `DATABASE_URL` | SQLite database path | No (default: `sqlite:///./fyora.db`) |
| `CHROMA_PERSIST_DIR` | ChromaDB storage path | No (default: `./chroma_db`) |

### RAG Configuration (in `config.py`)
- `CHUNK_SIZE`: 500 characters per chunk
- `CHUNK_OVERLAP`: 50 characters overlap
- `TOP_K_RESULTS`: 5 most relevant chunks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open a Pull Request

## 📝 License

MIT License - feel free to use this project for learning and development.

## 🙏 Acknowledgments

- [LangChain](https://langchain.com) - AI framework
- [Groq](https://groq.com) - Fast LLM inference
- [Tavily](https://tavily.com) - AI-optimized search
- [ChromaDB](https://www.trychroma.com) - Vector database

---

Built with ❤️ for the Fyora AI Internship Assignment
