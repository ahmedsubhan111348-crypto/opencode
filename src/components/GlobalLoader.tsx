import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface GlobalLoaderProps {
  visible: boolean;
  progress: number;
  mode: 'initial' | 'route';
}

export function GlobalLoader({ visible, progress, mode }: GlobalLoaderProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-busy="true"
          aria-label="Loading ZeroG Estates"
          initial={{ opacity: mode === 'initial' ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.1 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#05060a]/88 backdrop-blur-[26px]"
        >
          <div className="relative flex flex-col items-center">
            {/* 70px glowing bouncing orb (34px bounce, 1.1s alternate) */}
            <div className="relative flex h-36 w-36 flex-col items-center justify-end pb-3">
              <div className="loader-orb mb-4" />
              <div className="loader-orb-shadow" />
            </div>

            {/* Soft white brand name */}
            <p className="mt-2 font-display text-[15px] font-extrabold tracking-[0.26em] text-[#eef1ff]">
              ZERO G ESTATES
            </p>
            <p className="mt-1.5 text-xs font-medium text-[#9aa3c7]">
              {mode === 'initial' ? 'Gujranwala · Dark Luxury Real Estate' : 'Entering space'}
            </p>

            {/* Thin 160px progress bar */}
            <div className="mt-5 h-[3px] w-[160px] overflow-hidden rounded-full bg-white/12">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(120deg, #3b6cff, #22d3ee)',
                  transformOrigin: 'left center',
                }}
                initial={{ scaleX: 0.08 }}
                animate={{ scaleX: Math.max(0.08, Math.min(1, progress / 100)) }}
                transition={{ duration: shouldReduceMotion ? 0.05 : 0.24, ease: 'easeOut' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
