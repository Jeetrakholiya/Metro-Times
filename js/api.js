/**
 * Metro Times - Unified REST API Client Layer
 * Communicates with Node.js & MongoDB Backend (with localStorage fallback resilience)
 */

const API_BASE = (window.location.protocol === 'http:' || window.location.protocol === 'https:') && window.location.port === '5000'
  ? '/api'
  : 'http://localhost:5000/api';

const MetroAPI = {
  getToken() {
    return localStorage.getItem('metro_jwt_token') || sessionStorage.getItem('metro_jwt_token') || null;
  },

  setToken(token, isSession = false) {
    if (token) {
      if (isSession) sessionStorage.setItem('metro_jwt_token', token);
      else localStorage.setItem('metro_jwt_token', token);
    } else {
      localStorage.removeItem('metro_jwt_token');
      sessionStorage.removeItem('metro_jwt_token');
    }
  },

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const token = this.getToken();
    const isAdmin = sessionStorage.getItem('metro_admin_authed') === 'true' || localStorage.getItem('metro_admin_authed') === 'true';

    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(isAdmin ? { 'x-admin-pin': '1234' } : {}),
      ...(options.headers || {})
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json();
      return { ok: response.ok, status: response.status, data };
    } catch (err) {
      // Return network / offline flag
      return { ok: false, status: 0, error: err.message, isOffline: true };
    }
  },

  // Auth Endpoints
  async register(name, email, phone, password) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password })
    });
  },

  async login(identifier, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    });
  },

  async adminLogin(pin, email, password) {
    return this.request('/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ pin, email, password })
    });
  },

  async getMe() {
    return this.request('/auth/me');
  },

  async getUsers() {
    return this.request('/auth/users');
  },

  // Watches Endpoints
  async getWatches(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/watches${qs ? '?' + qs : ''}`);
  },

  async createWatch(watchData) {
    return this.request('/watches', {
      method: 'POST',
      body: JSON.stringify(watchData)
    });
  },

  async updateWatch(id, watchData) {
    return this.request(`/watches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(watchData)
    });
  },

  async deleteWatch(id) {
    return this.request(`/watches/${id}`, {
      method: 'DELETE'
    });
  },

  // Orders Endpoints
  async getOrders(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/orders${qs ? '?' + qs : ''}`);
  },

  async createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  },

  async updateOrderStatus(orderId, status, porterTracking) {
    return this.request(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, porterTracking })
    });
  },

  // Job Cards Endpoints
  async getJobCards(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/jobs${qs ? '?' + qs : ''}`);
  },

  async createJobCard(cardData) {
    return this.request('/jobs', {
      method: 'POST',
      body: JSON.stringify(cardData)
    });
  },

  async updateJobStatus(id, status, statusNotes) {
    return this.request(`/jobs/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, statusNotes })
    });
  },

  // Reservations Endpoints
  async getReservations() {
    return this.request('/reservations');
  },

  async createReservation(resData) {
    return this.request('/reservations', {
      method: 'POST',
      body: JSON.stringify(resData)
    });
  }
};

window.MetroAPI = MetroAPI;
