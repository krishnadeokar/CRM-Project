export default function DocumentTableSkeleton() {
    return (
        <div className="document-checklist">
            <div className="skeleton skeleton-heading" style={{ width: '150px', marginBottom: '16px' }} />
            <div className="checklist-table-wrapper">
                <table className="checklist-table">
                    <thead>
                        <tr>
                            <th style={{ width: '40%' }}><div className="skeleton skeleton-text" style={{ width: '80%' }} /></th>
                            <th style={{ width: '30%' }}><div className="skeleton skeleton-text" style={{ width: '60%' }} /></th>
                            <th style={{ width: '30%' }}><div className="skeleton skeleton-text" style={{ width: '40%' }} /></th>
                        </tr>
                    </thead>
                    <tbody>
                        {[1, 2, 3].map(i => (
                            <tr key={i}>
                                <td>
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <div className="skeleton" style={{ width: 32, height: 32, borderRadius: 4 }} />
                                        <div style={{ flex: 1 }}>
                                            <div className="skeleton skeleton-text" style={{ width: '60%', marginBottom: 4 }} />
                                            <div className="skeleton skeleton-text" style={{ width: '40%' }} />
                                        </div>
                                    </div>
                                </td>
                                <td><div className="skeleton" style={{ width: 80, height: 24, borderRadius: 12 }} /></td>
                                <td><div className="skeleton" style={{ width: 60, height: 24, borderRadius: 4 }} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
