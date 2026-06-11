import { useState, useMemo, useEffect } from 'react';
import { FileText, Eye, X, Trash2, CloudUpload } from 'lucide-react';
import { DOCUMENT_CONFIG } from './config';
import ChecklistTable from './ChecklistTable';
import UploadModal from './UploadModal';
import useBodyScrollLock from '../../hooks/useBodyScrollLock';
import { useToast } from '../../components/common/Toast';
import { documentService } from '../../services/documentService';
import { documentsSectionTitle, documentsSectionSubtitle } from '../../constants';
import DocumentTableSkeleton from './DocumentTableSkeleton';
import './DocumentChecklist.css';

export default function ApplicationDocuments({ applicationId, documents, onUpdate, onPreview, loading }) {
    const [openUploadModal, setOpenUploadModal] = useState(null);
    const [openMultiViewModal, setOpenMultiViewModal] = useState(null);
    const { showToast } = useToast();

    // Lock body scroll when multi-view modal is open
    useBodyScrollLock(!!openMultiViewModal);

    // Escape key closes multi-view modal
    useEffect(() => {
        if (!openMultiViewModal) return;
        const handleKey = (e) => {
            if (e.key === 'Escape') setOpenMultiViewModal(null);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [openMultiViewModal]);

    const progress = useMemo(() => {
        const completedCount = DOCUMENT_CONFIG.filter(cfg => {
            const docs = documents.filter(d => d.type === cfg.type);
            if (cfg.multiFile) {
                const validDocs = docs.filter(d => d.status !== 'Rejected');
                return validDocs.length >= (cfg.requiredCount || 1);
            }
            return docs.some(d => d.status !== 'Rejected');
        }).length;
        return {
            count: completedCount,
            total: DOCUMENT_CONFIG.length,
            percent: (completedCount / DOCUMENT_CONFIG.length) * 100
        };
    }, [documents]);

    const handleAction = (action, config, docs) => {
        if (action === 'upload') {
            setOpenUploadModal({ type: config.type, config });
        } else if (action === 'view' || action === 'reupload') {
            // Open list view for both "View" and "Re-upload" 
            // This enables deleting rejected single files or adding to partial uploads.
            setOpenMultiViewModal({ type: config.type, config, docs });
        }
    };

    const handleDelete = async (docId, e) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this document?')) return;

        try {
            await documentService.deleteDocument(docId);
            showToast('Document deleted.', 'success');

            // Update local state to remove item immediately
            setOpenMultiViewModal(prev => {
                if (!prev) return null;
                const newDocs = prev.docs.filter(d => d._id !== docId);
                return { ...prev, docs: newDocs };
            });
            onUpdate(); // Refresh global list
        } catch {
            showToast('Failed to delete document.', 'error');
        }
    };

    const handleAddMore = () => {
        if (!openMultiViewModal) return;
        const { config, docs } = openMultiViewModal;
        const required = config.requiredCount || 1;
        // Count total valid files? Or just pass remaining count logic to UploadModal
        // UploadModal expects requiredCount OR we calculate remaining here.
        // Logic: remaining = Max(1, required - currentDocsLength)
        const remaining = Math.max(1, required - docs.length);

        setOpenUploadModal({
            type: config.type,
            config: { ...config, requiredCount: remaining }
        });
        setOpenMultiViewModal(null);
    };

    return (
        <div className="document-checklist">
            <div className="checklist-header">
                <div>
                    <h3>{documentsSectionTitle}</h3>
                    <p className="checklist-subtitle">{documentsSectionSubtitle}</p>
                </div>
                <div className="progress-indicator">
                    <span className="progress-text">{progress.count} of {progress.total} uploaded</span>
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${progress.percent}%` }}></div>
                    </div>
                </div>
            </div>

            {loading ? <DocumentTableSkeleton /> : <ChecklistTable documents={documents} onAction={handleAction} />}

            {openUploadModal && (
                <UploadModal
                    config={openUploadModal.config}
                    applicationId={applicationId}
                    onClose={() => setOpenUploadModal(null)}
                    onSuccess={() => { setOpenUploadModal(null); onUpdate(); }}
                />
            )}

            {openMultiViewModal && (
                <div className="modal-overlay" onClick={() => setOpenMultiViewModal(null)}>
                    <div className="view-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <h3>{openMultiViewModal.type}</h3>
                                <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>
                                    {openMultiViewModal.docs.length} / {openMultiViewModal.config.requiredCount || 1} uploaded
                                </span>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {(openMultiViewModal.docs.length < (openMultiViewModal.config.requiredCount || 1)) && (
                                    <button className="btn-secondary-action" onClick={handleAddMore} title="Upload more files">
                                        <CloudUpload size={16} /> Add More
                                    </button>
                                )}
                                <button className="btn-icon-close" onClick={() => setOpenMultiViewModal(null)}><X size={20} /></button>
                            </div>
                        </div>
                        <div className="modal-body">
                            {openMultiViewModal.docs.length === 0 ? (
                                <div className="empty-state-small">No documents found.</div>
                            ) : (
                                <div className="file-list-view">
                                    {openMultiViewModal.docs.map((doc, i) => (
                                        <div key={doc._id} className="file-view-item" onClick={() => { setOpenMultiViewModal(null); onPreview(doc); }}>
                                            <div className="file-icon-box"> <FileText size={24} className="text-primary" /> </div>
                                            <div className="file-view-info">
                                                <div className="file-view-name">
                                                    Document {i + 1}
                                                    {doc.status === 'Rejected' && <span className="status-badge-inline rejected">Rejected</span>}
                                                </div>
                                                <div className="file-view-date">{new Date(doc.createdAt).toLocaleDateString()}</div>
                                            </div>
                                            <div className="file-actions-row">
                                                <div className="file-view-action"> <Eye size={16} /> Preview </div>
                                                {doc.status !== 'Verified' && (
                                                    <button
                                                        className="btn-icon-danger"
                                                        onClick={(e) => handleDelete(doc._id, e)}
                                                        title="Delete document"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
