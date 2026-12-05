const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('campusvoice_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
};

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => request('/auth/me'),

  // Grievances
  getGrievances: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/grievances${query ? `?${query}` : ''}`);
  },
  getGrievanceById: (id) => request(`/grievances/${id}`),
  createGrievance: (formData) => {
    const token = localStorage.getItem('campusvoice_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const isFormData = formData instanceof FormData;

    return fetch(`${API_BASE}/grievances`, {
      method: 'POST',
      headers: isFormData ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: isFormData ? formData : JSON.stringify(formData),
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Request failed');
      return data;
    });
  },
  updateGrievanceStatus: (id, updateData) => request(`/grievances/${id}/status`, { method: 'PATCH', body: JSON.stringify(updateData) }),
  submitFeedback: (id, feedbackData) => request(`/grievances/${id}/feedback`, { method: 'POST', body: JSON.stringify(feedbackData) }),
  escalateGrievance: (id, escalateData) => request(`/grievances/${id}/escalate`, { method: 'POST', body: JSON.stringify(escalateData) }),
  sendChatMessage: (id, message) => request(`/grievances/${id}/messages`, { method: 'POST', body: JSON.stringify({ message }) }),
  reassignGrievance: (id, data) => request(`/grievances/${id}/reassign`, { method: 'POST', body: JSON.stringify(data) }),

  // Public Tracking (no auth needed)
  getPublicTicket: async (code) => {
    const res = await fetch(`${API_BASE}/public/track/${encodeURIComponent(code)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Ticket not found');
    return data;
  },

  // Departments
  getDepartments: () => request('/departments'),
  createDepartment: (deptData) => request('/departments', { method: 'POST', body: JSON.stringify(deptData) }),
  updateDepartment: (id, data) => request(`/departments/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  assignOfficer: (data) => request('/departments/assign-officer', { method: 'POST', body: JSON.stringify(data) }),
  getAllOfficers: () => request('/departments/officers'),

  // Notifications
  getNotifications: () => request('/notifications'),
  markAsRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllAsRead: () => request('/notifications/read-all', { method: 'PATCH' }),

  // Reports & Analytics
  getOverviewMetrics: () => request('/reports/overview'),
  getResolutionTimes: () => request('/reports/resolution-times'),
  getPendingCounts: () => request('/reports/pending-counts'),
  getExportCSVUrl: () => `${API_BASE}/reports/export/csv`,
};
