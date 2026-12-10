import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({
    title: 'Oops! Page Not Found | QuettaSoft',
    description: 'The page you are looking for could not be found on QuettaSoft.',
    noIndex: true,
  });

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-[#F4F6F8] px-4 py-20 dark:bg-[#06101F]">
      <div className="qs-card w-full max-w-xl rounded-3xl p-8 text-center sm:p-12">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00C2A8]/15 text-[#00C2A8]">
          <Compass className="h-8 w-8" />
        </div>

        <p className="mt-5 font-mono text-sm font-bold tracking-widest text-[#00C2A8]">
          ERROR 404
        </p>

        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0A1931] sm:text-4xl dark:text-white">
          Oops! Page Not Found
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#555555] dark:text-slate-300">
          The page you tried to open may have moved or doesn&apos;t exist. Let&apos;s
          take you back to QuettaSoft&apos;s homepage.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="qs-btn-teal inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/#contact"
            className="qs-btn-outline inline-flex min-h-[46px] items-center rounded-xl px-6 py-2.5 text-sm font-semibold"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
