import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';

interface FastTargetPopupProps {
  routeKey: string;
  loaderActive: boolean;
  formBusy: boolean;
}

const DISPLAY_DURATION_MS = 4800;
const PERIODIC_INTERVAL_MS = 45000;

function isUserTypingInForm(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if ((el as HTMLElement).isContentEditable) return true;
  return false;
}

export function FastTargetPopup({
  routeKey,
  loaderActive,
  formBusy,
}: FastTargetPopupProps) {
  const shouldReduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const hideTimerRef = useRef<number | null>(null);
  const lastShownRef = useRef<number>(0);
  const hasShownInitialRef = useRef(false);
  const prevRouteRef = useRef<string>(routeKey);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(
    (delayMs = DISPLAY_DURATION_MS) => {
      clearHideTimer();
      hideTimerRef.current = window.setTimeout(() => {
        setOpen(false);
      }, delayMs);
    },
    [clearHideTimer]
  );

  const triggerPopup = useCallback(
    (force = false) => {
      if (formBusy || isUserTypingInForm()) return;
      const now = Date.now();
      if (!force && now - lastShownRef.current < 8000) return;
      lastShownRef.current = now;
      setOpen(true);
      scheduleHide(DISPLAY_DURATION_MS);
    },
    [formBusy, scheduleHide]
  );

  useEffect(() => {
    if (formBusy && open) {
      clearHideTimer();
      setOpen(false);
    }
  }, [formBusy, open, clearHideTimer]);

  useEffect(() => {
    if (loaderActive || hasShownInitialRef.current) return;
    hasShownInitialRef.current = true;
    const t = window.setTimeout(() => {
      triggerPopup(true);
    }, 450);
    return () => window.clearTimeout(t);
  }, [loaderActive, triggerPopup]);

  useEffect(() => {
    if (prevRouteRef.current === routeKey) return;
    prevRouteRef.current = routeKey;
    if (!hasShownInitialRef.current) return;
    const t = window.setTimeout(() => {
      triggerPopup(true);
    }, 950);
    return () => window.clearTimeout(t);
  }, [routeKey, triggerPopup]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (
        !loaderActive &&
        !formBusy &&
        !isUserTypingInForm() &&
        document.visibilityState === 'visible'
      ) {
        triggerPopup(false);
      }
    }, PERIODIC_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [loaderActive, formBusy, triggerPopup]);

  useEffect(() => {
    if (!open) return;
    if (hovered) {
      clearHideTimer();
    } else {
      scheduleHide(2600);
    }
  }, [hovered, open, clearHideTimer, scheduleHide]);

  useEffect(() => () => clearHideTimer(), [clearHideTimer]);

  const handleClose = () => {
    clearHideTimer();
    setOpen(false);
  };

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-3 right-3 left-3 z-50 flex justify-end sm:bottom-5 sm:right-5 sm:left-auto"
    >
      <AnimatePresence>
        {open && (
          <motion.aside
            role="complementary"
            aria-label="Website creator credit — Fast Target Co"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.94 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.96 }
            }
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="pointer-events-auto relative w-full max-w-[360px]"
          >
            {/* Electric-blue & cyan ambient aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 -z-10 rounded-[30px] bg-gradient-to-br from-[#3b6cff]/40 via-[#22d3ee]/28 to-[#8a7dff]/30 blur-2xl"
            />

            {/* Animated glowing conic border frame */}
            <div className="ft-glow-ring rounded-[24px] shadow-[0_28px_64px_-16px_rgba(0,0,0,0.85),0_0_38px_rgba(59,108,255,0.3)]">
              <div className="relative overflow-hidden rounded-[22.5px] bg-[#070d24]/92 px-4 py-3.5 backdrop-blur-2xl sm:p-4">
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close Fast Target Co popup"
                  className="absolute top-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#9aa3c7] hover:bg-white/10 hover:text-[#eef1ff] transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                <div className="flex items-start gap-3.5 pr-6 text-left">
                  <div
                    className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#3b6cff] to-[#22d3ee] text-white shadow-[0_10px_24px_-6px_rgba(59,108,255,0.75)] ${
                      shouldReduceMotion ? '' : 'listing-float'
                    }`}
                  >
                    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="h-6 w-6">
                      <circle
                        cx="14"
                        cy="14"
                        r="9.5"
                        stroke="rgba(255,255,255,0.42)"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M9 11h10M9 15h6.5M16 11v9"
                        stroke="#FFFFFF"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="19.5" cy="18.5" r="2" fill="#e6ecff" />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#22d3ee]">
                      THIS WEBSITE IS POWERED BY
                    </p>
                    <p className="mt-0.5 font-display text-[15px] font-extrabold leading-tight tracking-tight text-[#eef1ff]">
                      FAST TARGET CO
                    </p>
                    <p className="mt-1 text-[11.5px] font-semibold leading-snug text-[#eef1ff]/90">
                      Proudly Designed &amp; Developed by Fast Target Co
                    </p>
                    <p className="hidden sm:block mt-0.5 text-[11px] leading-relaxed text-[#9aa3c7]">
                      Creative Digital Experiences. Powerful Online Presence.
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                  <span className="hidden sm:inline text-[10.5px] font-medium text-[#9aa3c7] truncate">
                    Designed with Innovation. Built for Growth.
                  </span>
                  <a
                    href="https://fasttargetco.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary-zerog group ml-auto inline-flex h-8 items-center gap-1 px-3.5 text-[11.5px] whitespace-nowrap shrink-0"
                  >
                    <span>Visit Fast Target Co</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>

                {!hovered && !shouldReduceMotion && (
                  <motion.div
                    key={lastShownRef.current}
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: DISPLAY_DURATION_MS / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'left center' }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#3b6cff] via-[#22d3ee] to-[#8a7dff]"
                  />
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
