import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, Plus, Shuffle, ThumbsUp } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  DROP_RECOMMENDATIONS,
  POSTER_MEDIA,
  type DropRecommendation,
  type RecommendationGenre,
} from '../data/catalog';
import { SafeImage } from './SafeImage';

interface ComingSoonPosterProps {
  motionScale?: number;
}

const GENRE_FILTERS: { id: RecommendationGenre; label: string }[] = [
  { id: 'all', label: 'All Vibes' },
  { id: 'anime', label: 'Anime' },
  { id: 'movie', label: 'Movies' },
  { id: 'meme', label: 'Trends & Memes' },
];

const MERCH_FORMAT_OPTIONS: DropRecommendation['suggestedMerch'][] = [
  'T-Shirt',
  'Hoodie',
  'Printed Mug',
];

const STORAGE_KEY_VOTED = 'streetwars_recommended_ids_v1';
const STORAGE_KEY_CUSTOM = 'streetwars_custom_recommendations_v1';

function pickRandomIds(
  pool: DropRecommendation[],
  count: number,
  excludeIds: string[] = []
): string[] {
  const candidates = pool.filter((item) => !excludeIds.includes(item.id));
  const source = candidates.length >= count ? candidates : pool;
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((item) => item.id);
}

export function ComingSoonPoster({ motionScale = 1 }: ComingSoonPosterProps) {
  const posterRef = useRef<HTMLElement>(null);

  const [recommendations, setRecommendations] = useState<DropRecommendation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CUSTOM);
      if (saved) {
        const parsed = JSON.parse(saved) as DropRecommendation[];
        if (Array.isArray(parsed)) return [...parsed, ...DROP_RECOMMENDATIONS];
      }
    } catch {
      // Ignore storage errors
    }
    return DROP_RECOMMENDATIONS;
  });

  const [votedIds, setVotedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VOTED);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [activeGenre, setActiveGenre] = useState<RecommendationGenre>('all');
  const [displayedIds, setDisplayedIds] = useState<string[]>(() =>
    pickRandomIds(DROP_RECOMMENDATIONS, 3)
  );
  const [selectedId, setSelectedId] = useState<string>(displayedIds[0] || DROP_RECOMMENDATIONS[0].id);
  const [preferredMerch, setPreferredMerch] = useState<DropRecommendation['suggestedMerch']>('Hoodie');
  const [shuffleCount, setShuffleCount] = useState(0);

  // Custom user submission state
  const [customTitle, setCustomTitle] = useState('');
  const [customGenre, setCustomGenre] = useState<Exclude<RecommendationGenre, 'all'>>('anime');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VOTED, JSON.stringify(votedIds));
    } catch {
      // Ignore storage errors
    }
  }, [votedIds]);

  const filteredPool = useMemo(() => {
    if (activeGenre === 'all') return recommendations;
    return recommendations.filter((item) => item.genre === activeGenre);
  }, [activeGenre, recommendations]);

  const displayedItems = useMemo(() => {
    const matched = displayedIds
      .map((id) => filteredPool.find((item) => item.id === id))
      .filter((item): item is DropRecommendation => Boolean(item));
    if (matched.length > 0) return matched;
    return filteredPool.slice(0, 3);
  }, [displayedIds, filteredPool]);

  const selectedItem =
    displayedItems.find((item) => item.id === selectedId) || displayedItems[0];

  useEffect(() => {
    if (selectedItem) {
      setPreferredMerch(selectedItem.suggestedMerch);
    }
  }, [selectedItem]);

  const { scrollYProgress } = useScroll({
    target: posterRef,
    offset: ['start end', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['-6%', '8%']);
  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.03, 1.08]);

  const d = (sec: number) => sec / motionScale;

  const handleGenreChange = (genre: RecommendationGenre) => {
    setActiveGenre(genre);
    const pool =
      genre === 'all'
        ? recommendations
        : recommendations.filter((item) => item.genre === genre);
    const nextIds = pickRandomIds(pool, 3);
    setDisplayedIds(nextIds);
    if (nextIds[0]) setSelectedId(nextIds[0]);
    setShuffleCount((c) => c + 1);
  };

  const handleShuffle = () => {
    const nextIds = pickRandomIds(filteredPool, 3, displayedIds);
    setDisplayedIds(nextIds);
    if (nextIds[0]) setSelectedId(nextIds[0]);
    setShuffleCount((c) => c + 1);
  };

  const handleToggleRecommend = (item: DropRecommendation) => {
    const alreadyVoted = votedIds.includes(item.id);
    if (alreadyVoted) {
      setVotedIds((prev) => prev.filter((id) => id !== item.id));
      setRecommendations((prev) =>
        prev.map((rec) =>
          rec.id === item.id ? { ...rec, votes: Math.max(0, rec.votes - 1) } : rec
        )
      );
    } else {
      setVotedIds((prev) => [...prev, item.id]);
      setRecommendations((prev) =>
        prev.map((rec) =>
          rec.id === item.id
            ? { ...rec, votes: rec.votes + 1, suggestedMerch: preferredMerch }
            : rec
        )
      );
      setSubmittedMessage(
        `RECOMMENDED "${item.title.toUpperCase()}" FOR NEXT ${preferredMerch.toUpperCase()} DROP`
      );
    }
  };

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = customTitle.trim();
    if (!cleaned) return;

    const newRec: DropRecommendation = {
      id: `custom-${Date.now()}`,
      genre: customGenre,
      genreLabel:
        customGenre === 'anime'
          ? 'Trending Anime'
          : customGenre === 'movie'
            ? 'Movie Sensation'
            : 'Social & Meme',
      title: cleaned,
      vibe: `Community request for custom ${preferredMerch.toLowerCase()} graphic print`,
      suggestedMerch: preferredMerch,
      votes: 1,
    };

    setRecommendations((prev) => [newRec, ...prev]);
    setVotedIds((prev) => [...prev, newRec.id]);

    try {
      const existingCustom = recommendations.filter((r) => r.id.startsWith('custom-'));
      localStorage.setItem(
        STORAGE_KEY_CUSTOM,
        JSON.stringify([newRec, ...existingCustom])
      );
    } catch {
      // Ignore storage errors
    }

    setActiveGenre('all');
    setDisplayedIds((prev) => [newRec.id, ...prev.slice(0, 2)]);
    setSelectedId(newRec.id);
    setCustomTitle('');
    setSubmittedMessage(
      `ADDED & RECOMMENDED "${cleaned.toUpperCase()}" ON ${preferredMerch.toUpperCase()}`
    );
  };

  return (
    <section
      ref={posterRef}
      id="coming-soon"
      aria-labelledby="coming-soon-heading"
      className="max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg pb-section-sm md:pb-section-lg"
    >
      <div className="relative border border-light-outline-variant dark:border-dark-outline-variant bg-dark-surface-container-lowest overflow-hidden">
        {/* Parallax Studio Background */}
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 w-full h-[116%] -top-[8%] will-change-transform"
        >
          <SafeImage
            src={POSTER_MEDIA.src}
            alt={POSTER_MEDIA.alt}
            fallbackLabel="DROP 05 // COMING SOON"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Deep Editorial Poster Scrims */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080A] via-[#07080A]/86 to-[#07080A]/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07080A]/95 via-[#07080A]/78 to-[#07080A]/60" />

        {/* Animated Diagonal Light Sweep Across Poster */}
        <motion.div
          aria-hidden="true"
          animate={{ x: ['-110%', '210%'] }}
          transition={{
            duration: 5.2 / motionScale,
            repeat: Infinity,
            repeatDelay: 2.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-accent/14 to-transparent skew-x-[-18deg]"
        />

        {/* Animated Corner Registration Brackets */}
        <motion.span
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: d(0.4) }}
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-accent z-20"
        />
        <motion.span
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: d(0.4), delay: d(0.06) }}
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-accent z-20"
        />
        <motion.span
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: d(0.4), delay: d(0.12) }}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 left-3 w-4 h-4 border-b-2 border-l-2 border-accent z-20"
        />
        <motion.span
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: d(0.4), delay: d(0.18) }}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-3 w-4 h-4 border-b-2 border-r-2 border-accent z-20"
        />

        {/* Top Poster Spec Strip */}
        <div className="relative z-10 flex items-center justify-between px-gutter-md md:px-gutter-lg py-gutter-sm border-b border-dark-outline-variant/80 bg-[#07080A]/65 backdrop-blur-sm">
          <div className="flex items-center gap-gutter-sm">
            <motion.span
              animate={{ opacity: [1, 0.35, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-2 h-2 bg-accent inline-block"
              aria-hidden="true"
            />
            <span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface">
              DROP 05 // COMMUNITY PRINT LAB
            </span>
          </div>
          <span className="font-label text-label-sm uppercase tracking-widest text-accent tabular-nums">
            ANIME · MOVIES · MEMES
          </span>
        </div>

        {/* Main Poster Content Grid */}
        <div className="relative z-10 px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Kinetic Poster Headline + Custom Suggestion Form */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <motion.span
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: d(0.4), ease: [0.16, 1, 0.3, 1] }}
              className="font-label text-label-sm uppercase tracking-widest text-accent"
            >
              YOU PICK THE NEXT CUSTOM PRINT
            </motion.span>

            <h2
              id="coming-soon-heading"
              className="font-display uppercase tracking-tight text-[40px] sm:text-[56px] lg:text-[68px] leading-[0.9] text-balance"
            >
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', skewX: -6 }}
                  whileInView={{ y: 0, skewX: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: d(0.5), ease: [0.16, 1, 0.3, 1] }}
                  className="block text-dark-on-surface"
                >
                  MORE MERCH
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', skewX: -6 }}
                  whileInView={{ y: 0, skewX: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: d(0.55),
                    delay: d(0.08),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="block text-accent"
                >
                  COMING SOON
                </motion.span>
              </span>
            </h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: d(0.45), delay: d(0.14) }}
              className="font-body text-body-md text-dark-on-surface-variant max-w-lg text-pretty"
            >
              Roll the random recommendation deck to vote on trending anime, Indian blockbuster sensations, and viral desi rider memes—or submit your own graphic idea for our next custom-printed tees, hoodies, and mugs.
            </motion.p>

            {/* Suggest Your Own Idea Form */}
            <form
              onSubmit={handleCustomSubmit}
              className="flex flex-col gap-gutter-sm p-gutter-md bg-[#0B0C0E]/85 border border-dark-outline-variant max-w-lg"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm uppercase tracking-wider text-dark-on-surface">
                  Pitch Your Own Drop Idea
                </span>
                <div className="flex items-center gap-gutter-xs">
                  {(['anime', 'movie', 'meme'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setCustomGenre(g)}
                      className={`px-gutter-sm py-0.5 border font-label text-label-sm uppercase transition-colors cursor-pointer ${
                        customGenre === g
                          ? 'border-accent bg-accent text-on-accent'
                          : 'border-dark-outline-variant text-dark-on-surface-variant hover:border-accent'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-gutter-xs">
                <label htmlFor="custom-rec-input" className="sr-only">
                  Recommend an anime, movie, or meme
                </label>
                <input
                  id="custom-rec-input"
                  type="text"
                  required
                  maxLength={48}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="E.G. KGF / NARUTO / CHAI RIDE MEME"
                  className="flex-1 px-gutter-md py-gutter-sm rounded-none bg-dark-surface-container-low border border-dark-outline-variant font-label text-label-sm text-dark-on-surface placeholder:text-dark-on-surface-variant focus:border-accent focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-accent text-on-accent font-label text-label-sm uppercase tracking-widest hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Recommend</span>
                </button>
              </div>
            </form>

            {submittedMessage && (
              <p
                role="status"
                className="font-label text-label-sm uppercase text-accent"
              >
                {submittedMessage}
              </p>
            )}
          </div>

          {/* Right Random Recommendation Selector */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-sm bg-[#0B0C0E]/90 backdrop-blur-md border border-dark-outline-variant p-gutter-md">
            {/* Header + Shuffle Button */}
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-dark-outline-variant pb-gutter-sm">
              <div className="flex flex-col">
                <span className="font-label text-label-sm uppercase tracking-widest text-accent">
                  RANDOM RECOMMENDATIONS
                </span>
                <span className="font-body text-body-md text-dark-on-surface-variant">
                  Choose a trend &amp; recommend it for the next custom drop
                </span>
              </div>

              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border border-accent bg-accent/15 text-accent hover:bg-accent hover:text-on-accent font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
              >
                <motion.span
                  key={shuffleCount}
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 180 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex"
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.span>
                <span>Shuffle Picks</span>
              </button>
            </div>

            {/* Genre Filter Pills */}
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {GENRE_FILTERS.map((genre) => {
                const active = activeGenre === genre.id;
                return (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => handleGenreChange(genre.id)}
                    className={`px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-accent bg-accent text-on-accent'
                        : 'border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:border-accent hover:text-dark-on-surface'
                    }`}
                  >
                    {genre.label}
                  </button>
                );
              })}
            </div>

            {/* Random Recommendation Cards */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeGenre}-${shuffleCount}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: d(0.22), ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-gutter-xs"
              >
                {displayedItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  const isRecommended = votedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(item.id);
                        }
                      }}
                      className={`p-gutter-sm border flex items-center justify-between gap-gutter-sm transition-colors duration-state-change cursor-pointer ${
                        isSelected
                          ? 'border-accent bg-accent/12 text-dark-on-surface'
                          : 'border-dark-outline-variant bg-dark-surface-container-low/70 text-dark-on-surface-variant hover:border-accent hover:text-dark-on-surface'
                      }`}
                    >
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-gutter-xs">
                          <span className="font-label text-label-sm uppercase text-accent shrink-0">
                            {item.genreLabel}
                          </span>
                          <span aria-hidden="true" className="text-dark-outline-variant">
                            ·
                          </span>
                          <span className="font-label text-label-sm uppercase text-dark-on-surface-variant truncate">
                            {item.suggestedMerch}
                          </span>
                        </div>
                        <span className="font-title text-title-md text-dark-on-surface truncate">
                          {item.title}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(item.id);
                          handleToggleRecommend(item);
                        }}
                        aria-pressed={isRecommended}
                        className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase tabular-nums transition-colors duration-state-change shrink-0 cursor-pointer ${
                          isRecommended
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-accent hover:text-accent'
                        }`}
                      >
                        {isRecommended ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{item.votes}</span>
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Selected Recommendation Detail & Merch Format Recommender */}
            {selectedItem && (
              <div className="pt-gutter-sm border-t border-dark-outline-variant flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm uppercase text-accent">
                      SELECTED VIBE // {selectedItem.title}
                    </span>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      {selectedItem.vibe}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-dark-on-surface-variant mr-1">
                      Print On:
                    </span>
                    {MERCH_FORMAT_OPTIONS.map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setPreferredMerch(fmt)}
                        className={`px-gutter-sm py-0.5 border font-label text-label-sm uppercase transition-colors cursor-pointer ${
                          preferredMerch === fmt
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-dark-outline-variant text-dark-on-surface-variant hover:border-accent'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleRecommend(selectedItem)}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border font-label text-label-sm uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                      votedIds.includes(selectedItem.id)
                        ? 'border-accent bg-accent/20 text-accent'
                        : 'border-accent bg-accent text-on-accent hover:opacity-90'
                    }`}
                  >
                    {votedIds.includes(selectedItem.id) ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Recommended ({selectedItem.votes})</span>
                      </>
                    ) : (
                      <>
                        <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Recommend This</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Animated Poster Ticker Bar */}
        <div className="relative z-10 border-t border-dark-outline-variant bg-accent text-on-accent overflow-hidden py-gutter-xs">
          <div className="marquee-track flex items-center gap-gutter-xl">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-gutter-xl" aria-hidden={dup === 1}>
                <span className="font-label text-label-sm uppercase tracking-widest whitespace-nowrap">
                  MORE MERCH COMING SOON
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">///</span>
                <span className="font-label text-label-sm uppercase tracking-widest whitespace-nowrap">
                  SHUFFLE ANIME · MOVIES · MEMES &amp; RECOMMEND YOUR NEXT PRINT
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">///</span>
                <span className="font-label text-label-sm uppercase tracking-widest whitespace-nowrap">
                  COMMUNITY VOTES SHAPE DROP 05
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">///</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
