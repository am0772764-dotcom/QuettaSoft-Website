import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePublicUpdates } from '../hooks/usePublicContent';
import { NotFoundPage } from './NotFoundPage';

export function UpdateDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [copied, setCopied] = useState(false);
  const { updates } = usePublicUpdates();

  const update = updates.find((u) => u.slug === slug && u.published);

  usePageMeta({
    title: update ? update.title : 'Update Not Found',
    description: update
      ? update.summary
      : 'Requested QuettaSoft announcement could not be found.',
  });

  if (!update) {
    return <NotFoundPage />;
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-[#F8FAFD] py-12 sm:py-16">
      <article className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          to="/updates"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6368] hover:text-[#4285F4] transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-[#4285F4]" />
          <span>Back to Updates</span>
        </Link>

        <div className="g-card mt-8 rounded-2xl p-6 sm:p-10">
          <header className="border-b border-[#DADCE0] pb-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6368]">
              <span className="font-semibold text-[#4285F4]">{update.category}</span>
              <span aria-hidden="true">·</span>
              <time className="tabular-nums">{update.publishDate}</time>
              {update.isSample && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Sample Notice</span>
                </>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
              {update.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#5F6368] sm:text-lg">
              {update.summary}
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleCopyLink}
                className="g-btn-secondary inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#188038]" />
                    <span className="text-[#188038]">Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5 text-[#4285F4]" />
                    <span>Copy Share Link</span>
                  </>
                )}
              </button>
            </div>
          </header>

          <div className="mt-8 space-y-5 text-base leading-relaxed text-[#202124]">
            {update.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
