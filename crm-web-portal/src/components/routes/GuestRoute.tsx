import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../hooks/useAuth";

/**
 * Guards auth pages (signin, forgot-password, etc.)
 * If the user is already logged in, redirects to dashboard.
 */
export default function GuestRoute() {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) return <Navigate to="/" replace />;

    return <Outlet />;
}
