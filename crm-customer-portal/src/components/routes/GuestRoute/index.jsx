import { Navigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';

/**
 * Wraps auth pages (login, forgot-password).
 * Redirects to /dashboard if already logged in.
 */
export default function GuestRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner" />
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}
