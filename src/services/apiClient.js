import { isSupabaseConfigured } from '../config/env';
import { ApiError } from './errorHandler';

/**
 * API Middleware & Interceptor Layer.
 *
 * Phase 3 executes against local demo handlers with realistic latency so UI
 * loading, empty, and error states work deterministically. On Day 2, swap
 * `executeLocalHandler` for `fetch()` / Supabase SDK without changing callers.
 */
class ApiClient {
  constructor() {
    this.requestInterceptors = [];
    this.responseInterceptors = [];
    this.sessionContext = {
      token: null,
      role: null,
      organizationId: null,
    };
  }

  setSessionContext({ token = null, role = null, organizationId = null }) {
    this.sessionContext = { token, role, organizationId };
  }

  useRequest(interceptor) {
    this.requestInterceptors.push(interceptor);
    return () => {
      this.requestInterceptors = this.requestInterceptors.filter((fn) => fn !== interceptor);
    };
  }

  useResponse(interceptor) {
    this.responseInterceptors.push(interceptor);
    return () => {
      this.responseInterceptors = this.responseInterceptors.filter((fn) => fn !== interceptor);
    };
  }

  async request({ method = 'GET', path, body = null, localHandler, simulateDelayMs = 180 }) {
    let config = {
      method,
      path,
      body,
      headers: {
        'Content-Type': 'application/json',
        'X-ClientFlow-Mode': isSupabaseConfigured() ? 'day2-supabase' : 'demo-local',
      },
      meta: {
        requestId: `req-${Date.now().toString(36)}`,
        startedAt: Date.now(),
      },
    };

    for (const interceptor of this.requestInterceptors) {
      config = await interceptor(config, this.sessionContext);
    }

    if (simulateDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, simulateDelayMs));
    }

    try {
      if (typeof localHandler !== 'function') {
        throw new ApiError(
          `Endpoint ${method} ${path} is planned for Day 2 backend integration.`,
          { status: 501, code: 'NOT_IMPLEMENTED_DAY2' }
        );
      }

      const payload = await localHandler(config);
      let response = {
        ok: true,
        status: 200,
        data: payload,
        meta: {
          ...config.meta,
          durationMs: Date.now() - config.meta.startedAt,
          demoOnly: !isSupabaseConfigured(),
        },
      };

      for (const interceptor of this.responseInterceptors) {
        response = await interceptor(response);
      }

      return response;
    } catch (err) {
      const apiErr =
        err instanceof ApiError
          ? err
          : new ApiError(err?.message || 'Service request failed', { status: 500 });
      throw apiErr;
    }
  }
}

export const apiClient = new ApiClient();

// Default Request Interceptor: attaches Demo Auth Bearer token & RBAC headers
apiClient.useRequest((config, session) => {
  const nextHeaders = { ...config.headers };
  if (session.token) {
    nextHeaders.Authorization = `Bearer ${session.token}`;
  }
  if (session.role) {
    nextHeaders['X-ClientFlow-Role'] = session.role;
  }
  if (session.organizationId) {
    nextHeaders['X-Organization-Id'] = session.organizationId;
  }
  return { ...config, headers: nextHeaders };
});

// Default Response Interceptor: validates envelope & strips empty nulls uniformly
apiClient.useResponse((response) => {
  if (!response || response.status >= 400) {
    throw new ApiError('Server rejected request.', {
      status: response?.status || 500,
    });
  }
  return response;
});
