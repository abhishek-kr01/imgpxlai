import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, Zap, Layers, Users } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui';
import { TOOLS } from '../../constants/publicData';
import { usePageMeta } from '../../hooks/usePageMeta';

const AUDIENCE = [
  { title: 'Content Creators', desc: 'Prepare thumbnails, story graphics, and clean cutouts in seconds.' },
  { title: 'Designers', desc: 'Speed up repetitive resizing, compression, and format conversion.' },
  { title: 'Businesses & Sellers', desc: 'Create consistent product imagery without heavy desktop software.' },
  { title: 'Developers', desc: 'Optimize assets to WEBP or AVIF for fast-loading web applications.' },
  { title: 'Everyday Users', desc: 'Edit and enhance personal images with zero learning curve.' },
];

const BENEFITS = [
  { icon: Zap, title: 'Fast Cloud Workflow', desc: 'Upload once and apply AI or cloud transformations in a single workspace.' },
  { icon: ShieldCheck, title: 'Privacy & Ownership', desc: 'Your images are stored securely and only accessible to your account.' },
  { icon: Layers, title: 'Pay-As-You-Go Credits', desc: 'No recurring subscriptions—start with 10 free credits on signup.' },
];

export default function About() {
  usePageMeta({
    title: 'About — imgpxlai',
    description: 'Learn about imgpxlai, our mission to make AI image editing simple and accessible, and our five cloud editing tools.',
    path: '/about',
  });
  return (
    <div className="divide-y divide-border">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center space-y-5">
        <Badge variant="purple">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          About imgpxlai
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-primary-text">
          Making Image Editing Simple and Accessible.
        </h1>
        <p className="text-sm sm:text-base text-secondary-text max-w-2xl mx-auto leading-relaxed">
          imgpxlai is an all-in-one, AI-powered image editing SaaS platform designed to help you remove backgrounds, resize, compress, filter, and convert images right in your browser.
        </p>
      </section>

      {/* Mission & Benefits */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-display font-bold mb-3">Our Mission</h2>
          <p className="text-sm text-secondary-text leading-relaxed">
            Professional image editing shouldn&apos;t require complex software or expensive monthly subscriptions. Our mission is to provide fast, reliable, and transparent pay-as-you-go tools that anyone can use.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <Card key={title}>
              <div className="w-10 h-10 rounded bg-primary-purple/15 text-primary-purple flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-display font-semibold mb-1.5">{title}</h3>
              <p className="text-xs text-secondary-text leading-relaxed">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Five Editing Tools */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div>
          <h2 className="text-2xl font-display font-bold mb-2">Five Focused Editing Tools</h2>
          <p className="text-sm text-secondary-text">Everything you need in one unified editor.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS.map(({ id, name, description, icon: Icon }) => (
            <Card key={id} className="space-y-2">
              <div className="flex items-center gap-2.5">
                {Icon && <Icon className="w-4 h-4 text-primary-purple" aria-hidden="true" />}
                <h3 className="text-sm font-display font-semibold">{name}</h3>
              </div>
              <p className="text-xs text-secondary-text">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Target Audience */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-accent-cyan" aria-hidden="true" />
          <h2 className="text-2xl font-display font-bold">Built For</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {AUDIENCE.map((item) => (
            <Card key={item.title} className="space-y-1.5">
              <h3 className="text-sm font-display font-semibold text-primary-text">{item.title}</h3>
              <p className="text-xs text-secondary-text">{item.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-5">
        <h2 className="text-2xl sm:text-3xl font-display font-bold">
          Ready to transform your images?
        </h2>
        <p className="text-sm text-secondary-text">
          Sign in with Google and start editing immediately with 10 free credits.
        </p>
        <Link to="/login" className="inline-block">
          <Button size="lg">
            Start Free with 10 Credits
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
