import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ClientInfoTopic } from './Footer';

interface ClientInfoModalProps {
  topic: ClientInfoTopic | null;
  onSelectTopic: (topic: ClientInfoTopic) => void;
  onClose: () => void;
}

const TOPICS: { id: ClientInfoTopic; label: string }[] = [
  { id: 'sizing', label: 'Sizing Spec' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'returns', label: 'Returns' },
];

export function ClientInfoModal({
  topic,
  onSelectTopic,
  onClose,
}: ClientInfoModalProps) {
  useEffect(() => {
    if (!topic) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [topic, onClose]);

  return (
    <AnimatePresence>
      {topic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="client-info-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0E0E11]/82 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl bg-light-surface-container/95 dark:bg-dark-surface-container/95 backdrop-blur-md text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-none p-gutter-lg"
          >
            <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <h2 id="client-info-title" className="font-title text-title-lg uppercase">
                  Client Dossier
                </h2>
                <p className="font-label text-label-sm uppercase text-accent">
                  DROP 04 // ARCHIVE SPECIFICATIONS
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close client specifications"
                className="w-9 h-9 inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <div className="flex flex-wrap gap-gutter-sm pt-gutter-md">
              {TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTopic(t.id)}
                  className={`px-gutter-md py-gutter-xs border font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change cursor-pointer ${
                    topic === t.id
                      ? 'border-accent bg-accent text-on-accent'
                      : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-accent'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="py-gutter-lg">
              {topic === 'sizing' && (
                <div className="flex flex-col gap-gutter-md">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Drop 04 riding cuts feature pre-curved sleeve reach and extra shoulder clearance for D3O® CE Level 2 inserts. Take your standard size for armor layering or size down for street-only fit.
                  </p>
                  <div className="overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                          <th className="p-gutter-sm font-label text-label-sm uppercase text-accent">Size</th>
                          <th className="p-gutter-sm font-label text-label-sm uppercase">Chest (cm)</th>
                          <th className="p-gutter-sm font-label text-label-sm uppercase">Length (cm)</th>
                          <th className="p-gutter-sm font-label text-label-sm uppercase">Shoulder (cm)</th>
                        </tr>
                      </thead>
                      <tbody className="font-label text-label-sm tabular-nums">
                        <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                          <td className="p-gutter-sm">S</td>
                          <td className="p-gutter-sm">122</td>
                          <td className="p-gutter-sm">66</td>
                          <td className="p-gutter-sm">58</td>
                        </tr>
                        <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                          <td className="p-gutter-sm">M</td>
                          <td className="p-gutter-sm">128</td>
                          <td className="p-gutter-sm">69</td>
                          <td className="p-gutter-sm">60</td>
                        </tr>
                        <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                          <td className="p-gutter-sm">L</td>
                          <td className="p-gutter-sm">134</td>
                          <td className="p-gutter-sm">72</td>
                          <td className="p-gutter-sm">62</td>
                        </tr>
                        <tr>
                          <td className="p-gutter-sm">XL</td>
                          <td className="p-gutter-sm">140</td>
                          <td className="p-gutter-sm">75</td>
                          <td className="p-gutter-sm">64</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {topic === 'shipping' && (
                <div className="flex flex-col gap-gutter-md">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    All Drop 04 garments dispatch within 24 hours from our Mysore – Bangalore hub at Hebbal 2nd Stage, Mayura Circle, Mysore, Karnataka 570016 via tracked Pan-India express courier.
                  </p>
                  <div className="flex flex-col gap-gutter-xs font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                    <span>· Complimentary Pan-India Express Dispatch on orders over ₹2,999</span>
                    <span>· Mysore &amp; Bengaluru Same-Day / Next-Day Rider Delivery</span>
                    <span>· Rest of India Courier: 2–5 business days via Bluedart / Delhivery</span>
                  </div>
                </div>
              )}

              {topic === 'returns' && (
                <div className="flex flex-col gap-gutter-md">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Unworn garments with intact numbered tags may be exchanged or returned within 14 days of delivery. Reach our Mysore desk directly for fast Pan-India pickup.
                  </p>
                  <div className="flex flex-col gap-gutter-xs font-label text-label-sm uppercase text-light-on-surface dark:text-dark-on-surface">
                    <span>· 14-Day Size Exchange &amp; Return Window across India</span>
                    <span>· Dispatch Studio: Hebbal 2nd Stage, Mayura Circle, Mysore — 570016</span>
                    <span>· Direct Support: +91 94493 99228 · iamstreetwars@gmail.com</span>
                  </div>
                </div>
              )}
            </div>

            <footer className="flex justify-end pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-lg py-gutter-sm bg-accent text-on-accent font-label text-label-md uppercase tracking-widest hover:opacity-90 transition-opacity cursor-pointer"
              >
                Close
              </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
