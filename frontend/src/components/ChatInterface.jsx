import { useRef, useEffect } from 'react';
import { Sparkles, FileText, Lock, Info, Share2, MoreHorizontal } from 'lucide-react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { DocumentUpload } from './DocumentUpload';
import { DocumentsList } from './DocumentsList';

export function ChatInterface({
    threadId,
    messages,
    isLoading,
    status,
    streamingContent,
    sources,
    error,
    enableWebSearch,
    onToggleWebSearch,
    onSendMessage,
    onUploadSuccess,
    documentsCount = 0
}) {
    const messagesEndRef = useRef(null);
    const scrollContainerRef = useRef(null);

    useEffect(() => {
        // Scroll within the container, not the entire page
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
    }, [messages, streamingContent]);

    return (
        <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg-app)] relative">

            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-purple-900/10 rounded-full blur-[100px]" />
            </div>

            {/* Header */}
            <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/80 backdrop-blur-md z-20 flex-shrink-0">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">Fyora Assistant</span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">BETA</span>
                    </div>
                    {threadId && (
                        <span className="text-xs text-[var(--text-tertiary)] flex items-center gap-1">
                            <Lock size={10} /> Private Session
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {documentsCount > 0 && (
                        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-panel)] border border-[var(--border-subtle)]">
                            <FileText size={14} className="text-indigo-400" />
                            <span className="text-xs font-medium text-[var(--text-secondary)]">{documentsCount} sources active</span>
                        </div>
                    )}
                    <button className="p-2 rounded-lg text-[var(--text-tertiary)] hover:bg-white/5">
                        <Share2 size={18} />
                    </button>
                    <button className="p-2 rounded-lg text-[var(--text-tertiary)] hover:bg-white/5">
                        <MoreHorizontal size={18} />
                    </button>
                </div>
            </header>

            {/* Scroll Area */}
            <div
                ref={scrollContainerRef}
                className="flex-1 min-h-0 overflow-y-auto relative z-10"
            >

                {!threadId ? (
                    <div className="h-full flex flex-col items-center justify-center p-6 max-w-3xl mx-auto">
                        <div className="text-center mb-10">
                            <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                                <Sparkles size={40} className="text-indigo-400" />
                            </div>
                            <h1 className="text-3xl font-bold mb-4">Unlock your files' potential</h1>
                            <p className="text-[var(--text-secondary)]">
                                Upload documents to get instant answers and summaries.
                            </p>
                        </div>
                        <DocumentUpload onUploadSuccess={onUploadSuccess} />
                    </div>
                ) : (
                    <div className="flex flex-col min-h-0">


                        {/* Sticky Docs Bar */}
                        <div className="sticky top-0 z-10 bg-[var(--bg-app)]/90 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 py-2">
                            <DocumentsList />
                            <div className="flex justify-between items-center mt-2">
                                <span className="text-[10px] uppercase text-[var(--text-tertiary)]">Today</span>
                                <button className="text-[10px] text-indigo-400">+ Add Context</button>
                            </div>
                        </div>

                        <MessageList
                            messages={messages}
                            streamingContent={streamingContent}
                            sources={sources}
                            status={status}
                            isLoading={isLoading}
                        />

                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Error Toast */}
            {error && (
                <div className="absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 text-sm z-50">
                    <Info size={16} /> {error}
                </div>
            )}

            {/* Input */}
            <div className="flex-shrink-0 z-20">
                <MessageInput
                    onSend={onSendMessage}
                    isLoading={isLoading}
                    disabled={!threadId}
                    enableWebSearch={enableWebSearch}
                    onToggleWebSearch={onToggleWebSearch}
                />
            </div>
        </div>
    );
}