import { createContext, useContext, useMemo, useState } from 'react';
import { ROLES } from '../constants/roles';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [role, setRole] = useState(ROLES.WORKSPACE_ADMIN);

  const value = useMemo(() => {
    const user = authService.getUserByRole(role);
    const permissions = authService.getPermissions(role);
    const roleMeta = authService.getRoleMeta(role);

    return {
      user,
      role,
      roleMeta,
      permissions,
      switchRole: setRole,
      demoUsers: authService.getAvailableDemoUsers(),
    };
  }, [role]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
