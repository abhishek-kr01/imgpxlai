import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function PricingCard({ pkg, onBuy, isBuying = false }) {
  const isPaid = pkg.priceInr > 0 && typeof onBuy === 'function';

  return (
    <Card
      className={`flex flex-col justify-between h-full ${
        pkg.popular ? 'border-primary-purple ring-1 ring-primary-purple/40' : ''
      }`}
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-display font-semibold text-primary-text">{pkg.name}</h3>
          {pkg.popular && <Badge variant="purple">Popular</Badge>}
        </div>
        <div className="flex items-baseline gap-1.5 mb-2">
          <span className="text-3xl font-display font-bold text-primary-text tabular-nums">
            ₹{pkg.priceInr}
          </span>
          <span className="text-xs text-muted-text">/ {pkg.credits} credits</span>
        </div>
        <p className="text-xs text-secondary-text mb-5">{pkg.description}</p>
        <ul className="space-y-2.5 mb-6">
          {pkg.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2 text-xs text-secondary-text">
              <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>
      {isPaid ? (
        <Button
          variant={pkg.popular ? 'primary' : 'secondary'}
          className="w-full"
          size="md"
          isLoading={isBuying}
          onClick={() => onBuy(pkg)}
        >
          {pkg.cta}
        </Button>
      ) : (
        <Link to="/login" className="w-full">
          <Button variant={pkg.popular ? 'primary' : 'secondary'} className="w-full" size="md">
            {pkg.cta}
          </Button>
        </Link>
      )}
    </Card>
  );
}
