export default function ApplicationSkeleton() {
    return (
        <div className="app-details-page">
            <div className="skeleton skeleton-text" style={{ width: '160px', marginBottom: 24 }} />
            <div className="detail-card">
                <div className="detail-header">
                    <div>
                        <div className="skeleton skeleton-heading" style={{ width: '200px' }} />
                        <div className="skeleton skeleton-text" style={{ width: '300px', marginTop: 8 }} />
                    </div>
                    <div className="skeleton" style={{ width: 80, height: 26, borderRadius: 'var(--r-full)' }} />
                </div>
                <div className="detail-info-grid">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="detail-info-item">
                            <div className="skeleton skeleton-text" style={{ width: '60%', marginBottom: 6 }} />
                            <div className="skeleton skeleton-text" style={{ width: '40%' }} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
