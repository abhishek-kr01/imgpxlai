import api from './api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const authService = {
  getGoogleLoginUrl() {
    return `${API_BASE_URL}/auth/google`;
  },

  async getMe() {
    const response = await api.get('/auth/me');
    return response.data?.data?.user || null;
  },

  async logout() {
    await api.post('/auth/logout');
  },
};
