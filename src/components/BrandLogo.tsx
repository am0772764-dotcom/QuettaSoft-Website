interface BrandLogoProps {
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * QuettaSoft brand lockup preserving the original stylized Q emblem and wordmark proportions
 * adapted cleanly for crisp light surfaces in the official Google-inspired colour palette.
 */
export function BrandLogo({ showTagline = false, size = 'md' }: BrandLogoProps) {
  const iconDimensions =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimensions} shrink-0`}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="12"
          fill="#E8F0FE"
          stroke="#D2E3FC"
          strokeWidth="1.5"
        />
        <path
          d="M24 11.5C17.096 11.5 11.5 17.096 11.5 24C11.5 30.904 17.096 36.5 24 36.5C27.27 36.5 30.247 35.244 32.475 33.19"
          stroke="#4285F4"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M35.58 28.8C36.17 27.31 36.5 25.69 36.5 24C36.5 17.096 30.904 11.5 24 11.5"
          stroke="#188038"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path
          d="M25.5 25.5L36.5 36.5"
          stroke="#174EA6"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="3.4" fill="#F9AB00" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight text-[#202124] whitespace-nowrap ${titleClass}`}
        >
          Quetta<span className="text-[#4285F4]">Soft</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium tracking-wide text-[#5F6368] whitespace-nowrap">
            AI Enabled · Smart Digital Solutions
          </span>
        )}
      </span>
    </span>
  );
}
