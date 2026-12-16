import PricingCard from '../../components/shared/PricingCard';
import { Badge } from '../../components/ui';
import { PRICING_PACKAGES, FAQS } from '../../constants/publicData';

export default function Pricing() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Badge variant="purple" className="mb-4">One-Time Credit Packages</Badge>
        <h1 className="text-3xl sm:text-4xl font-display font-bold mb-3">
          Transparent Credit Pricing
        </h1>
        <p className="text-sm sm:text-base text-secondary-text">
          Start with 10 free credits. Top up anytime with one-time packages—no recurring subscriptions.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {PRICING_PACKAGES.map((pkg) => (
          <PricingCard key={pkg.slug} pkg={pkg} />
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
