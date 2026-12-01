import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ROLES } from '../constants/roles';
import { authService } from '../services/authService';
import { apiClient } from '../services/apiClient';

const DEMO_SESSION_KEY = 'clientflow_demo_session';
const AuthContext = createContext(null);

function loadPersistedDemoUser() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.role && parsed?.email) {
      return authService.getUserByRole(parsed.role);
    }
    return null;
  } catch {
    return null;
  }
}

function savePersistedDemoUser(user) {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ role: user.role, email: user.email }));
    } else {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

export function AuthProvider({ children }) {
  const [sessionUser, setSessionUser] = useState(loadPersistedDemoUser);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (sessionUser) {
      apiClient.setSessionContext({
        token: `demo-session-${sessionUser.role.toLowerCase()}`,
        role: sessionUser.role,
        organizationId: sessionUser.organizationId,
      });
    }
  }, [sessionUser]);

  async function login({ email, password }) {
    setAuthLoading(true);
    try {
      const { user } = await authService.loginWithCredentials({ email, password });
      savePersistedDemoUser(user);
      setSessionUser(user);
      return user;
    } finally {
      setAuthLoading(false);
    }
  }

  function switchRole(nextRole) {
    const demoUser = authService.getUserByRole(nextRole);
    apiClient.setSessionContext({
      token: `demo-session-${nextRole.toLowerCase()}`,
      role: demoUser.role,
      organizationId: demoUser.organizationId,
    });
    savePersistedDemoUser(demoUser);
    setSessionUser(demoUser);
  }

  function logout() {
    authService.logout();
    savePersistedDemoUser(null);
    setSessionUser(null);
  }

  const value = useMemo(() => {
    const activeRole = sessionUser?.role || ROLES.CLIENT;
    const permissions = authService.getPermissions(activeRole);
    const roleMeta = authService.getRoleMeta(activeRole);

    return {
      user: sessionUser,
      isAuthenticated: Boolean(sessionUser),
      authLoading,
      role: activeRole,
      roleMeta,
      permissions,
      login,
      logout,
      switchRole,
      demoUsers: authService.getAvailableDemoUsers(),
    };
  }, [sessionUser, authLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
