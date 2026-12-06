import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { UpdatePost } from '../types/content';

interface UpdateCardProps {
  update: UpdatePost;
}

export function UpdateCard({ update }: UpdateCardProps) {
  return (
    <article className="g-card g-card-hover group flex flex-col justify-between rounded-2xl p-6">
      <div>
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

        <h3 className="mt-3 text-lg font-semibold tracking-tight text-[#202124]">
          <Link
            to={`/updates/${update.slug}`}
            className="hover:text-[#4285F4] transition-colors"
          >
            {update.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[#5F6368]">
          {update.summary}
        </p>
      </div>

      <div className="mt-5 border-t border-[#DADCE0] pt-4">
        <Link
          to={`/updates/${update.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4285F4] hover:text-[#174EA6] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Read Update</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
