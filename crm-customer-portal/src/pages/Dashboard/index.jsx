import { useState, useEffect, useCallback } from 'react';
import { applicationService } from '../../services/applicationService';
import ApplicationCard from '../../components/common/ApplicationCard';
import ErrorState from '../../components/common/ErrorState';
import { FolderOpen } from 'lucide-react';
import {
    statuses,
    entityLabelPlural,
} from '../../constants';
import DashboardSkeleton from './DashboardSkeleton';

const DASHBOARD_TITLE = `My ${entityLabelPlural}`;
const DASHBOARD_SUBTITLE = `Track and manage your ${entityLabelPlural.toLowerCase()} in one place.`;
const DASHBOARD_EMPTY_TITLE = `No ${entityLabelPlural.toLowerCase()} yet`;
const DASHBOARD_EMPTY_TEXT = `Your ${entityLabelPlural.toLowerCase()} will appear here once they are created by your agent.`;
const DASHBOARD_SECTION_TITLE = `All ${entityLabelPlural}`;

export default function DashboardPage() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await applicationService.getApplications();
            setApplications(data);
        } catch (err) {
            setError(err.response?.data?.message || `Failed to load ${DASHBOARD_TITLE.toLowerCase()}.`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    // Compute stats
    const total = applications.length;
    const pending = applications.filter(a => a.status?.toLowerCase() === statuses.PENDING.toLowerCase()).length;
    const underReview = applications.filter(a => a.status?.toLowerCase() === statuses.UNDER_REVIEW.toLowerCase()).length;
    const approved = applications.filter(a => a.status?.toLowerCase() === statuses.APPROVED.toLowerCase()).length;

    if (loading) return <DashboardSkeleton />;

    return (
        <div>
            {/* Header */}
            <div className="dashboard-header">
                <h1>{DASHBOARD_TITLE}</h1>
                <p>{DASHBOARD_SUBTITLE}</p>
            </div>

            {/* Stats */}
            {total > 0 && (
                <div className="stats-row">
                    <div className="stat-card">
                        <div className="stat-label">Total</div>
                        <div className="stat-value">{total}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">{statuses.PENDING}</div>
                        <div className="stat-value">{pending}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">{statuses.UNDER_REVIEW}</div>
                        <div className="stat-value">{underReview}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">{statuses.APPROVED}</div>
                        <div className="stat-value brand">{approved}</div>
                    </div>
                </div>
            )}

            {/* Error state — with retry, no empty-state shown */}
            {error ? (
                <ErrorState
                    description={error}
                    onRetry={load}
                />
            ) : total === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        <FolderOpen size={28} />
                    </div>
                    <h3>{DASHBOARD_EMPTY_TITLE}</h3>
                    <p>{DASHBOARD_EMPTY_TEXT}</p>
                </div>
            ) : (
                <>
                    <h2 className="section-title">{DASHBOARD_SECTION_TITLE}</h2>
                    <div className="applications-grid">
                        {applications.map((app) => (
                            <ApplicationCard key={app._id} application={app} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
