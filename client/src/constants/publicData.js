import { Eraser, Maximize2, Minimize2, SlidersHorizontal, RefreshCw } from 'lucide-react';

export const TOOLS = [
  {
    id: 'bg-remove',
    name: 'AI Background Remover',
    description: 'Remove backgrounds in one click and export crisp, transparent PNGs.',
    icon: Eraser,
    credits: 1,
    to: '/login',
    capabilities: ['One-click AI cutout', 'Transparent PNG output', 'Before/after comparison'],
  },
  {
    id: 'resize',
    name: 'Image Resizer',
    description: 'Resize to exact pixel dimensions or social media presets with aspect ratio lock.',
    icon: Maximize2,
    credits: 1,
    to: '/login',
    capabilities: ['Custom width & height', 'Aspect ratio lock', 'Social media presets'],
  },
  {
    id: 'compress',
    name: 'Image Compressor',
    description: 'Reduce file size significantly while preserving visual clarity.',
    icon: Minimize2,
    credits: 1,
    to: '/login',
    capabilities: ['Low / Medium / High presets', 'Quality slider (10–100%)', 'Size savings preview'],
  },
  {
    id: 'filter',
    name: 'Image Filters & Adjustments',
    description: 'Apply studio presets and fine-tune brightness, contrast, and saturation.',
    icon: SlidersHorizontal,
    credits: 1,
    to: '/login',
    capabilities: ['6 curated filter presets', 'Brightness, Contrast, Saturation', 'Live preview & reset'],
  },
  {
    id: 'convert',
    name: 'Image Format Converter',
    description: 'Convert seamlessly between JPG, PNG, WEBP, and AVIF formats.',
    icon: RefreshCw,
    credits: 1,
    to: '/login',
    capabilities: ['JPG, PNG, WEBP, AVIF', 'Transparency warnings', 'Instant download'],
  },
];

export const PRICING_PACKAGES = [
  {
    slug: 'free',
    name: 'Free',
    priceInr: 0,
    credits: 10,
    description: 'Try all 5 AI & cloud editing tools with 10 free credits on signup.',
    features: ['10 free credits (one-time)', 'Access to all 5 editing tools', 'Image history & downloads'],
    cta: 'Start Free',
    popular: false,
  },
  {
    slug: 'starter',
    name: 'Starter',
    priceInr: 99,
    credits: 100,
    description: 'Great for occasional creators and quick social media edits.',
    features: ['100 editing credits', '1 credit per processed image', 'One-time purchase (no subscription)'],
    cta: 'Buy Starter',
    popular: false,
  },
  {
    slug: 'pro',
    name: 'Pro',
    priceInr: 299,
    credits: 500,
    description: 'Best value for regular content creators and e-commerce sellers.',
    features: ['500 editing credits', '₹0.60 per credit', 'One-time purchase (no subscription)'],
    cta: 'Buy Pro',
    popular: true,
  },
  {
    slug: 'business',
    name: 'Business',
    priceInr: 699,
    credits: 1500,
    description: 'High-volume credit pack for teams, agencies, and power users.',
    features: ['1,500 editing credits', '₹0.47 per credit', 'One-time purchase (no subscription)'],
    cta: 'Buy Business',
    popular: false,
  },
];

export const FAQS = [
  {
    q: 'How do credits work?',
    a: 'Uploading, previewing, and downloading previously processed images cost 0 credits. Each applied operation (background removal, resize, compress, filter, or format conversion) costs 1 credit.',
  },
  {
    q: 'Do I get free credits when I sign up?',
    a: 'Yes! Every new account receives 10 free credits once upon signing in with Google.',
  },
  {
    q: 'Are there recurring monthly subscriptions?',
    a: 'No. For the MVP, all paid plans are one-time credit package purchases.',
  },
  {
    q: 'What happens if an image processing operation fails?',
    a: 'If a processing job fails due to an external API error or timeout, your 1 reserved credit is automatically refunded.',
  },
];
