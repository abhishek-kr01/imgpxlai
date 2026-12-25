import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PricingCard from '../../components/shared/PricingCard';
import { Badge } from '../../components/ui';
import { PRICING_PACKAGES, FAQS } from '../../constants/publicData';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Pricing() {
  usePageMeta({
    title: 'Pricing & Credits — imgpxlai',
    description: 'Simple pay-as-you-go credit packages for imgpxlai. Start with 10 free credits on signup.',
    path: '/pricing',
  });
  const { isAuthenticated, user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [buyingSlug, setBuyingSlug] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const handleBuy = async (pkg) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setBuyingSlug(pkg.slug);
    setError('');
    setStatusMsg('');

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Failed to load Razorpay Checkout.');
        setBuyingSlug('');
        return;
      }

      const orderRes = await api.post('/payments/create-order', { packageSlug: pkg.slug });
      const { orderId, amountInPaise, currency, keyId } = orderRes.data.data;

      const rzp = new window.Razorpay({
        key: keyId,
        amount: amountInPaise,
        currency,
        name: 'imgpxlai',
        description: `${pkg.name} (${pkg.credits} Credits) — Test Mode`,
        order_id: orderId,
        prefill: { name: user?.name || '', email: user?.email || '' },
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshUser();
            setStatusMsg(`Payment verified! ${pkg.credits} credits added to your account.`);
          } catch (verifyErr) {
            setError(verifyErr.response?.data?.error?.message || 'Payment verification failed.');
          } finally {
            setBuyingSlug('');
          }
        },
        modal: {
          ondismiss: () => setBuyingSlug(''),
        },
      });
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not initiate payment.');
      setBuyingSlug('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Badge variant="purple" className="mb-4">One-Time Credit Packages (Razorpay Test Mode)</Badge>
        <h1 className="text-3xl sm:text-4xl font-display font-bold mb-3">
          Transparent Credit Pricing
        </h1>
        <p className="text-sm sm:text-base text-secondary-text">
          Start with 10 free credits. Top up anytime with one-time packages—no recurring subscriptions.
        </p>
      </div>

      {statusMsg && (
        <div role="status" className="max-w-xl mx-auto mb-6 p-3 rounded bg-success/10 border border-success/30 text-xs text-success text-center">
          {statusMsg}
        </div>
      )}
      {error && (
        <div role="alert" className="max-w-xl mx-auto mb-6 p-3 rounded bg-error/10 border border-error/30 text-xs text-error text-center">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {PRICING_PACKAGES.map((pkg) => (
          <PricingCard
            key={pkg.slug}
            pkg={pkg}
            onBuy={isAuthenticated && pkg.priceInr > 0 ? handleBuy : undefined}
            isBuying={buyingSlug === pkg.slug}
          />
        ))}
      </div>

      <div className="max-w-3xl mx-auto border-t border-border pt-12">
        <h2 className="text-xl font-display font-semibold mb-6">Credit Usage Rules</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {FAQS.map((item) => (
            <div key={item.q} className="p-4 rounded-md bg-card-bg border border-border">
              <h3 className="text-sm font-semibold text-primary-text mb-1.5">{item.q}</h3>
              <p className="text-xs text-secondary-text">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
