import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const MOBILE_LINKS = [
  { href: '#archival-index', label: 'Rider Kit Index' },
  { href: '#lookbook', label: 'Lookbook' },
  { href: '#manifesto', label: 'Armor Spec' },
  { href: '#newsletter', label: 'Night-Run Access' },
];

export function MobileNavDrawer({ isOpen, onClose }: MobileNavDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-start"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-nav-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E0E11]/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-full max-h-screen w-full max-w-xs bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border-r border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between"
          >
            <div>
              <header className="flex items-center justify-between pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
                <h2
                  id="mobile-nav-title"
                  className="font-label text-label-lg uppercase tracking-widest text-accent"
                >
                  STREETWARS
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation"
                  className="w-9 h-9 inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </header>

              <nav className="py-gutter-xl flex flex-col gap-gutter-lg">
                {MOBILE_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className="font-display text-headline-lg uppercase hover:text-accent transition-colors duration-state-change"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                DROP 04 // TARMAC ARMOR
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
