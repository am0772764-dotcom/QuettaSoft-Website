import { useEffect, useState } from 'react';
import { ArrowUp, Mail, MessageCircle, Sparkles, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_INFO } from '../data/siteContent';

const POPUP_DISMISSED_KEY = 'quettasoft_consult_popup_dismissed';

export function FloatingWidgets() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [showConsultPopup, setShowConsultPopup] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Only offer the optional consultation card after 12 seconds on landing page
  useEffect(() => {
    if (pathname !== '/') return;
    if (typeof window === 'undefined') return;
    if (window.sessionStorage.getItem(POPUP_DISMISSED_KEY)) return;

    const timer = window.setTimeout(() => {
      setShowConsultPopup(true);
    }, 12000);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  const dismissConsult = () => {
    setShowConsultPopup(false);
    window.sessionStorage.setItem(POPUP_DISMISSED_KEY, '1');
  };

  const goToQuote = () => {
    dismissConsult();
    if (pathname === '/') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#contact');
    }
  };

  return (
    <>
      {/* Bottom-left Delayed Consultation Banner */}
      <AnimatePresence>
        {showConsultPopup && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            role="dialog"
            aria-label="Free startup consultation"
            className="fixed bottom-5 left-4 z-30 max-w-xs rounded-2xl border border-[#00C2A8]/35 bg-[#0A1931] p-5 text-white shadow-2xl sm:left-6"
          >
            <button
              type="button"
              onClick={dismissConsult}
              aria-label="Dismiss consultation notice"
              className="absolute right-3 top-3 rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00C2A8]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Free Consultation</span>
            </div>
            <p className="mt-2 font-display text-base font-bold text-white">
              Have a software or website idea?
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Let&rsquo;s discuss it free! We&rsquo;ll send a 2-day design preview and honest PKR pricing—reply within 1 hour.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={goToQuote}
                className="qs-btn-teal flex-1 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                Free Discussion
              </button>
              <a
                href="mailto:am0772764@gmail.com"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/20 text-slate-200 hover:border-[#00C2A8] hover:text-[#00C2A8]"
                aria-label="Email am0772764@gmail.com"
              >
                <Mail className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-right Floating WhatsApp & Back-to-Top Controls */}
      <div className="fixed bottom-5 right-4 z-30 flex flex-col items-end gap-3 sm:right-6">
        {showBackToTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E9F0] bg-white text-[#0A1931] shadow-lg hover:border-[#00C2A8] hover:bg-[#00C2A8] hover:text-white transition-colors cursor-pointer dark:border-[#1E3354] dark:bg-[#0D1E38] dark:text-white"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        )}

        <div className="flex items-center gap-2.5">
          {showBubble && (
            <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-[#E5E9F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0A1931] shadow-lg dark:border-[#1E3354] dark:bg-[#0D1E38] dark:text-slate-100">
              <span>Hi! Email us at am0772764@gmail.com</span>
              <button
                type="button"
                onClick={() => setShowBubble(false)}
                aria-label="Close helper message"
                className="rounded-md p-0.5 text-[#555555] hover:text-[#0A1931] dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <a
            href={BRAND_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with QuettaSoft on WhatsApp"
            className="inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#00C2A8] text-white shadow-xl shadow-[#00C2A8]/35 hover:scale-105 hover:bg-[#0A1931] transition-all"
          >
            <MessageCircle className="h-6 w-6" />
          </a>
        </div>
      </div>
    </>
  );
}
