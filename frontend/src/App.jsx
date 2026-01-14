import { useState, useEffect, useCallback } from 'react';
import { ThreadSidebar } from './components/ThreadSidebar';
import { ChatInterface } from './components/ChatInterface';
import { useChat } from './hooks/useChat';
import { threadsApi, documentsApi } from './services/api';
import './index.css';

function App() {
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [enableWebSearch, setEnableWebSearch] = useState(false);
  const [documentsCount, setDocumentsCount] = useState(0);

  const {
    messages,
    isLoading,
    status,
    error,
    streamingContent,
    sources,
    loadMessages,
    sendMessage,
    clearChat,
    setMessages
  } = useChat(activeThreadId);

  // Load threads on mount
  useEffect(() => {
    loadThreads();
    loadDocumentsCount();
  }, []);

  // Load messages when thread changes
  useEffect(() => {
    if (activeThreadId) {
      loadMessages();
    } else {
      clearChat();
    }
  }, [activeThreadId, loadMessages, clearChat]);

  const loadThreads = async () => {
    try {
      const data = await threadsApi.list();
      setThreads(data);
    } catch (err) {
      console.error('Failed to load threads:', err);
    }
  };

  const loadDocumentsCount = async () => {
    try {
      const docs = await documentsApi.list();
      setDocumentsCount(docs.length);
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  };

  const handleCreateThread = async () => {
    try {
      const newThread = await threadsApi.create();
      setThreads(prev => [newThread, ...prev]);
      setActiveThreadId(newThread.id);
      setSidebarOpen(false); // Close sidebar on mobile
    } catch (err) {
      console.error('Failed to create thread:', err);
    }
  };

  const handleSelectThread = (threadId) => {
    setActiveThreadId(threadId);
    setSidebarOpen(false); // Close sidebar on mobile
  };

  const handleDeleteThread = async (threadId) => {
    if (!confirm('Delete this conversation?')) return;

    try {
      await threadsApi.delete(threadId);
      setThreads(prev => prev.filter(t => t.id !== threadId));
      if (activeThreadId === threadId) {
        setActiveThreadId(null);
      }
    } catch (err) {
      console.error('Failed to delete thread:', err);
    }
  };

  const handleSendMessage = async (content, webSearch) => {
    await sendMessage(content, webSearch);
    // Refresh threads to update title and timestamp
    loadThreads();
  };

  const handleUploadSuccess = (document) => {
    setDocumentsCount(prev => prev + 1);
  };

  return (
    <div className="fixed inset-0 flex bg-[var(--bg-app)] overflow-hidden">

      <ThreadSidebar
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThread}
        onCreateThread={handleCreateThread}
        onDeleteThread={handleDeleteThread}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <ChatInterface
        threadId={activeThreadId}
        messages={messages}
        isLoading={isLoading}
        status={status}
        streamingContent={streamingContent}
        sources={sources}
        error={error}
        enableWebSearch={enableWebSearch}
        onToggleWebSearch={() => setEnableWebSearch(!enableWebSearch)}
        onSendMessage={handleSendMessage}
        onUploadSuccess={handleUploadSuccess}
        documentsCount={documentsCount}
      />
    </div>
  );
}

export default App;
