import { Badge } from '../../components/ui';

export default function LegalPage({ type = 'privacy' }) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
      <div className="space-y-3 border-b border-border pb-6">
        <Badge variant="warning">Draft — Pending Legal Review</Badge>
        <h1 className="text-3xl font-display font-bold text-primary-text">{title}</h1>
        <p className="text-xs text-muted-text">
          This document is a placeholder draft for MVP development and requires formal legal review before production release.
        </p>
      </div>

      <div className="space-y-4 text-sm text-secondary-text leading-relaxed">
        {isPrivacy ? (
          <>
            <p>
              imgpxlai collects only the account information provided through Google OAuth (name, email, and profile avatar) and the images you explicitly upload for processing.
            </p>
            <p>
              Uploaded and processed images are stored in Cloudinary, and metadata is stored in MongoDB Atlas. You may delete individual images or your entire account at any time.
            </p>
          </>
        ) : (
          <>
            <p>
              By using imgpxlai, you confirm that you own or have permission to edit the images you upload.
            </p>
            <p>
              Credits are consumed per applied image operation (1 credit each). Failed operations are automatically refunded to your account balance.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
