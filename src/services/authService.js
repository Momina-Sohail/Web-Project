import { DEMO_USERS } from '../data/mockData';
import { PERMISSIONS, ROLE_META } from '../constants/roles';

/**
 * Auth Service (Phase 1 Mock Session / Day 2 Supabase Auth Adapter).
 * UI components consume this boundary instead of reading Supabase directly.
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
};
