import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

export default function ToolCard({ tool, showCapabilities = false }) {
  const Icon = tool.icon;
  return (
    <Card hover className="flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded bg-primary-purple/15 border border-primary-purple/30 flex items-center justify-center text-primary-purple">
            {Icon && <Icon className="w-5 h-5" aria-hidden="true" />}
          </div>
          <Badge variant="default">{tool.credits} Credit</Badge>
        </div>
        <h3 className="text-base font-display font-semibold text-primary-text mb-2">
          {tool.name}
        </h3>
        <p className="text-sm text-secondary-text mb-4">{tool.description}</p>
        {showCapabilities && tool.capabilities && (
          <ul className="space-y-1.5 mb-5 text-xs text-muted-text">
            {tool.capabilities.map((cap) => (
              <li key={cap} className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-accent-cyan" aria-hidden="true" />
                {cap}
              </li>
            ))}
          </ul>
        )}
      </div>
      <Link
        to={tool.to}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-purple hover:text-accent-cyan transition-colors mt-2"
      >
        Try {tool.name}
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </Card>
  );
}
