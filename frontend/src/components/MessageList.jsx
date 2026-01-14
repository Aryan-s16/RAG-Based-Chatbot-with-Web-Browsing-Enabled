import ReactMarkdown from 'react-markdown';
import { User, Sparkles, FileText, Globe, ExternalLink, Copy, Check, CopyIcon } from 'lucide-react';
import { useState } from 'react';

function SourceCard({ source }) {
    const isWeb = source.type === 'web';

    return (
        <a
            href={source.url || '#'}
            target={isWeb ? '_blank' : undefined}
            rel="noopener noreferrer"
            className={`
        group flex items-center gap-3 p-2.5 rounded-lg border transition-all duration-300
        ${isWeb
                    ? 'bg-blue-500/5 border-blue-500/10 hover:border-blue-500/30 hover:bg-blue-500/10'
                    : 'bg-indigo-500/5 border-indigo-500/10 hover:border-indigo-500/30 hover:bg-indigo-500/10'}
      `}
        >
            <div className={`
        p-1.5 rounded-md flex-shrink-0
        ${isWeb ? 'bg-blue-500/10 text-blue-400' : 'bg-indigo-500/10 text-indigo-400'}
      `}>
                {isWeb ? <Globe size={14} /> : <FileText size={14} />}
            </div>

            <div className="flex-1 min-w-0">
                <h4 className="text-xs font-medium text-[var(--text-primary)] truncate group-hover:text-white transition-colors">
                    {source.title}
                </h4>
                <p className="text-[10px] text-[var(--text-tertiary)] truncate mt-0.5">
                    {isWeb ? 'Web Source' : 'Document Context'}
                </p>
            </div>

            {isWeb && <ExternalLink size={12} className="text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100 transition-opacity" />}
        </a>
    );
}

function CopyButton({ text }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className="p-1.5 rounded-md text-[var(--text-tertiary)] hover:text-white hover:bg-white/10 transition-colors"
            title="Copy to clipboard"
        >
            {copied ? <Check size={14} className="text-emerald-400" /> : <CopyIcon size={14} />}
        </button>
    );
}

export function MessageList({ messages, streamingContent, sources, status, isLoading }) {
    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'thinking': return 'Thinking...';
            case 'retrieving documents': return 'Reading documents...';
            case 'searching web': return 'Browsing the web...';
            case 'generating': return 'Writing response...';
            default: return status;
        }
    };

    return (
        <div className="w-full flex justify-center">
            <div className="w-full max-w-4xl space-y-8 p-4 md:p-6 lg:p-8">

                {messages.map((message, index) => (
                    <div
                        key={message.id}
                        className={`flex gap-4 md:gap-6 animate-slide-up ${message.role === 'user' ? 'flex-row-reverse' : ''
                            }`}
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        {/* Avatar */}
                        <div className={`
            w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg
            ${message.role === 'user'
                                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border border-white/10'
                                : 'bg-gray-800/50 border border-white/5 backdrop-blur-sm'}
          `}>
                            {message.role === 'user' ? (
                                <User size={20} className="text-white" />
                            ) : (
                                <Sparkles size={20} className="text-indigo-400" />
                            )}
                        </div>

                        {/* Message Bubble Container */}
                        <div className={`flex flex-col max-w-[85%] md:max-w-[75%] ${message.role === 'user' ? 'items-end' : 'items-start'}`}>

                            {/* Header / Name */}
                            <div className={`flex items-center gap-2 mb-2 text-xs text-[var(--text-tertiary)] ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                <span className="font-medium">{message.role === 'assistant' ? 'Fyora AI' : 'You'}</span>
                                <span>•</span>
                                <span>{formatTime(message.created_at)}</span>
                            </div>

                            {/* Bubble */}
                            <div className={`
                relative px-5 py-4 rounded-2xl shadow-sm text-sm leading-relaxed
                ${message.role === 'user'
                                    ? 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-tr-sm border border-indigo-400/20'
                                    : 'glass text-[var(--text-primary)] rounded-tl-sm'}
              `}>

                                {/* Sources for assistant messages */}
                                {message.role === 'assistant' && message.sources && message.sources.length > 0 && (
                                    <div className="mb-4 flex flex-col gap-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="h-[1px] flex-1 bg-white/5"></div>
                                            <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-tertiary)]">Sources</span>
                                            <div className="h-[1px] flex-1 bg-white/5"></div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {message.sources.map((source, idx) => (
                                                <SourceCard key={idx} source={source} />
                                            ))}
                                        </div>
                                        <div className="w-full h-[1px] bg-white/5 mt-2"></div>
                                    </div>
                                )}

                                <div className="markdown-body">
                                    <ReactMarkdown>{message.content}</ReactMarkdown>
                                </div>
                            </div>

                            {message.role === 'assistant' && (
                                <div className="mt-2 text-[var(--text-tertiary)]">
                                    <CopyButton text={message.content} />
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {/* Streaming response */}
                {isLoading && (
                    <div className="flex gap-4 md:gap-6 animate-slide-up">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-800/50 border border-white/5 shadow-lg">
                            <Sparkles size={20} className="text-indigo-400 animate-pulse" />
                        </div>

                        <div className="flex flex-col w-full max-w-[85%] md:max-w-[75%]">
                            <div className="flex items-center gap-2 mb-2 text-xs text-[var(--text-tertiary)]">
                                <span className="font-medium">Fyora AI</span>
                            </div>

                            <div className="glass px-5 py-4 rounded-2xl rounded-tl-sm w-full">
                                {/* Status indicator */}
                                {status && (
                                    <div className="flex items-center gap-3 mb-4 text-xs font-medium text-indigo-400 bg-indigo-500/10 w-fit px-3 py-1.5 rounded-full border border-indigo-500/20">
                                        <div className="flex gap-1">
                                            <span className="typing-dot w-1 h-1 bg-indigo-400 rounded-full"></span>
                                            <span className="typing-dot w-1 h-1 bg-indigo-400 rounded-full"></span>
                                            <span className="typing-dot w-1 h-1 bg-indigo-400 rounded-full"></span>
                                        </div>
                                        <span className="animate-pulse">{getStatusText(status)}</span>
                                    </div>
                                )}

                                {/* Sources preview */}
                                {sources && sources.length > 0 && (
                                    <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-2 animate-fade-in">
                                        {sources.map((source, idx) => (
                                            <SourceCard key={idx} source={source} />
                                        ))}
                                    </div>
                                )}

                                {/* Streaming content */}
                                {streamingContent ? (
                                    <div className="markdown-body text-sm leading-relaxed">
                                        <ReactMarkdown>{streamingContent}</ReactMarkdown>
                                        <span className="inline-block w-1.5 h-4 bg-indigo-400 ml-1 animate-pulse align-middle"></span>
                                    </div>
                                ) : (
                                    !sources.length && <div className="h-4 w-4 bg-indigo-400/20 rounded animate-pulse"></div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
