import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({
    title: 'Page Not Found',
    description: 'The requested page could not be found on QuettaSoft.',
    noIndex: true,
  });

  return (
    <div className="bg-[#F8FAFD]">
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="font-mono text-sm font-semibold tabular-nums text-[#4285F4]">
          404
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-4 text-base text-[#5F6368]">
          The page you requested may have moved or does not exist.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            to="/"
            className="g-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/courses"
            className="g-btn-secondary inline-flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-medium"
          >
            Browse Courses
          </Link>
        </div>
      </div>
    </div>
  );
}
