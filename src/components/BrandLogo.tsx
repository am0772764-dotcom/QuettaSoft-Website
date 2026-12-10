interface BrandLogoProps {
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark' | 'auto';
}

/**
 * QuettaSoft brand lockup: "Quetta" in Deep Navy (#0A1931 / #FFFFFF on dark)
 * paired with "Soft" in Teal (#00C2A8).
 */
export function BrandLogo({
  showTagline = false,
  size = 'md',
  variant = 'auto',
}: BrandLogoProps) {
  const iconDimensions =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-11 w-11' : 'h-10 w-10';
  const titleClass =
    size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-2xl' : 'text-[22px]';

  const isDark = variant === 'dark';
  const isLight = variant === 'light';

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
          fill={isDark ? '#112545' : '#0A1931'}
          stroke={isDark ? '#1E3A63' : '#0A1931'}
          strokeWidth="1.5"
        />
        <path
          d="M24 12C17.373 12 12 17.373 12 24C12 30.627 17.373 36 24 36C27.1 36 29.92 34.82 32.04 32.89"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M35.1 28.5C35.68 27.1 36 25.58 36 24C36 17.373 30.627 12 24 12"
          stroke="#00C2A8"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M26 26L36 36"
          stroke="#00C2A8"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="3.2" fill="#00C2A8" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap ${titleClass} ${
            isDark
              ? 'text-white'
              : isLight
                ? 'text-[#0A1931]'
                : 'text-[#0A1931] dark:text-white'
          }`}
        >
          Quetta<span className="text-[#00C2A8]">Soft</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[11px] font-medium tracking-wide whitespace-nowrap ${
              isDark
                ? 'text-slate-300'
                : isLight
                  ? 'text-[#555555]'
                  : 'text-[#555555] dark:text-slate-400'
            }`}
          >
            Software Startup · Quetta, Pakistan
          </span>
        )}
      </span>
    </span>
  );
}
