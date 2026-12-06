import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { usePublicUpdates } from '../hooks/usePublicContent';

export function AnnouncementStrip() {
  const [dismissed, setDismissed] = useState(false);
  const { updates } = usePublicUpdates();

  const pinnedUpdate = updates.find((u) => u.published && u.pinned);
  if (!pinnedUpdate || dismissed) {
    return null;
  }

  return (
    <div className="border-b border-[#D2E3FC] bg-[#E8F0FE]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 text-xs sm:text-sm">
          <span className="shrink-0 font-semibold text-[#174EA6]">
            {pinnedUpdate.category}
          </span>
          <span className="text-[#5F6368]/60" aria-hidden="true">
            ·
          </span>
          <Link
            to={`/updates/${pinnedUpdate.slug}`}
            className="group inline-flex min-w-0 items-center gap-1.5 font-medium text-[#202124] hover:text-[#174EA6] transition-colors"
          >
            <span className="truncate">{pinnedUpdate.title}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#4285F4] transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#5F6368] hover:bg-[#D2E3FC]/60 hover:text-[#202124] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
