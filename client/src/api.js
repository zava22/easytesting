const API_BASE = import.meta.env.VITE_API_URL ?? '';
export const apiBase = API_BASE;

export const OFFLINE_MESSAGE = 'The easytesting server is not running. Open the project folder in a terminal, run “npm run dev”, wait for the line “easytesting API listening on http://localhost:4000”, then reload this page.';

export class ApiError extends Error {
  constructor(message, { status = 0, code = '' } = {}) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers, credentials: 'include' });
  } catch {
    // The browser could not reach the server at all.
    throw new ApiError(OFFLINE_MESSAGE, { code: 'OFFLINE' });
  }
  const text = await response.text();
  let payload = {};
  try { payload = text ? JSON.parse(text) : {}; } catch { payload = {}; }
  if (!response.ok) {
    // The Vite dev proxy answers 500/502/503/504 with a non-JSON body when the Express server is down.
    if ([500, 502, 503, 504].includes(response.status) && !payload.error) throw new ApiError(OFFLINE_MESSAGE, { status: response.status, code: 'OFFLINE' });
    if (response.status === 401 && payload.code === 'ACCESS_REQUIRED') window.dispatchEvent(new CustomEvent('easytesting:access-expired'));
    throw new ApiError(payload.error || `Request failed (${response.status}).`, { status: response.status, code: payload.code || '' });
  }
  return payload;
}
export const postJson = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });
export const putJson = (path, body) => api(path, { method: 'PUT', body: JSON.stringify(body) });
export const patchJson = (path, body) => api(path, { method: 'PATCH', body: JSON.stringify(body) });
export const attemptHeaders = key => ({ 'x-attempt-key': key });
