export default function DashboardSkeleton() {
    return (
        <div>
            <div className="dashboard-header">
                <div className="skeleton skeleton-heading" />
                <div className="skeleton skeleton-text" style={{ width: '60%' }} />
            </div>
            <div className="stats-row">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="stat-card">
                        <div className="skeleton skeleton-text" style={{ width: '50%', marginBottom: 8 }} />
                        <div className="skeleton skeleton-heading" style={{ width: '30%' }} />
                    </div>
                ))}
            </div>
            <div className="skeleton skeleton-text" style={{ width: '30%', marginBottom: 16 }} />
            <div className="applications-grid">
                {[1, 2, 3].map(i => (
                    <div key={i} className="skeleton skeleton-card" />
                ))}
            </div>
        </div>
    );
}
