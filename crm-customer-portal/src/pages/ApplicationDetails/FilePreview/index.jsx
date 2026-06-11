import { useEffect } from 'react';
import { X, FileText, Download } from 'lucide-react';
import { getFileUrl } from '../../../constants';
import useBodyScrollLock from '../../../hooks/useBodyScrollLock';
import './FilePreview.css';

export default function FilePreview({ document, onClose }) {
    const { url: rawUrl, type } = document;
    const url = getFileUrl(rawUrl);

    const fileName = rawUrl ? rawUrl.split('/').pop() : 'Document';
    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(rawUrl);
    const isPDF = /\.pdf$/i.test(rawUrl);

    // Lock body scroll
    useBodyScrollLock(true);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    const handleOverlayClick = () => {
        onClose();
    };

    const handleContentClick = (e) => {
        e.stopPropagation();
    };

    return (
        <div className="modal-overlay file-preview-modal-overlay" onClick={handleOverlayClick}>
            <div className="file-preview-modal" onClick={handleContentClick}>
                <div className="preview-header">
                    <div className="preview-title">
                        <FileText size={20} />
                        <span>{type} - {fileName}</span>
                    </div>
                    <div className="preview-actions">
                        {url && (
                            <a
                                href={url}
                                download={fileName}
                                className="action-btn"
                                title="Download"
                            >
                                <Download size={18} />
                            </a>
                        )}
                        <button className="action-btn close" onClick={onClose} title="Close">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="preview-content">
                    {isImage ? (
                        <img src={url} alt={type} className="preview-image" />
                    ) : isPDF ? (
                        <iframe
                            src={`${url}#view=FitH`}
                            title={type}
                            className="preview-iframe"
                        />
                    ) : (
                        <div className="preview-placeholder">
                            <FileText size={48} />
                            <p>Preview not available for this file type.</p>
                            <a href={url} download={fileName} className="btn-primary">
                                Download to View
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
