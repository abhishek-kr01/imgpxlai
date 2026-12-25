import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Sparkles, Upload, Wand2, Download } from 'lucide-react';
import { Button, Badge, Card } from '../../components/ui';
import ToolCard from '../../components/shared/ToolCard';
import PricingCard from '../../components/shared/PricingCard';
import BeforeAfterSlider from '../../components/shared/BeforeAfterSlider';
import { TOOLS, PRICING_PACKAGES, FAQS } from '../../constants/publicData';
import { usePageMeta } from '../../hooks/usePageMeta';

const DEMO_BEFORE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'><defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%23312E81'/><stop offset='100%25' stop-color='%231E1B4B'/></linearGradient></defs><rect width='800' height='450' fill='url(%23bg)'/><circle cx='400' cy='225' r='115' fill='%238B5CF6'/><rect x='330' y='155' width='140' height='140' rx='24' fill='%23FAFAFA' opacity='0.92'/></svg>";

const DEMO_AFTER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'><circle cx='400' cy='225' r='115' fill='%238B5CF6'/><rect x='330' y='155' width='140' height='140' rx='24' fill='%23FAFAFA' opacity='0.92'/></svg>";

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0);

  usePageMeta({
    title: 'imgpxlai — Transform Your Images. Powered by AI.',
    description:
      'Remove backgrounds with AI, resize for social media, compress without losing clarity, apply studio filters, and convert formats in one dark-first workspace.',
    path: '/',
  });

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

        {/* Interactive Before/After Demo */}
        <div className="mt-14 flex flex-col items-center gap-3">
          <BeforeAfterSlider
            beforeUrl={DEMO_BEFORE}
            afterUrl={DEMO_AFTER}
            alt="AI background removal demonstration"
          />
          <p className="text-xs text-muted-text">
            Drag the slider to preview instant transparent PNG background removal
          </p>
        </div>
      </section>

      {/* Unified Workspace Preview */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-display font-bold mb-3">
            Unified Dark-First Editor Workspace
          </h2>
          <p className="text-sm text-secondary-text">
            Switch seamlessly between all five tools with live zoom, before/after comparison, and instant downloads.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card-bg overflow-hidden shadow-elevated">
          <div className="h-11 px-4 border-b border-border bg-secondary-bg flex items-center justify-between text-xs text-secondary-text">
            <span className="font-medium text-primary-text">product-shot.png</span>
            <Badge variant="purple">10 Credits</Badge>
          </div>
          <div className="grid md:grid-cols-[72px_1fr_240px] min-h-[260px]">
            <div className="border-b md:border-b-0 md:border-r border-border bg-secondary-bg p-3 flex md:flex-col items-center justify-center md:justify-start gap-2 text-[11px] text-muted-text">
              <span className="px-2 py-1 rounded bg-primary-purple/20 text-primary-purple font-medium">BG</span>
              <span>Resize</span>
              <span>Compress</span>
              <span>Filters</span>
              <span>Convert</span>
            </div>
            <div className="p-6 flex items-center justify-center bg-primary-bg">
              <div className="w-40 h-40 rounded-lg border border-border bg-[linear-gradient(45deg,#18181B_25%,transparent_25%),linear-gradient(-45deg,#18181B_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#18181B_75%),linear-gradient(-45deg,transparent_75%,#18181B_75%)] bg-[length:20px_20px] flex items-center justify-center">
                <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary-purple to-accent-cyan" />
              </div>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-border bg-card-bg p-4 flex flex-col justify-between gap-4 text-left">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-primary-text">AI Background Remover</p>
                <p className="text-[11px] text-secondary-text">Transparent PNG output • 1 Credit</p>
              </div>
              <Link to="/login">
                <Button size="sm" className="w-full">Try in Editor</Button>
              </Link>
            </div>
          </div>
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
