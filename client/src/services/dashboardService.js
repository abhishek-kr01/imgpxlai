import api from './api';

export const dashboardService = {
  async getDashboardData() {
    const res = await api.get('/dashboard');
    return res.data?.data || { credits: 0, totalUploadedImages: 0, totalImagesProcessed: 0, recentImages: [] };
  },

  async uploadImage(file, onProgress) {
    const formData = new FormData();
    formData.append('image', file);

    const res = await api.post('/images/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
    return res.data?.data?.image;
  },
};
