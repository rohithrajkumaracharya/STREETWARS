import { Menu, ShoppingBag } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { MagneticWrapper } from './MagneticButton';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenMobileNav: () => void;
}

export function Header({
  cartCount,
  onOpenCart,
  onOpenMobileNav,
}: HeaderProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-40 w-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container-lowest/85 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg h-14 flex items-center justify-between gap-gutter-md md:gap-8">
        {/* Mobile Menu Trigger & Brand */}
        <div className="flex items-center gap-gutter-md shrink-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-none border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>

          <a href="#top" className="flex items-center gap-gutter-sm group whitespace-nowrap shrink-0">
            <span className="font-headline text-headline-md uppercase tracking-tight text-light-on-surface dark:text-dark-on-surface group-hover:text-accent transition-colors duration-state-change">
              STREETWARS
            </span>
            <span className="hidden sm:inline font-label text-label-sm uppercase text-accent">
              DROP 04
            </span>
          </a>
        </div>

        {/* Desktop Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-gutter-xl">
          <a
            href="#archival-index"
            className="font-label text-label-lg uppercase tracking-widest text-light-on-surface dark:text-dark-on-surface hover:text-accent transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Archive
          </a>
          <a
            href="#lookbook"
            className="font-label text-label-lg uppercase tracking-widest text-light-on-surface dark:text-dark-on-surface hover:text-accent transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Lookbook
          </a>
          <a
            href="#manifesto"
            className="font-label text-label-lg uppercase tracking-widest text-light-on-surface dark:text-dark-on-surface hover:text-accent transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Armor
          </a>
          <a
            href="#newsletter"
            className="font-label text-label-lg uppercase tracking-widest text-light-on-surface dark:text-dark-on-surface hover:text-accent transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Access
          </a>
        </nav>

        {/* Bag Trigger */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <MagneticWrapper>
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-none bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md uppercase tracking-widest transition-colors duration-state-change hover:bg-accent hover:text-on-accent hover:border-accent whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>
                Bag (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 1.35 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block tabular-nums"
                >
                  {cartCount}
                </motion.span>
                )
              </span>
            </button>
          </MagneticWrapper>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="h-[2px] w-full bg-accent origin-left"
      />
    </header>
  );
}
