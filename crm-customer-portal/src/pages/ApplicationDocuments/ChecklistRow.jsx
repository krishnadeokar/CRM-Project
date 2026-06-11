import {
    CheckCircle, AlertCircle, Clock, Upload,
    Eye, RefreshCw, XCircle
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

export default function ChecklistRow({ req, docs, onAction }) {
    // Determine overall status
    let status = 'Missing';
    let statusMessage = '';

    if (docs.length > 0) {
        const anyRejected = docs.some(d => d.status === 'Rejected');
        const allVerified = docs.every(d => d.status === 'Verified');

        if (anyRejected) {
            status = 'Rejected';
            statusMessage = 'Action Required';
        } else if (allVerified) {
            status = 'Verified';
        } else {
            status = 'Pending';
            statusMessage = 'Pending review';
        }

        // Additional check for multi-file completeness
        if (req.multiFile && docs.length < req.requiredCount && status !== 'Rejected') {
            status = 'Missing'; // Treat as missing/incomplete if not enough files
            statusMessage = `${docs.length}/${req.requiredCount} uploaded`;
        }
    }

    // Status Icon
    const getStatusIcon = () => {
        if (status === 'Missing') return <AlertCircle size={20} className="text-warning" />;
        if (status === 'Verified') return <CheckCircle size={20} className="text-success" />;
        if (status === 'Rejected') return <XCircle size={20} className="text-danger" />;
        return <Clock size={20} className="text-info" />;
    };

    // Action Button
    const getActionButton = () => {
        if (status === 'Missing') {
            // Partial upload case: Show View button to manage existing files
            if (docs.length > 0) {
                return (
                    <button className="btn-action btn-secondary-action" onClick={() => onAction('view')}>
                        <Eye size={14} />
                        View
                    </button>
                );
            }
            // Truly missing (0 files): Show Upload button
            return (
                <button className="btn-action btn-primary-action" onClick={() => onAction('upload')}>
                    <Upload size={14} />
                    Upload
                </button>
            );
        }
        if (status === 'Rejected') {
            return (
                <button className="btn-action btn-danger-action" onClick={() => onAction('reupload')}>
                    <RefreshCw size={14} />
                    Re-upload
                </button>
            );
        }
        return (
            <button className="btn-action btn-secondary-action" onClick={() => onAction('view')}>
                <Eye size={14} />
                View
            </button>
        );
    };

    return (
        <tr className="checklist-row">
            <td className="col-name">
                <div className="doc-info">
                    <div className="doc-icon-wrapper">
                        {getStatusIcon()}
                    </div>
                    <div>
                        <div className="doc-label">{req.label}</div>
                        <div className="doc-desc">{req.description}</div>
                        <div className="doc-meta">
                            {req.multiFile ? `Required: ${req.requiredCount} Files • ` : ''}
                            Supported: {req.formats}
                        </div>
                    </div>
                </div>
            </td>
            <td className="col-status">
                <StatusBadge status={status === 'Missing' && docs.length > 0 ? 'Incomplete' : status} />
                {statusMessage && <div className="status-helper">{statusMessage}</div>}
            </td>
            <td className="col-actions">
                {getActionButton()}
            </td>
        </tr>
    );
}
