import { useState, useRef } from 'react';
import { Send, Globe, Loader2 } from 'lucide-react';

export function MessageInput({
    onSend,
    isLoading,
    disabled,
    enableWebSearch,
    onToggleWebSearch
}) {
    const [message, setMessage] = useState('');
    const textareaRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!message.trim() || isLoading || disabled) return;

        onSend(message.trim(), enableWebSearch);
        setMessage('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleInput = (e) => {
        setMessage(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
    };

    return (
        <div className="w-full px-4 py-4 md:px-6 relative z-10">

            <div className="max-w-4xl mx-auto">
                <form onSubmit={handleSubmit} className="relative group">
                    {/* Input Container */}
                    <div
                        className={`
                            relative flex items-end gap-2 p-2 rounded-2xl transition-all duration-300
                            glass-search shadow-2xl shadow-black/50
                            ${isLoading ? 'opacity-80' : ''}
                        `}
                    >
                        {/* Textarea */}
                        <textarea
                            ref={textareaRef}
                            value={message}
                            onChange={handleInput}
                            onKeyDown={handleKeyDown}
                            placeholder={
                                disabled
                                    ? 'Select a chat to begin...'
                                    : 'Ask Fyora anything...'
                            }
                            disabled={isLoading || disabled}
                            rows={1}
                            className="flex-1 bg-transparent border-none resize-none focus:ring-0 focus:outline-none 
                                text-[var(--text-primary)] placeholder-[var(--text-tertiary)] p-3 min-h-[48px] max-h-[150px] leading-relaxed"
                        />

                        {/* Actions Toolbar */}
                        <div className="flex items-center gap-1.5 pb-1.5 pr-1.5">
                            {/* Web Search Toggle */}
                            <button
                                type="button"
                                onClick={onToggleWebSearch}
                                disabled={disabled}
                                className={`
                                    group/btn relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200
                                    ${enableWebSearch
                                        ? 'bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/50'
                                        : 'text-[var(--text-tertiary)] hover:bg-white/5 hover:text-[var(--text-secondary)]'
                                    }
                                `}
                                title="Search the web"
                            >
                                <Globe size={18} />
                                {enableWebSearch && (
                                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                                )}
                            </button>

                            <div className="w-[1px] h-6 bg-white/10 mx-1" />

                            {/* Send Button */}
                            <button
                                type="submit"
                                disabled={!message.trim() || isLoading || disabled}
                                className={`
                                    flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300
                                    ${message.trim() && !isLoading
                                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 scale-100'
                                        : 'bg-white/5 text-[var(--text-tertiary)] cursor-not-allowed scale-95'
                                    }
                                `}
                            >
                                {isLoading ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <Send size={18} className={message.trim() ? 'ml-0.5' : ''} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Footer helper text */}
                    <div className="mt-2 text-center">

                        <p className="text-[10px] text-[var(--text-tertiary)] font-medium tracking-wide opacity-50">
                            Fyora AI can make mistakes. Review generated responses.
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
