import { useState, useEffect } from 'react';
import { FileText, Trash2, Loader2, File, X } from 'lucide-react';
import { documentsApi } from '../services/api';

export function DocumentsList({ onDocumentDeleted }) {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(null);

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            const docs = await documentsApi.list();
            setDocuments(docs);
        } catch (err) {
            console.error('Failed to load documents:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (docId, filename) => {
        if (!confirm(`Remove context "${filename}"?`)) return;
        setDeleting(docId);
        try {
            await documentsApi.delete(docId);
            setDocuments(prev => prev.filter(d => d.id !== docId));
            onDocumentDeleted?.();
        } catch (err) {
            console.error('Failed to delete document:', err);
        } finally {
            setDeleting(null);
        }
    };

    if (loading || documents.length === 0) return null;

    return (
        <div className="w-full mb-6">
            <div className="flex flex-wrap gap-2">
                {documents.map(doc => (
                    <div
                        key={doc.id}
                        className="group flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 rounded-full bg-[var(--bg-panel)] border border-[var(--border-subtle)] hover:border-indigo-500/30 transition-all duration-200"
                    >
                        <FileText size={12} className="text-indigo-400" />
                        <span className="text-xs font-medium text-[var(--text-secondary)] max-w-[150px] truncate">
                            {doc.filename}
                        </span>
                        <span className="text-[10px] text-[var(--text-tertiary)] px-1.5 py-0.5 rounded bg-white/5">
                            {doc.chunk_count} chunks
                        </span>
                        <button
                            onClick={() => handleDelete(doc.id, doc.filename)}
                            disabled={deleting === doc.id}
                            className="p-1 rounded-full hover:bg-red-500/20 hover:text-red-300 text-[var(--text-tertiary)] transition-colors"
                            title="Remove document"
                        >
                            {deleting === doc.id ? (
                                <Loader2 size={12} className="animate-spin" />
                            ) : (
                                <X size={12} />
                            )}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
