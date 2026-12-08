import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 2000;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Fast throttle-rev curve
      const eased = 1 - Math.pow(1 - progress, 2.2);
      setPercent(Math.round(eased * 100));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  const rpm = Math.round((percent / 100) * 14000);
  const isRedline = percent >= 72;

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {!exiting && (
        <motion.div
          key="preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden="true"
          className="fixed inset-0 z-50 flex flex-col justify-between p-gutter-lg md:p-gutter-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-md">
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-surface-variant dark:text-dark-on-surface-variant">
              IGNITION // MYSORE – BANGALORE
            </span>
            <button
              type="button"
              onClick={() => setExiting(true)}
              className="font-label text-label-md uppercase tracking-widest text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
            >
              Skip Intro
            </button>
          </div>

          <div className="flex flex-col items-center justify-center text-center gap-gutter-lg w-full max-w-xl mx-auto px-gutter-sm">
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: '100%', skewX: -8 }}
                animate={{ y: 0, skewX: 0 }}
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-display-xl-mobile md:text-display-xl uppercase tracking-tighter text-light-on-surface dark:text-dark-on-surface"
              >
                STREETWARS
              </motion.p>
            </div>

            {/* Miniature Café-Fighter Streetbike Racing Over Slim RPM Rail */}
            <div className="w-full max-w-sm mx-auto flex flex-col gap-gutter-xs" aria-hidden="true">
              <div className="relative w-full h-9 overflow-visible">
                {/* Running Miniature Bike + Curved Wind Arc + Micro Tire Sparks */}
                <div
                  className="absolute bottom-[2px] -translate-x-1/2 will-change-transform pointer-events-none"
                  style={{ left: `${Math.min(94, Math.max(6, percent))}%` }}
                >
                  <motion.div
                    animate={{
                      rotate: isRedline ? -5 : -2.5,
                    }}
                    transition={{
                      duration: 0.28,
                      ease: 'easeOut',
                    }}
                    className="relative flex items-end"
                  >
                    {/* Micro Neon Tire Sparks Kicking Behind Rear Wheel */}
                    <div className="relative -mr-1 mb-[1px] flex items-center gap-[2px]">
                      <motion.span
                        animate={{
                          x: [-2, -14],
                          y: [0, -3],
                          opacity: [0.95, 0],
                          scale: [1, 0.3],
                        }}
                        transition={{
                          duration: 0.24,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                        className="block w-[4px] h-[1.5px] bg-accent will-change-transform"
                      />
                      <motion.span
                        animate={{
                          x: [0, -10],
                          y: [0, -5],
                          opacity: [0.85, 0],
                          scale: [1, 0.2],
                        }}
                        transition={{
                          duration: 0.3,
                          delay: 0.1,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                        className="block w-[2.5px] h-[1.5px] bg-[#FFD600] will-change-transform"
                      />
                    </div>

                    {/* Miniature Cyber-Minimalist Café-Fighter Silhouette (44x22) */}
                    <svg
                      viewBox="0 0 56 28"
                      className="w-[44px] h-[22px] overflow-visible drop-shadow-[0_2px_6px_rgba(255,59,0,0.35)]"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Curved Aero Wind-Arc Over Helmet */}
                      <motion.path
                        d="M12 4.5C22 1 35 1.5 46 7.5"
                        stroke="#FF3B00"
                        strokeWidth="1.1"
                        strokeLinecap="round"
                        strokeDasharray="6 4"
                        animate={{
                          opacity: isRedline ? [0.4, 1, 0.4] : [0.2, 0.65, 0.2],
                          x: [1, -3, 1],
                        }}
                        transition={{
                          duration: 0.28,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />

                      {/* Rear Minimalist Wheel + Neon Rim */}
                      <g>
                        <circle
                          cx="12"
                          cy="21"
                          r="5.6"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        />
                        <circle
                          cx="12"
                          cy="21"
                          r="3.7"
                          stroke="#FF3B00"
                          strokeWidth="0.7"
                          strokeDasharray="4 1.5"
                        />
                        <motion.g
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.16, repeat: Infinity, ease: 'linear' }}
                          style={{ transformOrigin: '12px 21px' }}
                        >
                          <line x1="12" y1="17" x2="12" y2="25" stroke="currentColor" strokeWidth="0.8" />
                          <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="0.8" />
                        </motion.g>
                        <circle cx="12" cy="21" r="1" fill="#FF3B00" />
                      </g>

                      {/* Front Minimalist Wheel + Neon Rim */}
                      <g>
                        <circle
                          cx="43"
                          cy="21"
                          r="5.6"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        />
                        <circle
                          cx="43"
                          cy="21"
                          r="3.7"
                          stroke="#FF3B00"
                          strokeWidth="0.7"
                          strokeDasharray="4 1.5"
                        />
                        <motion.g
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.16, repeat: Infinity, ease: 'linear' }}
                          style={{ transformOrigin: '43px 21px' }}
                        >
                          <line x1="43" y1="17" x2="43" y2="25" stroke="currentColor" strokeWidth="0.8" />
                          <line x1="39" y1="21" x2="47" y2="21" stroke="currentColor" strokeWidth="0.8" />
                        </motion.g>
                        <circle cx="43" cy="21" r="1" fill="#FF3B00" />
                      </g>

                      {/* Naked Streetfighter Swingarm, Engine Block & USD Fork */}
                      <path
                        d="M12 21L23 18.5L26 14L17 16Z"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        strokeLinejoin="round"
                      />
                      <polygon
                        points="22,20 33,20 35,14 25,13"
                        fill="currentColor"
                        opacity="0.9"
                      />
                      <line
                        x1="34"
                        y1="9"
                        x2="43"
                        y2="21"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />

                      {/* Cropped Café Tail & Sculpted Laser-Accent Tank */}
                      <path
                        d="M10 12.5L20 13.5L27 10L36 10.5L35 14L23 14.5Z"
                        fill="#FF3B00"
                      />

                      {/* Round Retro-Modern LED Halo Ring Headlight */}
                      <circle
                        cx="40.5"
                        cy="11.5"
                        r="2.1"
                        stroke="#FFFFFF"
                        strokeWidth="1"
                      />
                      <circle cx="40.8" cy="11.5" r="0.8" fill="#FF3B00" />

                      {/* Compact Aggressive Streetfighter Rider */}
                      <path
                        d="M19 12.5C21 8.5 25.5 7 30.5 8.5L34.5 10.5L29 13Z"
                        fill="currentColor"
                      />
                      <path
                        d="M27.5 7.5C27.5 5.4 29.5 4.2 31.8 4.6C33.6 5 34.4 6.5 33.8 8.3L27.5 8.2Z"
                        fill="currentColor"
                      />
                      {/* Glowing Visor Slit */}
                      <line
                        x1="30.8"
                        y1="6.3"
                        x2="33.8"
                        y2="6.8"
                        stroke="#FF3B00"
                        strokeWidth="1"
                        strokeLinecap="round"
                      />
                    </svg>
                  </motion.div>
                </div>

                {/* Laser-Thin 2px RPM Rail Base */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full origin-left bg-gradient-to-r from-light-on-surface via-accent to-accent dark:from-dark-on-surface dark:via-accent dark:to-accent transition-transform duration-75 will-change-transform"
                    style={{ transform: `scaleX(${percent / 100})` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-gutter-md font-label text-label-lg tabular-nums">
              <span className={isRedline ? 'text-accent' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}>
                {rpm.toLocaleString()} RPM
              </span>
              <span className="text-accent">
                {String(percent).padStart(3, '0')}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-md">
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              STREETWARS INDIA // RIDER &amp; ANIME ARCHIVE
            </span>
            <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              WESTERN CUTS &amp; IMPACT GEAR
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
