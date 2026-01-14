import { useState, useCallback, useRef } from 'react';
import { messagesApi } from '../services/api';

export function useChat(threadId) {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(null);
    const [error, setError] = useState(null);
    const [streamingContent, setStreamingContent] = useState('');
    const [sources, setSources] = useState([]);

    // Use refs to capture latest values in callbacks
    const streamingContentRef = useRef('');
    const sourcesRef = useRef([]);

    const loadMessages = useCallback(async () => {
        if (!threadId) return;
        try {
            const data = await messagesApi.list(threadId);
            setMessages(data);
        } catch (err) {
            setError(err.message);
        }
    }, [threadId]);

    const sendMessage = useCallback(async (content, enableWebSearch = false) => {
        if (!threadId || !content.trim()) return;

        // Add user message immediately
        const userMessage = {
            id: `temp-${Date.now()}`,
            role: 'user',
            content,
            created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, userMessage]);

        setIsLoading(true);
        setStatus('thinking');
        setStreamingContent('');
        setSources([]);
        streamingContentRef.current = '';
        sourcesRef.current = [];
        setError(null);

        try {
            await messagesApi.sendStream(
                threadId,
                content,
                enableWebSearch,
                // On token
                (token) => {
                    streamingContentRef.current += token;
                    setStreamingContent(prev => prev + token);
                },
                // On sources
                (newSources) => {
                    sourcesRef.current = newSources;
                    setSources(newSources);
                },
                // On status
                (newStatus) => {
                    setStatus(newStatus);
                },
                // On done
                (messageId) => {
                    // Use the ref values to get the final content
                    const finalContent = streamingContentRef.current;
                    const finalSources = sourcesRef.current;

                    setMessages(prev => [
                        ...prev,
                        {
                            id: messageId,
                            role: 'assistant',
                            content: finalContent,
                            sources: finalSources,
                            created_at: new Date().toISOString()
                        }
                    ]);
                    setStreamingContent('');
                    setIsLoading(false);
                    setStatus(null);
                },
                // On error
                (errorMsg) => {
                    setError(errorMsg);
                    setIsLoading(false);
                    setStatus(null);
                }
            );
        } catch (err) {
            setError(err.message);
            setIsLoading(false);
            setStatus(null);
        }
    }, [threadId]);

    const clearChat = useCallback(() => {
        setMessages([]);
        setStreamingContent('');
        setSources([]);
        setError(null);
    }, []);

    return {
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
    };
}
