import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { ARMOR_ZONES, LOOKBOOK_FRAMES } from '../data/catalog';
import { SafeImage } from './SafeImage';

interface LookbookSectionProps {
  motionScale?: number;
}

export function LookbookSection({ motionScale = 1 }: LookbookSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [frameIdx, setFrameIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [activeZoneId, setActiveZoneId] = useState<string>(ARMOR_ZONES[0].id);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const leftParallaxY = useTransform(scrollYProgress, [0, 1], ['-5%', '6%']);

  const currentLook = LOOKBOOK_FRAMES[frameIdx];
  const activeZone = ARMOR_ZONES.find((z) => z.id === activeZoneId) || ARMOR_ZONES[0];
  const d = (sec: number) => sec / motionScale;

  const handlePrev = () => {
    setDirection(-1);
    setFrameIdx((prev) => (prev - 1 + LOOKBOOK_FRAMES.length) % LOOKBOOK_FRAMES.length);
  };

  const handleNext = () => {
    setDirection(1);
    setFrameIdx((prev) => (prev + 1) % LOOKBOOK_FRAMES.length);
  };

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-y border-light-outline-variant dark:border-dark-outline-variant py-section-sm md:py-section-lg overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left Tall Parallax Frame */}
        <div className="lg:col-span-4 max-w-sm lg:max-w-none mx-auto w-full">
          <div className="relative aspect-[4/5] overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-dark-surface-container">
            <motion.div
              style={{ y: leftParallaxY }}
              className="w-full h-[114%] -top-[7%] relative"
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentLook.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 28, skewX: direction * -3 }}
                  animate={{ opacity: 1, x: 0, skewX: 0 }}
                  exit={{ opacity: 0, x: -direction * 28 }}
                  transition={{ duration: d(0.32), ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full"
                >
                  <SafeImage
                    src={currentLook.img}
                    alt={currentLook.alt}
                    fallbackLabel={currentLook.location}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <div className="absolute bottom-gutter-md left-gutter-md right-gutter-md p-gutter-sm bg-dark-surface-container-lowest/85 backdrop-blur-md border border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm uppercase text-dark-on-surface truncate">
                {currentLook.location}
              </span>
              <div className="flex items-center gap-gutter-xs shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous lookbook frame"
                  className="w-7 h-7 inline-flex items-center justify-center border border-dark-outline-variant text-dark-on-surface hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="font-label text-label-sm tabular-nums text-accent">
                  {currentLook.index}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next lookbook frame"
                  className="w-7 h-7 inline-flex items-center justify-center border border-dark-outline-variant text-dark-on-surface hover:border-accent hover:text-accent transition-colors duration-state-change cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Asymmetrical Manifesto + Interactive Armor Blueprint */}
        <div id="manifesto" className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: d(0.5), ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-gutter-sm max-w-prose"
          >
            <span className="font-label text-label-sm uppercase tracking-widest text-accent">
              02 // GARMENT ARCHITECTURE
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg uppercase text-light-on-surface dark:text-dark-on-surface text-balance">
              BUILT FOR INDIAN HIGHWAYS &amp; STREET CULTURE
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Engineered between Mysore and Bengaluru for riders, skaters, and anime streetwear fans across India. Drop 04 brings oversized Western-fit tees, aramid-lined hoodies, Kevlar® riding trousers, custom printed graphics, and stoneware mugs.
            </p>
          </motion.div>

          {/* Interactive Rider Gear Schematic */}
          <div className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low grid grid-cols-1 md:grid-cols-12 overflow-hidden">
            {/* Blueprint Graphic + Hotspots */}
            <div className="md:col-span-6 relative aspect-[4/3] md:aspect-auto md:min-h-[300px] bg-dark-surface-container-lowest border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center p-gutter-md overflow-hidden">
              {/* Subtle Architectural Technical Grid */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #2A303C 1px, transparent 1px), linear-gradient(to bottom, #2A303C 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />

              {/* Custom Rider Kit Vector Schematic */}
              <svg
                viewBox="0 0 200 220"
                className="relative z-10 w-full max-w-[200px] h-auto text-dark-on-surface-variant"
                fill="none"
                aria-hidden="true"
              >
                {/* Hoodie Silhouette */}
                <path
                  d="M78 24 C84 8 116 8 122 24 L156 42 L172 96 L148 104 L138 64 L138 118 L62 118 L62 64 L52 104 L28 96 L44 42 Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                {/* Hood Seam & Reflective Chest Chevron */}
                <path d="M84 24 L100 34 L116 24 M62 64 L100 78 L138 64" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" />
                {/* Elbow Armor Pads */}
                <path d="M40 68 L56 64 L52 86 L34 86 Z" stroke="var(--sw-accent)" strokeWidth="1.4" />
                <path d="M160 68 L144 64 L148 86 L166 86 Z" stroke="var(--sw-accent)" strokeWidth="1.4" />
                {/* Trousers Silhouette */}
                <path
                  d="M64 124 L136 124 L144 204 L112 204 L100 156 L88 204 L56 204 Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                {/* Accordion Knee Panels */}
                <path d="M62 164 L88 164 M62 170 L88 170 M61 176 L88 176" stroke="var(--sw-accent)" strokeWidth="1.2" />
                <path d="M112 164 L138 164 M112 170 L139 170 M112 176 L139 176" stroke="var(--sw-accent)" strokeWidth="1.2" />
              </svg>

              {/* Interactive Zone Hotspots */}
              {ARMOR_ZONES.map((zone, idx) => {
                const isSelected = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    aria-label={`Inspect ${zone.title}`}
                    style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                    className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center font-label text-label-sm tabular-nums border transition-all duration-state-change cursor-pointer ${
                      isSelected
                        ? 'bg-accent text-on-accent border-accent scale-110'
                        : 'bg-dark-surface-container-lowest/90 text-dark-on-surface border-dark-outline-variant hover:border-accent hover:text-accent'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Active Zone Spec Readout */}
            <div className="md:col-span-6 p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-wrap gap-gutter-xs">
                {ARMOR_ZONES.map((zone, idx) => {
                  const isSelected = zone.id === activeZoneId;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setActiveZoneId(zone.id)}
                      className={`px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase tabular-nums transition-colors duration-state-change cursor-pointer ${
                        isSelected
                          ? 'border-accent bg-accent text-on-accent'
                          : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-accent'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeZone.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: d(0.22), ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col gap-gutter-sm"
                >
                  <span className="font-label text-label-sm uppercase tracking-widest text-accent">
                    {activeZone.code}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {activeZone.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {activeZone.detail}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-xs text-light-on-surface dark:text-dark-on-surface">
                <ShieldCheck className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-wider">
                  {activeZone.rating}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
