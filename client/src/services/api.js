const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/+$/,
  ''
);

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const config = {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      'Unable to reach the ResearchTrack API. Check that the backend server is running.',
      0
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const message =
      payload?.error?.message || `Request failed with status ${response.status}.`;
    const details = payload?.error?.details || null;
    throw new ApiError(message, response.status, details);
  }

  return payload;
}

export function checkHealth() {
  return request('/health');
}

export function getApplications({ search = '', status = 'All', sortBy = 'deadline', order = 'asc', signal } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (status && status !== 'All') params.set('status', status);
  if (sortBy) params.set('sortBy', sortBy);
  if (order) params.set('order', order);

  const query = params.toString();
  return request(`/applications${query ? `?${query}` : ''}`, { signal });
}

export function getApplicationById(id) {
  return request(`/applications/${encodeURIComponent(id)}`);
}

export function createApplication(payload) {
  return request('/applications', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateApplication(id, payload) {
  return request(`/applications/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteApplication(id) {
  return request(`/applications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
