import type { CSSProperties } from 'react';

const TICKER_ITEMS = [
  'STREETWARS INDIA // MYSORE – BANGALORE CORRIDOR',
  'WESTERN CUTS · RIDER ARMOR · ANIME & YOUTH CUSTOM PRINTS',
  'T-SHIRTS · HOODIES · TROUSERS · CUSTOM PRINTS · MUGS',
  'FREE PAN-INDIA EXPRESS DISPATCH OVER ₹2,999',
];

interface MarqueeTickerProps {
  paused?: boolean;
  motionScale?: number;
}

export function MarqueeTicker({
  paused = false,
  motionScale = 1,
}: MarqueeTickerProps) {
  const durationSec = Math.round(24 / motionScale);

  return (
    <div className="w-full bg-accent text-on-accent border-b border-light-outline-variant dark:border-dark-outline-variant overflow-hidden py-gutter-sm">
      <div
        className="marquee-track flex items-center gap-gutter-xl"
        data-paused={paused ? 'true' : 'false'}
        style={{ '--marquee-duration': `${durationSec}s` } as CSSProperties}
      >
        {[0, 1].map((dupIndex) => (
          <div key={dupIndex} className="flex items-center gap-gutter-xl" aria-hidden={dupIndex === 1}>
            {TICKER_ITEMS.map((item) => (
              <div key={`${dupIndex}-${item}`} className="flex items-center gap-gutter-xl">
                <span className="font-label text-label-lg uppercase tracking-widest whitespace-nowrap">
                  {item}
                </span>
                <span className="font-label text-label-lg uppercase tracking-widest whitespace-nowrap">
                  •
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
