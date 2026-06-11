import ChecklistRow from './ChecklistRow';
import { DOCUMENT_CONFIG } from './config';

export default function ChecklistTable({ documents, onAction }) {
    // Helper to get ALL documents of a type
    const getDocuments = (type) => documents.filter(d => d.type === type);

    const handleRowAction = (action, config) => {
        onAction(action, config, getDocuments(config.type));
    };

    return (
        <div className="checklist-table-container">
            <table className="checklist-table">
                <thead>
                    <tr>
                        <th style={{ width: '50%' }}>Document Name</th>
                        <th style={{ width: '25%', textAlign: 'center' }}>Status</th>
                        <th style={{ width: '25%', textAlign: 'center' }}>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {DOCUMENT_CONFIG.map((req) => (
                        <ChecklistRow
                            key={`${req.type}-${req.description}`}
                            req={req}
                            docs={getDocuments(req.type)}
                            onAction={(action) => handleRowAction(action, req)}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
