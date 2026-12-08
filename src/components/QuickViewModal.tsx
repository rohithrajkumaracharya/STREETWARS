import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Product } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAcquire: (productId: string, size: string, printOption?: string) => void;
}

export function QuickViewModal({
  product,
  onClose,
  onAcquire,
}: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedPrint, setSelectedPrint] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.defaultSize);
      setSelectedPrint(product.printOptions?.[0]);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qv-modal-title"
          aria-describedby="qv-modal-desc"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#07080A]/82 backdrop-blur-sm"
          />

          {/* Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-light-surface-container/95 dark:bg-dark-surface-container/95 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-none p-gutter-lg"
          >
            <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <h2 id="qv-modal-title" className="font-title text-title-lg">
                  {product.name}
                </h2>
                <p id="qv-modal-desc" className="font-label text-label-md text-accent">
                  {product.sku}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick view"
                className="w-9 h-9 inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <div className="py-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start">
              <div className="aspect-[3/4] bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                <SafeImage
                  src={product.frontImg}
                  alt={product.frontAlt}
                  fallbackLabel={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex flex-col gap-gutter-md">
                <span className="font-label text-label-lg tabular-nums text-accent">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {product.fullDesc}
                </p>

                <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                    {product.fabricSpec}
                  </span>
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {product.editionNote}
                  </span>
                </div>

                {/* Rider Construction / Hardware Specs */}
                <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {product.category === 'mugs' ? 'Hardware Specs' : 'Protection Specs'}
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    {product.riderSpecs.map((spec) => (
                      <div
                        key={spec}
                        className="flex items-center gap-gutter-xs font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom Print Graphic Option (for Custom Printed Tees & Hoodies) */}
                {product.printOptions && product.printOptions.length > 0 && (
                  <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Select Custom Print
                    </span>
                    <div className="flex flex-wrap gap-gutter-xs">
                      {product.printOptions.map((option) => {
                        const active = selectedPrint === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setSelectedPrint(option)}
                            className={`px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase transition-colors duration-state-change cursor-pointer ${
                              active
                                ? 'border-accent bg-accent text-on-accent'
                                : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {product.category === 'mugs' ? 'Select Capacity' : 'Select Size'}
                  </span>
                  <div className="flex flex-wrap gap-gutter-sm">
                    {product.sizes.map((size) => {
                      const isSelected = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-gutter-md py-gutter-xs border font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                            isSelected
                              ? 'border-accent bg-accent text-on-accent'
                              : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-accent'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md uppercase hover:border-accent transition-colors duration-state-change cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onAcquire(product.id, selectedSize, selectedPrint)}
                className="px-gutter-lg py-gutter-sm bg-accent text-on-accent font-label text-label-md uppercase tracking-widest hover:opacity-90 transition-opacity cursor-pointer"
              >
                Acquire Gear
              </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
