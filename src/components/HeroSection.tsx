import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { HERO_MEDIA } from '../data/catalog';
import { SafeImage } from './SafeImage';
import { MagneticWrapper } from './MagneticButton';

interface HeroSectionProps {
  motionScale?: number;
}

export function HeroSection({ motionScale = 1 }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.06, 1]);
  const d = (sec: number) => sec / motionScale;

  return (
    <section
      ref={heroRef}
      className="relative w-full min-h-[460px] lg:min-h-[540px] flex items-end overflow-hidden bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 w-full h-full will-change-transform"
      >
        <SafeImage
          src={HERO_MEDIA.src}
          alt={HERO_MEDIA.alt}
          fallbackLabel="TARMAC ARMOR // DROP 04"
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      {/* Architectural Asphalt Scrim for Guaranteed Contrast */}
      <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-lowest via-dark-surface-container-lowest/75 to-dark-surface-container-lowest/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-dark-surface-container-lowest/92 via-dark-surface-container-lowest/50 to-transparent" />

      <div className="relative z-10 max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg py-section-sm md:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-end">
        <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
          <motion.div
            initial={{ opacity: 0, x: -24, skewX: -8 }}
            animate={{ opacity: 1, x: 0, skewX: 0 }}
            transition={{ duration: d(0.42), ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-gutter-sm"
          >
            <motion.span
              animate={{ scale: [1, 1.35, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-block w-2 h-2 bg-accent"
              aria-hidden="true"
            />
            <span className="font-label text-label-md uppercase tracking-widest text-accent">
              MYSORE – BANGALORE // INDIA EDITION
            </span>
          </motion.div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: '100%', skewX: -6 }}
              animate={{ y: 0, skewX: 0 }}
              transition={{ duration: d(0.55), delay: d(0.06), ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-display-xl-mobile md:text-display-xl uppercase text-dark-on-surface text-balance"
            >
              TARMAC ARMOR
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: d(0.5), delay: d(0.14), ease: [0.16, 1, 0.3, 1] }}
            className="font-body text-body-md md:text-body-lg text-dark-on-surface-variant max-w-xl text-pretty"
          >
            Built in Mysore for India&apos;s rider crews and streetwear heads—heavyweight Western-cut tees, Kevlar®-lined hoodies, riding trousers, custom anime/street prints, and garage stoneware mugs.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: d(0.5), delay: d(0.2), ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm"
          >
            <MagneticWrapper>
              <a
                href="#archival-index"
                className="group relative overflow-hidden inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-none bg-accent text-on-accent font-label text-label-md uppercase tracking-widest transition-transform duration-state-change ease-state-change hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent whitespace-nowrap shrink-0"
              >
                <span className="relative z-10">Shop Merch</span>
                <ArrowDown className="relative z-10 w-4 h-4 transition-transform duration-state-change group-hover:translate-y-0.5" aria-hidden="true" />
              </a>
            </MagneticWrapper>

            <MagneticWrapper>
              <a
                href="#coming-soon"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-none border border-dark-outline-variant bg-dark-surface-container-lowest/75 backdrop-blur-md text-dark-on-surface font-label text-label-md uppercase tracking-widest transition-colors duration-state-change hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
              >
                <span>Coming Soon</span>
              </a>
            </MagneticWrapper>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: d(0.5), delay: d(0.22), ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-4 hidden lg:flex flex-col items-end text-right gap-gutter-xs"
        >
          <span className="font-label text-label-sm uppercase text-dark-on-surface-variant">
            INDIA DISPATCH
          </span>
          <span className="font-headline text-headline-lg tabular-nums text-dark-on-surface">
            MYSORE – BLR
          </span>
          <span className="font-label text-label-sm uppercase text-accent">
            250 NUMBERED UNITS
          </span>
        </motion.div>
      </div>
    </section>
  );
}
