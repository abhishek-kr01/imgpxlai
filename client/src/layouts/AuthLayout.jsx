import Logo from '../components/shared/Logo';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-primary-bg text-primary-text px-4 py-12">
      <div className="mb-8">
        <Logo />
      </div>
      <div className="w-full max-w-md bg-card-bg border border-border rounded-lg p-6 sm:p-8 shadow-elevated">
        {children}
      </div>
    </div>
  );
}
