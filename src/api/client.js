import { BASE_URL } from '../config';
export { BASE_URL };

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export async function api(method, path, body) {
  const res = await window.veloura.request(method, '/api/admin' + path, body);
  if (res.status === 401) window.dispatchEvent(new Event('veloura:signed-out'));
  if (!res.ok) throw new ApiError(res.status, res.data?.message || res.data?.error || 'Error ' + res.status);
  return res.data;
}

export const get = path => api('GET', path);
export const post = (path, body) => api('POST', path, body);
export const put = (path, body) => api('PUT', path, body);

// the old pages still call apiFetch(path, { method, body: JSON.stringify(...) })
export const apiFetch = (path, options = {}) =>
  api(options.method || 'GET', path, options.body ? JSON.parse(options.body) : undefined);