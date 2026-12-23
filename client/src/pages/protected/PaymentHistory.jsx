import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '../../components/ui';

const STATUS_VARIANTS = {
  CAPTURED: 'success',
  CREATED: 'warning',
  FAILED: 'error',
};

export default function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPayments = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.get('/payments/history', { params: { page, limit: 15 } });
      setPayments(res.data?.data?.payments || []);
      setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load payment history.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    let active = true;
    api
      .get('/payments/history', { params: { page, limit: 15 } })
      .then((res) => {
        if (!active) return;
        setPayments(res.data?.data?.payments || []);
        setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1 });
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.error?.message || 'Failed to load payment history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">Payment History</h1>
          <p className="text-sm text-secondary-text">View your credit package purchases (Razorpay Test Mode).</p>
        </div>
        <Link to="/pricing">
          <Button size="sm">Buy Credits</Button>
        </Link>
      </div>

      {loading ? (
        <Skeleton className="h-48" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadPayments} />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Your credit package purchases will appear here."
          actionLabel="View Credit Packages"
          onAction={() => (window.location.href = '/pricing')}
        />
      ) : (
        <Card className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-muted-text bg-secondary-bg">
              <tr>
                <th className="py-3 px-4">Package</th>
                <th className="py-3 px-4">Credits</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Order ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 px-4 font-medium">{p.packageName}</td>
                  <td className="py-3 px-4 tabular-nums">+{p.creditsToGrant}</td>
                  <td className="py-3 px-4 tabular-nums">₹{(p.amountInPaise / 100).toFixed(0)}</td>
                  <td className="py-3 px-4">
                    <Badge variant={STATUS_VARIANTS[p.status] || 'default'}>{p.status}</Badge>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-secondary-text">{p.razorpayOrderId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-xs text-secondary-text tabular-nums">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
