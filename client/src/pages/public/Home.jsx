import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Sparkles, Upload, Wand2, Download } from 'lucide-react';
import { Button, Badge, Card } from '../../components/ui';
import ToolCard from '../../components/shared/ToolCard';
import PricingCard from '../../components/shared/PricingCard';
import { TOOLS, PRICING_PACKAGES, FAQS } from '../../constants/publicData';

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="divide-y divide-border">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
        <Badge variant="cyan" className="mb-6">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          10 Free Credits on Signup
        </Badge>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight text-primary-text max-w-4xl mx-auto mb-6">
          Transform Your Images.{' '}
          <span className="bg-gradient-to-r from-primary-purple to-accent-cyan bg-clip-text text-transparent">
            Powered by AI.
          </span>
        </h1>
        <p className="text-base sm:text-lg text-secondary-text max-w-2xl mx-auto mb-8">
          Remove backgrounds, resize for social media, compress without losing clarity, apply studio filters, and convert formats—all in one fast, dark-first workspace.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/login">
            <Button size="lg">
              Start Free with 10 Credits
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link to="/tools">
            <Button variant="secondary" size="lg">Explore Tools</Button>
          </Link>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-display font-bold mb-3">
            All-in-One Image Editing Suite
          </h2>
          <p className="text-sm text-secondary-text">
            Five focused tools built for creators, e-commerce sellers, and developers.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TOOLS.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-display font-bold mb-3">How It Works</h2>
          <p className="text-sm text-secondary-text">Three simple steps from upload to download.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Upload, title: '1. Upload Image', desc: 'Drag and drop JPG, PNG, or WEBP files up to 10 MB.' },
            { icon: Wand2, title: '2. Apply AI or Cloud Tool', desc: 'Remove backgrounds, resize, compress, filter, or convert.' },
            { icon: Download, title: '3. Download & Save', desc: 'Export instantly and access your processed history anytime.' },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title}>
              <div className="w-10 h-10 rounded bg-elevated-surface flex items-center justify-center text-accent-cyan mb-4">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-display font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-secondary-text">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-display font-bold mb-3">
            Simple Pay-As-You-Go Credits
          </h2>
          <p className="text-sm text-secondary-text">
            No monthly subscriptions. Buy credits once and use them whenever you need.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PRICING_PACKAGES.map((pkg) => (
            <PricingCard key={pkg.slug} pkg={pkg} />
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-center mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="border border-border rounded-md bg-card-bg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-medium text-primary-text hover:bg-elevated-surface/50 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-secondary-text transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-secondary-text">{item.a}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
