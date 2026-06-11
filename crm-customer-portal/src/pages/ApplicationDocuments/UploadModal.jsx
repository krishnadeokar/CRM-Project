import { useState, useEffect, useRef } from 'react';
import { X, AlertCircle, CloudUpload, FileText } from 'lucide-react';
import { documentService } from '../../services/documentService';
import { useToast } from '../../components/common/Toast';
import useBodyScrollLock from '../../hooks/useBodyScrollLock';
import {
    maxFileSizeBytes, maxFileSizeMb,
    acceptedFileTypes, acceptedFileLabel
} from '../../constants';

const ALLOWED_EXTENSIONS = acceptedFileTypes.split(',').map(e => e.trim().toLowerCase());

function isValidFileType(file) {
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    return ALLOWED_EXTENSIONS.includes(ext);
}

export default function UploadModal({ config, applicationId, onClose, onSuccess }) {
    const isMulti = config.multiFile;
    const requiredCount = config.requiredCount || 1;
    const { showToast } = useToast();

    const [files, setFiles] = useState(Array(requiredCount).fill(null));
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);
    const [dragOver, setDragOver] = useState(-1); // index of slot being dragged over

    // Lock body scroll while modal is open
    useBodyScrollLock(true);

    // Escape key closes modal (only if not uploading)
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape' && !uploading) onClose();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [uploading, onClose]);

    const validateFile = (file) => {
        if (!file) return null;
        if (file.size > maxFileSizeBytes) {
            return `"${file.name}" exceeds the ${maxFileSizeMb}MB limit.`;
        }
        if (!isValidFileType(file)) {
            return `"${file.name}" is not a supported file type.Allowed: ${acceptedFileLabel}.`;
        }
        return null;
    };

    const handleFileChange = (e, index) => {
        const file = e.target.files[0];
        if (!file) return;
        const err = validateFile(file);
        if (err) { setError(err); return; }
        const newFiles = [...files];
        newFiles[index] = file;
        setFiles(newFiles);
        setError('');
    };

    // ── Drag-and-drop handlers ──
    const handleDragOver = (e, index) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(index);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(-1);
    };

    const handleDrop = (e, index) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(-1);
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        const err = validateFile(file);
        if (err) { setError(err); return; }
        const newFiles = [...files];
        newFiles[index] = file;
        setFiles(newFiles);
        setError('');
    };

    const removeFile = (index) => {
        const newFiles = [...files];
        newFiles[index] = null;
        setFiles(newFiles);
    };

    const handleSubmit = async () => {
        const filesToUpload = files.filter(f => f !== null);
        if (filesToUpload.length !== requiredCount) {
            setError(`Please select all ${requiredCount} required file(s).`);
            return;
        }
        setUploading(true);
        setError('');
        setProgress(0);
        try {
            let uploadedCount = 0;
            const total = filesToUpload.length;
            for (const file of filesToUpload) {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('type', config.type);
                formData.append('applicationId', applicationId);
                await documentService.uploadDocument(formData);
                uploadedCount++;
                setProgress((uploadedCount / total) * 100);
            }
            showToast(
                `${config.label} uploaded successfully!`,
                'success'
            );
            setTimeout(onSuccess, 400);
        } catch {
            setError('Upload failed. Please try again.');
            setUploading(false);
            setProgress(0);
        }
    };

    const getSlotLabel = (index) => {
        if (config.type === 'Income Proof' || config.type === 'Bank Statement') return `Month ${index + 1}`;
        return `Document ${index + 1}`;
    };

    // Prevent closing while uploading
    const handleOverlayClick = () => {
        if (!uploading) onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="upload-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Upload {config.label}</h3>
                    <button className="btn-icon-close" onClick={handleOverlayClick} disabled={uploading}>
                        <X size={20} />
                    </button>
                </div>
                <div className="modal-body">
                    <div className="upload-instruction">
                        {isMulti ? `Please upload ${requiredCount} separate files.` : 'Select a document to upload.'}
                    </div>
                    <div className={isMulti ? 'multi-upload-grid' : ''}>
                        {files.map((file, index) => (
                            <div key={index} className="upload-slot">
                                {isMulti && <div className="slot-label">{getSlotLabel(index)}</div>}
                                <div
                                    className={`drop-zone ${file ? 'has-file' : ''} ${dragOver === index ? 'drag-active' : ''}`}
                                    onDragOver={(e) => handleDragOver(e, index)}
                                    onDragLeave={handleDragLeave}
                                    onDrop={(e) => handleDrop(e, index)}
                                >
                                    {!file ? (
                                        <>
                                            <input
                                                type="file"
                                                accept={acceptedFileTypes}
                                                onChange={(e) => handleFileChange(e, index)}
                                                disabled={uploading}
                                            />
                                            <div className="drop-content">
                                                <CloudUpload size={24} className="text-secondary" />
                                                <p>Drag & drop or click to upload</p>
                                                <span className="text-xs text-tertiary">
                                                    {acceptedFileLabel} (Max {maxFileSizeMb}MB)
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="file-preview-compact">
                                            <FileText size={24} className="file-icon" />
                                            <span className="file-name" title={file.name}>{file.name}</span>
                                            {!uploading && (
                                                <button className="btn-change" onClick={() => removeFile(index)}>
                                                    Change / Remove
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    {error && <div className="error-message"><AlertCircle size={14} /> {error}</div>}
                    {uploading && (
                        <div className="progress-bar-modal">
                            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                        </div>
                    )}
                </div>
                <div className="modal-footer">
                    <button className="btn-secondary" onClick={handleOverlayClick} disabled={uploading}>Cancel</button>
                    <button className="btn-primary" onClick={handleSubmit} disabled={!files.every(f => f !== null) || uploading}>
                        {uploading ? 'Uploading...' : 'Upload Files'}
                    </button>
                </div>
            </div>
        </div>
    );
}
