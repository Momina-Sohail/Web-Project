import { DEMO_PASSWORD, DEMO_USERS } from '../data/mockData';
import { PERMISSIONS, ROLE_META } from '../constants/roles';
import { apiClient } from './apiClient';
import { ApiError } from './errorHandler';

/**
 * Auth Service (Demo Authentication Only — Not Production Security).
 * Uses local in-memory accounts for pre-submission testing; Day 2 replaces this
 * adapter with Supabase Auth + server-verified JWTs.
 */
export const authService = {
  getAvailableDemoUsers() {
    return DEMO_USERS;
  },

  getUserByRole(role) {
    return DEMO_USERS.find((user) => user.role === role) || DEMO_USERS[0];
  },

  getPermissions(role) {
    return PERMISSIONS[role] || PERMISSIONS.CLIENT;
  },

  getRoleMeta(role) {
    return ROLE_META[role] || ROLE_META.CLIENT;
  },

  async loginWithCredentials({ email, password }) {
    const response = await apiClient.request({
      method: 'POST',
      path: '/api/auth/login',
      body: { email, password: '********' },
      simulateDelayMs: 220,
      localHandler: () => {
        const cleanEmail = (email || '').trim().toLowerCase();
        const matched = DEMO_USERS.find(
          (u) => u.email.toLowerCase() === cleanEmail
        );

        if (!matched || password !== DEMO_PASSWORD) {
          throw new ApiError(
            'Invalid demo credentials. Use admin@clientflow.demo, agent@clientflow.demo, or client@clientflow.demo with password Demo123!.',
            {
              status: 401,
              code: 'AUTH_INVALID_CREDENTIALS',
            }
          );
        }

        return {
          user: matched,
          token: `demo-session-${matched.role.toLowerCase()}-${Date.now()}`,
        };
      },
    });

    const { user, token } = response.data;
    apiClient.setSessionContext({
      token,
      role: user.role,
      organizationId: user.organizationId,
    });
    return response.data;
  },

  logout() {
    apiClient.setSessionContext({ token: null, role: null, organizationId: null });
  },
};
