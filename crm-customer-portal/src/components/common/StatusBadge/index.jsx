import { statuses } from '../../../constants';

const STATUS_CLASS_MAP = {
    [statuses.PENDING.toLowerCase()]: 'pending',
    [statuses.UNDER_REVIEW.toLowerCase()]: 'under-review',
    [statuses.APPROVED.toLowerCase()]: 'approved',
    [statuses.VERIFIED.toLowerCase()]: 'verified',
    [statuses.REJECTED.toLowerCase()]: 'rejected',
    'incomplete': 'pending',
    'missing': 'rejected',
};

export default function StatusBadge({ status }) {
    const className = STATUS_CLASS_MAP[(status || '').toLowerCase()] || 'pending';

    return (
        <span className={`status-badge ${className}`}>
            <span className="status-dot" />
            {status || 'Unknown'}
        </span>
    );
}
