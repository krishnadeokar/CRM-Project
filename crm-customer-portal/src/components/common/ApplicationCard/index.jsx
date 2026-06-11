import { Link } from 'react-router-dom';
import { Calendar, IndianRupee, User as UserIcon } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { formatDate, formatAmount } from '../../../utils/format';
import { entityLabel } from '../../../constants';

const DETAIL_FALLBACK_NAME = entityLabel;

export default function ApplicationCard({ application, variant = 'list' }) {
    const productName = application?.leadProductId?.productId?.name || DETAIL_FALLBACK_NAME;
    const productDesc = application?.leadProductId?.productId?.description || '';

    if (variant === 'detail') {
        const leadName = application?.leadId?.name || '—';
        const leadEmail = application?.leadId?.email || '—';

        return (
            <div className="detail-card">
                <div className="detail-header">
                    <div>
                        <h2>{productName}</h2>
                        {productDesc && (
                            <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--sp-1)', fontSize: 'var(--fs-sm)' }}>
                                {productDesc}
                            </p>
                        )}
                    </div>
                    <StatusBadge status={application?.status} />
                </div>

                <div className="detail-info-grid">
                    <div className="detail-info-item">
                        <span className="detail-info-label">
                            <IndianRupee size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                            Amount
                        </span>
                        <span className="detail-info-value amount">{formatAmount(application?.amount)}</span>
                    </div>
                    <div className="detail-info-item">
                        <span className="detail-info-label">
                            <UserIcon size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                            Applicant
                        </span>
                        <span className="detail-info-value">{leadName}</span>
                        <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-tertiary)' }}>{leadEmail}</span>
                    </div>
                    <div className="detail-info-item">
                        <span className="detail-info-label">
                            <Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                            Applied On
                        </span>
                        <span className="detail-info-value">{formatDate(application?.createdAt, 'long')}</span>
                    </div>
                    <div className="detail-info-item">
                        <span className="detail-info-label">Application ID</span>
                        <span className="detail-info-value" style={{ fontSize: 'var(--fs-xs)', fontFamily: 'monospace' }}>
                            {application?._id}
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Link to={`/applications/${application._id}`} className="application-card">
            <div className="card-top">
                <h3 className="card-product-name">{productName}</h3>
                <StatusBadge status={application.status} />
            </div>

            {productDesc && (
                <div className="card-details">
                    <div className="card-info-row">
                        <span>{productDesc}</span>
                    </div>
                </div>
            )}

            <div className="card-footer">
                <span className="card-amount">
                    <IndianRupee size={14} style={{ display: 'inline', verticalAlign: 'middle' }} />
                    {formatAmount(application.amount)}
                </span>
                <span className="card-date">
                    <Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                    {formatDate(application.createdAt)}
                </span>
            </div>
        </Link>
    );
}
