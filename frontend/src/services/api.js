const API_BASE = '/api';

export const threadsApi = {
    list: async () => {
        const res = await fetch(`${API_BASE}/threads/`);
        if (!res.ok) throw new Error('Failed to fetch threads');
        return res.json();
    },
    create: async (title = 'New Conversation') => {
        const res = await fetch(`${API_BASE}/threads/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });
        if (!res.ok) throw new Error('Failed to create thread');
        return res.json();
    },
    update: async (threadId, title) => {
        const res = await fetch(`${API_BASE}/threads/${threadId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });
        if (!res.ok) throw new Error('Failed to update thread');
        return res.json();
    },
    delete: async (threadId) => {
        const res = await fetch(`${API_BASE}/threads/${threadId}`, {
            method: 'DELETE'
        });
        if (!res.ok) throw new Error('Failed to delete thread');
        return res.json();
    }
};

export const messagesApi = {
    list: async (threadId) => {
        const res = await fetch(`${API_BASE}/threads/${threadId}/messages/`);
        if (!res.ok) throw new Error('Failed to fetch messages');
        return res.json();
    },

    sendStream: async (threadId, message, enableWebSearch, onToken, onSources, onStatus, onDone, onError) => {
        const res = await fetch(`${API_BASE}/threads/${threadId}/messages/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, enable_web_search: enableWebSearch })
        });

        if (!res.ok) {
            throw new Error('Failed to send message');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6));
                        switch (data.type) {
                            case 'token': onToken?.(data.content); break;
                            case 'sources': onSources?.(data.sources); break;
                            case 'status': onStatus?.(data.status); break;
                            case 'done': onDone?.(data.message_id); break;
                            case 'error': onError?.(data.content); break;
                        }
                    } catch (e) {
                        console.error('Error parsing SSE:', e);
                    }
                }
            }
        }
    }
};

export const documentsApi = {
    list: async () => {
        const res = await fetch(`${API_BASE}/documents/`);
        if (!res.ok) throw new Error('Failed to fetch documents');
        return res.json();
    },

    upload: async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch(`${API_BASE}/documents/upload`, {
            method: 'POST',
            body: formData
        });

        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.detail || 'Failed to upload document');
        }

        return res.json();
    },

    delete: async (documentId) => {
        const res = await fetch(`${API_BASE}/documents/${documentId}`, {
            method: 'DELETE'
        });

        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.detail || 'Failed to delete document');
        }

        return res.json();
    }
};

export const healthApi = {
    check: async () => {
        const res = await fetch(`${API_BASE}/health`);
        if (!res.ok) throw new Error('API not available');
        return res.json();
    }
};
