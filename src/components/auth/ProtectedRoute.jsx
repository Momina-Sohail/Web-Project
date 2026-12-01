import { useAuth } from '../../context/AuthContext';
import { AccessDeniedPage } from '../../features/auth/AccessDeniedPage';

/**
 * ProtectedRoute guard enforcing authentication and role-based route boundaries.
 * Note: Frontend route guards provide UX isolation (Demo Auth); Day 2 enforces JWT + RLS server-side.
 */
export function ProtectedRoute({
  allowedRoles,
  attemptedPath = '',
  onUnauthorizedRedirect,
  onLogout,
  fallback,
  children,
}) {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return fallback || null;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <AccessDeniedPage
        allowedRoles={allowedRoles}
        attemptedPath={attemptedPath}
        onReturnHome={onUnauthorizedRedirect}
        onLogout={onLogout}
      />
    );
  }

  return children;
}
