import { Badge } from '../../components/ui';
import { usePageMeta } from '../../hooks/usePageMeta';

const LEGAL_COPY = {
  privacy: {
    title: 'Privacy Policy',
    path: '/privacy',
    description: 'Draft Privacy Policy for imgpxlai covering Google OAuth, Cloudinary storage, and ClearBackdrop processing.',
    paragraphs: [
      'imgpxlai collects only the account information provided through Google OAuth (name, email, and profile avatar) and the images you explicitly upload for processing.',
      'Uploaded and processed images are stored in Cloudinary with authenticated delivery, and metadata is stored in MongoDB Atlas. AI background removal is processed via ClearBackdrop. You may delete individual images or your entire account at any time.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    path: '/terms',
    description: 'Draft Terms of Service for imgpxlai image editing SaaS.',
    paragraphs: [
      'By using imgpxlai, you confirm that you own or have permission to edit the images you upload.',
      'Credits are consumed per applied image operation (1 credit each). Failed operations are automatically refunded to your account balance.',
    ],
  },
  refund: {
    title: 'Refund Policy',
    path: '/refund-policy',
    description: 'Draft Refund Policy for imgpxlai one-time credit packages.',
    paragraphs: [
      'Payments are currently processed in Razorpay Test Mode for MVP evaluation; no real commercial charges are collected.',
      'If an image processing operation fails due to a provider or system error, the 1 reserved credit is automatically refunded to your account balance.',
    ],
  },
};

export default function LegalPage({ type = 'privacy' }) {
  const content = LEGAL_COPY[type] || LEGAL_COPY.privacy;

  usePageMeta({
    title: `${content.title} — imgpxlai`,
    description: content.description,
    path: content.path,
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
      <div className="space-y-3 border-b border-border pb-6">
        <Badge variant="warning">Draft — Pending Legal Review</Badge>
        <h1 className="text-3xl font-display font-bold text-primary-text">{content.title}</h1>
        <p className="text-xs text-muted-text">
          This document is a placeholder draft for MVP development and requires formal legal review before production release.
        </p>
      </div>

      <div className="space-y-4 text-sm text-secondary-text leading-relaxed">
        {content.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </div>
  );
}
