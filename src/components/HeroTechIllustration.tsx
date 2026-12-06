import { Code2, Cpu, Database, GraduationCap } from 'lucide-react';

/**
 * Lightweight, high-clarity Google-inspired abstract technology visual
 * using subtle radial gradients, floating geometric shapes, and clean node architecture.
 */
export function HeroTechIllustration() {
  return (
    <div
      className="relative flex min-h-[340px] w-full items-center justify-center overflow-hidden rounded-3xl border border-[#DADCE0] bg-[#F8FAFD] p-6 sm:min-h-[410px] sm:p-8"
      aria-label="Abstract technology visual representing web engineering, AI automation, and digital learning"
    >
      {/* Subtle Google-inspired soft radial washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full opacity-70 blur-2xl"
        style={{
          background: 'radial-gradient(circle, #E8F0FE 0%, rgba(232,240,254,0) 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-12 h-64 w-64 rounded-full opacity-75 blur-2xl"
        style={{
          background: 'radial-gradient(circle, #E6F4EA 0%, rgba(230,244,234,0) 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-14 top-10 h-32 w-32 rounded-full opacity-60 blur-2xl"
        style={{
          background: 'radial-gradient(circle, #FEF7E0 0%, rgba(254,247,224,0) 75%)',
        }}
      />

      {/* Clean architectural SVG grid & geometric shapes */}
      <svg
        viewBox="0 0 480 380"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern id="heroDots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="#DADCE0" />
          </pattern>
        </defs>
        <rect width="480" height="380" fill="url(#heroDots)" opacity="0.65" />

        {/* Subtle connecting paths */}
        <path
          d="M95 110 C180 110, 210 190, 290 190"
          fill="none"
          stroke="#4285F4"
          strokeOpacity="0.28"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M110 270 C200 270, 230 190, 290 190"
          fill="none"
          stroke="#188038"
          strokeOpacity="0.28"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <path
          d="M290 190 C340 190, 355 115, 395 115"
          fill="none"
          stroke="#F9AB00"
          strokeOpacity="0.35"
          strokeWidth="2"
        />

        {/* Floating geometric accents */}
        <circle cx="408" cy="72" r="18" fill="#E8F0FE" stroke="#4285F4" strokeOpacity="0.35" strokeWidth="1.5" />
        <rect x="44" y="292" width="28" height="28" rx="8" fill="#FEF7E0" stroke="#F9AB00" strokeOpacity="0.45" strokeWidth="1.5" transform="rotate(-12 58 306)" />
        <circle cx="402" cy="304" r="11" fill="#FCE8E6" stroke="#D93025" strokeOpacity="0.35" strokeWidth="1.5" />
        <polygon points="82,48 98,74 66,74" fill="#E6F4EA" stroke="#188038" strokeOpacity="0.35" strokeWidth="1.5" />
      </svg>

      {/* Layered, spacious visual cards */}
      <div className="relative z-10 grid w-full max-w-[400px] gap-4">
        <div className="g-card animate-float-slow flex items-center gap-4 rounded-2xl p-4 sm:ml-6">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FE] text-[#4285F4]">
            <Code2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#202124]">Modern Web &amp; Cloud Systems</p>
            <p className="mt-0.5 text-xs text-[#5F6368]">Fast, responsive interfaces &amp; portals</p>
          </div>
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#4285F4]" aria-hidden="true" />
        </div>

        <div className="g-card flex items-center gap-4 rounded-2xl p-4 sm:mr-6">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EA] text-[#188038]">
            <Cpu className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#202124]">AI Integration &amp; Automation</p>
            <p className="mt-0.5 text-xs text-[#5F6368]">Smart workflows with server-side safety</p>
          </div>
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#188038]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:ml-4">
          <div className="g-card rounded-2xl p-3.5">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF7E0] text-[#B06000]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-[#202124]">Digital Learning</p>
            <p className="mt-0.5 text-[11px] text-[#5F6368]">5 Career Tracks</p>
          </div>

          <div className="g-card rounded-2xl p-3.5">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FCE8E6] text-[#D93025]">
              <Database className="h-4 w-4" />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-[#202124]">Data Systems</p>
            <p className="mt-0.5 text-[11px] text-[#5F6368]">Schools &amp; Business</p>
          </div>
        </div>
      </div>
    </div>
  );
}
