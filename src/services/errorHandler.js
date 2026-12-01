/**
 * Normalized API Error for centralized error handling across ClientFlow.
 */
export class ApiError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function normalizeError(err) {
  if (err instanceof ApiError) {
    return {
      title: err.status === 401 || err.status === 403 ? 'Access Denied' : 'Request Failed',
      message: err.message,
      status: err.status,
      code: err.code,
      details: err.details,
    };
  }

  if (err instanceof Error) {
    return {
      title: 'Unexpected Error',
      message: err.message || 'An unexpected error occurred. Please try again.',
      status: 500,
      code: 'UNKNOWN_ERROR',
      details: null,
    };
  }

  return {
    title: 'Unexpected Error',
    message: 'An unknown error occurred.',
    status: 500,
    code: 'UNKNOWN_ERROR',
    details: null,
  };
}
