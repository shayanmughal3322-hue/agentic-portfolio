import { ArrowLeft, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cloud text-ink dark:bg-navy dark:text-cloud">
      <SeoHead title="Page Not Found — SHANO NEXORA AI" description="The requested page could not be found." />
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-24 ai-grid-bg">
        <div className="glass-card max-w-lg w-full p-10 text-center">
          <p className="text-6xl font-bold text-brand-gradient">404</p>
          <h1 className="mt-4 text-2xl font-bold text-navy dark:text-cloud">Page Not Found</h1>
          <p className="mt-2.5 text-sm text-ink/70 dark:text-cloud/70 leading-relaxed">
            The page you are looking for doesn&apos;t exist or may have been moved.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">
              <Home className="h-4 w-4" />
              Back to Home
            </Link>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="btn-secondary"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
