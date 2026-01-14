import { useState } from 'react';
import { Plus, MessageSquare, Trash2, Menu, X, Sparkles, Command } from 'lucide-react';

export function ThreadSidebar({
    threads,
    activeThreadId,
    onSelectThread,
    onCreateThread,
    onDeleteThread,
    isOpen,
    onToggle
}) {
    const [isCreating, setIsCreating] = useState(false);

    const handleCreate = async () => {
        setIsCreating(true);
        try {
            await onCreateThread();
        } finally {
            setIsCreating(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    };

    return (
        <>
            {/* Mobile toggle button */}
            <button
                onClick={onToggle}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass"
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Sidebar */}
            <aside
                className={`
          relative lg:static
          h-full w-[280px] flex-shrink-0
          bg-[var(--bg-panel)] border-r border-[var(--border-subtle)]
          flex flex-col
          transform transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          z-40
        `}
            >
                {/* Header */}
                <div className="p-5">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Sparkles size={16} className="text-white" />
                        </div>
                        <h1 className="text-lg font-bold tracking-tight text-white/90 font-['Inter']">Fyora AI</h1>
                    </div>

                    <button
                        onClick={handleCreate}
                        disabled={isCreating}
                        className="group w-full relative overflow-hidden rounded-xl bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.06)] border border-[var(--border-subtle)] hover:border-indigo-500/30 p-0.5 transition-all duration-300"
                    >
                        <div className="relative flex items-center justify-center gap-2 py-2.5 px-4 bg-[var(--bg-panel)] rounded-[10px]">
                            <Plus size={16} className="text-indigo-400" />
                            <span className="text-sm font-medium text-[var(--text-secondary)]">New Chat</span>
                        </div>
                    </button>
                </div>

                {/* Thread list */}
                <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
                    <div className="px-2 pb-2 text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">
                        History
                    </div>

                    {threads.length === 0 ? (
                        <div className="text-center text-[var(--text-tertiary)] py-12">
                            <div className="w-12 h-12 rounded-full bg-white/5 mx-auto mb-3 flex items-center justify-center">
                                <Command size={20} className="opacity-40" />
                            </div>
                            <p className="text-xs">No conversations yet</p>
                        </div>
                    ) : (
                        threads.map((thread) => (
                            <div
                                key={thread.id}
                                onClick={() => onSelectThread(thread.id)}
                                className={`
                  group relative flex items-center gap-3 p-3 rounded-lg cursor-pointer
                  transition-all duration-200 border border-transparent
                  ${thread.id === activeThreadId
                                        ? 'bg-white/5 border-white/5 text-white'
                                        : 'text-[var(--text-secondary)] hover:bg-white/[0.02] hover:text-[var(--text-primary)]'}
                `}
                            >
                                <MessageSquare
                                    size={16}
                                    className={`flex-shrink-0 ${thread.id === activeThreadId ? 'text-indigo-400' : 'text-[var(--text-tertiary)]'
                                        }`}
                                />

                                <div className="flex-1 min-w-0">
                                    <h3 className="text-sm font-medium truncate">{thread.title}</h3>
                                </div>

                                <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteThread(thread.id);
                                        }}
                                        className="p-1.5 rounded-md hover:bg-white/10 text-[var(--text-tertiary)] hover:text-red-400"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-700 to-gray-600 border border-white/10 flex items-center justify-center">
                            <span className="text-xs font-semibold text-white">US</span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-white">User Account</p>
                            <p className="text-xs text-[var(--text-tertiary)]">Pro Plan</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
                    onClick={onToggle}
                />
            )}
        </>
    );
}
