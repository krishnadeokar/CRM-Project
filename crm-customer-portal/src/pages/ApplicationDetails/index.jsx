import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import { documentService } from '../../services/documentService';
import ApplicationDocuments from '../ApplicationDocuments';
import FilePreview from './FilePreview';
import ApplicationCard from '../../components/common/ApplicationCard';
import { entityLabel } from '../../constants';
import ApplicationSkeleton from './ApplicationSkeleton';
import ErrorState from '../../components/common/ErrorState';
import { ArrowLeft } from 'lucide-react';

const DETAIL_ERROR_MESSAGE = `Failed to load ${entityLabel.toLowerCase()} details.`;
const DETAIL_BACK_LABEL = 'Back to Dashboard';

export default function ApplicationDetailsPage() {
    const { id } = useParams();
    const [application, setApplication] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [previewDoc, setPreviewDoc] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const appData = await applicationService.getApplicationById(id);
            setApplication(appData);
            setDocuments(appData.documents || []);
        } catch (err) {
            setError(err.response?.data?.message || DETAIL_ERROR_MESSAGE);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => { fetchData(); }, [fetchData]);

    if (loading) return <ApplicationSkeleton />;

    if (error) {
        return (
            <div className="app-details-page">
                <Link to="/dashboard" className="back-link">
                    <ArrowLeft size={16} /> {DETAIL_BACK_LABEL}
                </Link>
                <ErrorState
                    description={error}
                    onRetry={fetchData}
                />
            </div>
        );
    }

    return (
        <div className="app-details-page">
            <Link to="/dashboard" className="back-link">
                <ArrowLeft size={16} /> {DETAIL_BACK_LABEL}
            </Link>

            {/* Application Info */}
            <ApplicationCard application={application} variant="detail" />

            {/* Documents Section */}
            <ApplicationDocuments
                applicationId={id}
                documents={documents}
                onUpdate={fetchData} // Re-fetch all data to get latest documents + application status
                onPreview={(doc) => setPreviewDoc(doc)}
                loading={false}
            />

            {/* Preview Modal */}
            {previewDoc && (
                <FilePreview
                    document={previewDoc}
                    onClose={() => setPreviewDoc(null)}
                />
            )}
        </div>
    );
}
