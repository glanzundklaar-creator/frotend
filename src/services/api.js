
const API_BASE = (import.meta.env.VITE_API_URL || 'https://firma-jkxx.onrender.com/api').replace(/\/$/, '');

function getToken() {
  return sessionStorage.getItem('gk_admin_token') || '';
}

function normalizeId(item) {
  if (!item || typeof item !== 'object') return item;
  if (item._id && !item.id) {
    return { ...item, id: item._id };
  }
  return item;
}

function normalizeResponse(data) {
  if (Array.isArray(data)) return data.map(normalizeId);
  if (data && typeof data === 'object') {
    const out = normalizeId(data);
    if (Array.isArray(out.recentTransactions)) {
      out.recentTransactions = out.recentTransactions.map(normalizeId);
    }
    if (Array.isArray(out.expenseBreakdown)) {
      out.expenseBreakdown = out.expenseBreakdown.map(normalizeId);
    }
    return out;
  }
  return data;
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      errMsg = errBody.error || errMsg;
    } catch {
      // ignore json parse error
    }
    throw new Error(errMsg);
  }

  const json = await res.json();
  return normalizeResponse(json);
}

export const api = {
  baseUrl: API_BASE,

  // Health & DB Check
  health: () => request('/health'),

  // Auth
  login: (pin) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ pin })
    }),

  // Offers
  getOffers: (activeOnly = false) =>
    request(`/offers${activeOnly ? '?active=true' : ''}`),
  createOffer: (payload) =>
    request('/offers', { method: 'POST', body: JSON.stringify(payload) }),
  updateOffer: (id, payload) =>
    request(`/offers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggleOffer: (id) =>
    request(`/offers/${id}/toggle`, { method: 'PATCH' }),
  deleteOffer: (id) =>
    request(`/offers/${id}`, { method: 'DELETE' }),

  // Workers
  getWorkers: () => request('/workers'),
  createWorker: (payload) =>
    request('/workers', { method: 'POST', body: JSON.stringify(payload) }),
  updateWorker: (id, payload) =>
    request(`/workers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteWorker: (id) =>
    request(`/workers/${id}`, { method: 'DELETE' }),

  // Orders / Quotes
  getOrders: () => request('/orders'),
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrder: (id, payload) =>
    request(`/orders/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteOrder: (id) =>
    request(`/orders/${id}`, { method: 'DELETE' }),

  // Job Applications
  getJobs: () => request('/jobs'),
  submitJob: (payload) =>
    request('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id, payload) =>
    request(`/jobs/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteJob: (id) =>
    request(`/jobs/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: (all = false) => request(`/reviews${all ? '?all=true' : ''}`),
  submitReview: (payload) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  upvoteReview: (id) =>
    request(`/reviews/${id}/helpful`, { method: 'PATCH' }),
  updateReview: (id, payload) =>
    request(`/reviews/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteReview: (id) =>
    request(`/reviews/${id}`, { method: 'DELETE' }),

  // Finance
  getFinance: () => request('/finance'),
  createTransaction: (payload) =>
    request('/finance', { method: 'POST', body: JSON.stringify(payload) }),
  updateTransaction: (id, payload) =>
    request(`/finance/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTransaction: (id) =>
    request(`/finance/${id}`, { method: 'DELETE' }),

  // Dashboard Overview Stats
  getStats: () => request('/stats')
};
