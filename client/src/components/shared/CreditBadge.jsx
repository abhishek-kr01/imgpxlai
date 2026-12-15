import { Coins } from 'lucide-react';
import Badge from '../ui/Badge';

export default function CreditBadge({ credits = 0, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center focus:outline-none"
      title="Available credits"
    >
      <Badge variant="purple" className="px-3 py-1 text-xs cursor-pointer hover:bg-primary-purple/25 transition-colors">
        <Coins className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="tabular-nums font-semibold">{credits}</span>
        <span>Credits</span>
      </Badge>
    </button>
  );
}
