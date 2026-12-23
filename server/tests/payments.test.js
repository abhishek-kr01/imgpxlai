import crypto from 'crypto';
import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import {
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../src/integrations/razorpay.integration';

describe('Razorpay Payments & Webhooks Security', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only_123456';
    process.env.RAZORPAY_KEY_SECRET = 'test_rzp_secret_123';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret_456';
  });

  it('POST /api/v1/payments/create-order returns 401 when unauthenticated', async () => {
    const res = await request(app).post('/api/v1/payments/create-order').send({ packageSlug: 'starter' });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/payments/create-order rejects untrusted CSRF origin', async () => {
    const res = await request(app)
      .post('/api/v1/payments/create-order')
      .set('Origin', 'https://evil.example')
      .send({ packageSlug: 'starter' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');
  });

  it('GET /api/v1/payments/history returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/v1/payments/history');
    expect(res.status).toBe(401);
  });

  it('verifyPaymentSignature validates HMAC-SHA256 correctly', () => {
    const orderId = 'order_123';
    const paymentId = 'pay_456';
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(verifyPaymentSignature({ orderId, paymentId, signature: validSig })).toBe(true);
    expect(verifyPaymentSignature({ orderId, paymentId, signature: 'tampered_sig' })).toBe(false);
  });

  it('verifyWebhookSignature validates raw body HMAC-SHA256', () => {
    const raw = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(raw)
      .digest('hex');

    expect(verifyWebhookSignature(raw, validSig)).toBe(true);
    expect(verifyWebhookSignature(raw, 'bad_sig')).toBe(false);
  });

  it('POST /api/v1/webhooks/razorpay rejects invalid signature with 400', async () => {
    const res = await request(app)
      .post('/api/v1/webhooks/razorpay')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'invalid_signature')
      .send(JSON.stringify({ event: 'payment.captured' }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_WEBHOOK_SIGNATURE');
  });
});
