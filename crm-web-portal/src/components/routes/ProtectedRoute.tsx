import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../hooks/useAuth";

/**
 * Protects routes that require authentication.
 * If the user is not logged in, redirects to /signin.
 */
export default function ProtectedRoute() {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) return <Navigate to="/signin" replace />;

    return <Outlet />;
}
