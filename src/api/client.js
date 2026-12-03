import { mockRequest } from './mocks/index.js';

// Set VITE_API_BASE_URL (e.g. https://api.hekto.com/api/v1) to call the real backend.
// Without it, every call is answered by the mocks in ./mocks (same paths, params and responses).
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
export const usingMocks = !BASE_URL;

/** Error thrown for any failed API call. */
export class ApiError extends Error {
  constructor(message, { status = 0, errorCode = 'UNKNOWN' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errorCode = errorCode;
  }
}

function withQuery(path, params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${path}?${qs}` : path;
}

/**
 * Call an endpoint and return the `data` of the `{ success, message, data }` envelope.
 * Throws ApiError when the call fails or `success` is false.
 */
export async function request(path, { method = 'GET', params, body, headers } = {}) {
  if (usingMocks) return mockRequest(path, { method, params, body });

  let response;
  try {
    response = await fetch(`${BASE_URL}${withQuery(path, params)}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new ApiError('Network error. Check your connection and try again.', { errorCode: 'NETWORK' });
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    throw new ApiError(`Unexpected response from the server (${response.status}).`, {
      status: response.status,
      errorCode: 'BAD_RESPONSE',
    });
  }
  if (!response.ok || !json?.success) {
    throw new ApiError(json?.message || `Request failed (${response.status}).`, {
      status: response.status,
      errorCode: json?.errorCode,
    });
  }
  return json.data;
}
