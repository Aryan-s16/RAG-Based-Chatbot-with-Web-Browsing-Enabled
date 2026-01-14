import { useState, useRef } from 'react';
import { Upload, FileText, Check, AlertCircle, CloudUpload } from 'lucide-react';
import { documentsApi } from '../services/api';

export function DocumentUpload({ onUploadSuccess, className = "" }) {
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState(null);
    const [statusMessage, setStatusMessage] = useState('');
    const fileInputRef = useRef(null);

    const allowedTypes = ['.pdf', '.txt', '.docx', '.md'];

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && !uploading) await uploadFile(file);
    };

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (file && !uploading) await uploadFile(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const uploadFile = async (file) => {
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        if (!allowedTypes.includes(ext)) {
            setUploadStatus('error');
            setStatusMessage(`Invalid type. Allowed: ${allowedTypes.join(', ')}`);
            setTimeout(() => setUploadStatus(null), 3000);
            return;
        }

        setUploading(true);
        setUploadStatus(null);

        try {
            const result = await documentsApi.upload(file);
            setUploadStatus('success');
            setStatusMessage(`Uploaded "${file.name}"`);
            onUploadSuccess?.(result);
            setTimeout(() => setUploadStatus(null), 3000);
        } catch (err) {
            setUploadStatus('error');
            setStatusMessage(err.message || 'Upload failed');
            setTimeout(() => setUploadStatus(null), 3000);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className={`w-full ${className}`}>
            <input
                ref={fileInputRef}
                type="file"
                accept={allowedTypes.join(',')}
                onChange={handleFileSelect}
                className="hidden"
            />

            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !uploading && fileInputRef.current?.click()}
                className={`
          relative group cursor-pointer overflow-hidden rounded-2xl transition-all duration-300
          border ${isDragging
                        ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_30px_rgba(99,102,241,0.2)]'
                        : 'border-dashed border-[var(--border-highlight)] hover:border-indigo-500/50 hover:bg-[var(--bg-card)]'}
        `}
            >
                <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center">
                    <div className={`
                w-16 h-16 mb-4 rounded-2xl flex items-center justify-center transition-all duration-300
                ${isDragging || uploading
                            ? 'bg-indigo-500/20 text-indigo-400 scale-110'
                            : 'bg-[var(--bg-panel)] text-[var(--text-tertiary)] group-hover:text-indigo-400 group-hover:bg-indigo-500/10 group-hover:scale-105 shadow-inner'}
            `}>
                        {uploading ? (
                            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <CloudUpload size={32} />
                        )}
                    </div>

                    <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                        {uploading ? 'Processing Document...' : 'Upload Knowledge'}
                    </h3>

                    <p className="text-sm text-[var(--text-secondary)] max-w-xs mx-auto mb-4">
                        Drag & drop PDF, DOCX, TXT files here to augment Fyora's memory
                    </p>

                    <div className="flex flex-wrap justify-center gap-2">
                        {['PDF', 'DOCX', 'TXT', 'MD'].map(type => (
                            <span key={type} className="px-2 py-1 rounded text-[10px] font-medium bg-[var(--bg-panel)] border border-[var(--border-subtle)] text-[var(--text-tertiary)]">
                                {type}
                            </span>
                        ))}
                    </div>
                </div>

                <div className={`
            absolute inset-x-0 bottom-0 p-3 backdrop-blur-md transition-transform duration-300 flex items-center justify-center gap-2 text-sm font-medium
            ${uploadStatus === 'success' ? 'bg-emerald-500/20 text-emerald-300 translate-y-0' :
                        uploadStatus === 'error' ? 'bg-red-500/20 text-red-300 translate-y-0' :
                            'translate-y-full'}
        `}>
                    {uploadStatus === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>{statusMessage}</span>
                </div>
            </div>
        </div>
    );
}
