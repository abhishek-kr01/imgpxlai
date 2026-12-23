import api from './api';

export const editorService = {
  async listImages() {
    const res = await api.get('/images?limit=20');
    return res.data?.data?.images || [];
  },

  async getImageById(imageId) {
    const res = await api.get(`/images/${imageId}`);
    return res.data?.data?.image;
  },

  async removeBackground(imageId, idempotencyKey) {
    const res = await api.post(
      '/tools/bg-remove',
      { imageId },
      { headers: { 'Idempotency-Key': idempotencyKey } }
    );
    return res.data?.data;
  },

  async resizeImage(payload, idempotencyKey) {
    const res = await api.post('/tools/resize', payload, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return res.data?.data;
  },

  async compressImage(payload, idempotencyKey) {
    const res = await api.post('/tools/compress', payload, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return res.data?.data;
  },

  async applyFilters(payload, idempotencyKey) {
    const res = await api.post('/tools/filter', payload, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return res.data?.data;
  },

  async convertFormat(payload, idempotencyKey) {
    const res = await api.post('/tools/convert', payload, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return res.data?.data;
  },
};
