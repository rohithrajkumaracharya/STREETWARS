import { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import type { AdBannerConfig } from '../lib/orderStore';

interface AdVideoScreenProps {
  adBanner: AdBannerConfig | null;
  motionScale?: number;
}

export function AdVideoScreen({
  adBanner,
  motionScale = 1,
}: AdVideoScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  const activeUrl = adBanner?.videoUrl?.trim() || '';
  const hasActiveVideo = activeUrl.length > 0 && !videoError;

  useEffect(() => {
    setVideoError(false);
    setIsPlaying(true);
  }, [activeUrl]);

  const togglePlayback = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !isMuted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const d = (sec: number) => sec / motionScale;

  return (
    <section
      aria-label="Campaign film screen"
      className="w-full max-w-[1900px] mx-auto px-gutter-md md:px-gutter-lg pt-section-sm"
    >
      {/* Top Kinetic Frame Header Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: d(0.42), ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-xs"
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="font-label text-label-sm uppercase tracking-widest text-accent">
            {adBanner?.title?.trim() || 'STREETWARS STUDIO FILM'}
          </span>
          <span
            aria-hidden="true"
            className="text-light-outline-variant dark:text-dark-outline-variant"
          >
            ·
          </span>
          <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            CONTINUOUS LOOP SHOWCASE
          </span>
        </div>

        <span className="font-label text-label-sm tabular-nums uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
          1900 × 400 WIDESCREEN
        </span>
      </motion.div>

      {/* Main Animated Perimeter Frame Around the 1900x400 Screen */}
      <motion.div
        initial={{ opacity: 0, scale: 0.985 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: d(0.5), ease: [0.16, 1, 0.3, 1] }}
        className="group relative p-2 sm:p-3 bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
      >
        {/* Clockwise Perimeter Laser Trace Beams (GPU Transform Only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] overflow-hidden z-20"
        >
          <motion.div
            animate={{ x: ['-45%', '145%'] }}
            transition={{
              duration: d(3.6),
              repeat: Infinity,
              ease: 'linear',
            }}
            className="w-1/3 h-full bg-gradient-to-r from-transparent via-accent to-transparent"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-[2px] overflow-hidden z-20"
        >
          <motion.div
            animate={{ y: ['-45%', '145%'] }}
            transition={{
              duration: d(3.6),
              delay: d(0.9),
              repeat: Infinity,
              ease: 'linear',
            }}
            className="w-full h-1/3 bg-gradient-to-b from-transparent via-accent to-transparent"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] overflow-hidden z-20"
        >
          <motion.div
            animate={{ x: ['145%', '-45%'] }}
            transition={{
              duration: d(3.6),
              delay: d(1.8),
              repeat: Infinity,
              ease: 'linear',
            }}
            className="w-1/3 h-full bg-gradient-to-r from-transparent via-accent to-transparent"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 bottom-0 w-[2px] overflow-hidden z-20"
        >
          <motion.div
            animate={{ y: ['145%', '-45%'] }}
            transition={{
              duration: d(3.6),
              delay: d(2.7),
              repeat: Infinity,
              ease: 'linear',
            }}
            className="w-full h-1/3 bg-gradient-to-b from-transparent via-accent to-transparent"
          />
        </div>

        {/* Animated Corner Optical Brackets */}
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, x: -6, y: -6 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: d(0.45) }}
          className="pointer-events-none absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-accent z-30 transition-transform duration-state-change group-hover:scale-110"
        />
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, x: 6, y: -6 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: d(0.45), delay: d(0.05) }}
          className="pointer-events-none absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-accent z-30 transition-transform duration-state-change group-hover:scale-110"
        />
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, x: -6, y: 6 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: d(0.45), delay: d(0.1) }}
          className="pointer-events-none absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-accent z-30 transition-transform duration-state-change group-hover:scale-110"
        />
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, x: 6, y: 6 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: d(0.45), delay: d(0.15) }}
          className="pointer-events-none absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-accent z-30 transition-transform duration-state-change group-hover:scale-110"
        />

        {/* Flanking Vertical Track Motion Strips + 1900x400 Screen Row */}
        <div className="relative flex items-stretch gap-2">
          {/* Left Animated Track Rail */}
          <div
            aria-hidden="true"
            className="hidden md:flex w-3 shrink-0 border border-dark-outline-variant bg-dark-surface-container-lowest overflow-hidden flex-col justify-between"
          >
            <motion.div
              animate={{ y: ['0%', '-50%'] }}
              transition={{
                duration: d(6),
                repeat: Infinity,
                ease: 'linear',
              }}
              className="flex flex-col items-center gap-3 py-2 will-change-transform"
            >
              {Array.from({ length: 16 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`block w-1.5 h-3 ${
                    idx % 4 === 0 ? 'bg-accent' : 'bg-dark-outline-variant'
                  }`}
                />
              ))}
            </motion.div>
          </div>

          {/* 1900 x 400 (19:4 Aspect Ratio) Cinema Video Stage */}
          <div className="relative flex-1 w-full aspect-[19/4] min-h-[155px] sm:min-h-[195px] bg-[#07080A] border border-dark-outline-variant overflow-hidden">
            {hasActiveVideo ? (
              <>
                <video
                  ref={videoRef}
                  key={activeUrl}
                  src={activeUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  preload="auto"
                  onError={() => setVideoError(true)}
                  className="w-full h-full object-cover object-center"
                />

                {/* Subtle Edge Scrim & Kinetic Specular Frame Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07080A]/65 via-transparent to-[#07080A]/25"
                />
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-120%', '220%'] }}
                  transition={{
                    duration: d(6.5),
                    repeat: Infinity,
                    repeatDelay: d(3.5),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-18deg]"
                />

                {/* Playback Controls */}
                <div className="absolute bottom-gutter-sm right-gutter-sm z-20 flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={isPlaying ? 'Pause campaign video' : 'Play campaign video'}
                    className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs bg-[#07080A]/80 backdrop-blur-md border border-dark-outline-variant text-dark-on-surface hover:border-accent hover:text-accent font-label text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute campaign video' : 'Mute campaign video'}
                    className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs bg-[#07080A]/80 backdrop-blur-md border border-dark-outline-variant text-dark-on-surface hover:border-accent hover:text-accent font-label text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isMuted ? (
                      <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
                  </button>
                </div>
              </>
            ) : (
              /* Animated Standby Cinema Stage when No Clip Added Yet or Clip Unreachable */
              <div className="relative w-full h-full flex flex-col items-center justify-center text-center px-gutter-lg gap-gutter-xs bg-gradient-to-r from-[#07080A] via-[#111317] to-[#07080A]">
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-120%', '220%'] }}
                  transition={{
                    duration: d(4.4),
                    repeat: Infinity,
                    repeatDelay: d(1.6),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-accent/14 to-transparent skew-x-[-18deg]"
                />

                <div className="relative z-10 flex items-center gap-gutter-xs text-accent">
                  <Film className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-sm uppercase tracking-widest">
                    1900 × 400 CAMPAIGN SCREEN
                  </span>
                </div>

                <h2 className="relative z-10 font-display text-headline-lg sm:text-display-lg uppercase text-dark-on-surface text-balance">
                  {videoError
                    ? 'VIDEO STREAM UNAVAILABLE'
                    : 'DROP 04 PRODUCT FILM DECK'}
                </h2>

                <p className="relative z-10 font-body text-body-md text-dark-on-surface-variant max-w-xl">
                  {videoError
                    ? 'Check that your HTTPS video link allows direct MP4/WebM playback in the Dev Panel.'
                    : 'Add your looped product edit in the Admin Dev Panel under the Ad Screen tab to broadcast here.'}
                </p>
              </div>
            )}
          </div>

          {/* Right Animated Track Rail */}
          <div
            aria-hidden="true"
            className="hidden md:flex w-3 shrink-0 border border-dark-outline-variant bg-dark-surface-container-lowest overflow-hidden flex-col justify-between"
          >
            <motion.div
              animate={{ y: ['-50%', '0%'] }}
              transition={{
                duration: d(6),
                repeat: Infinity,
                ease: 'linear',
              }}
              className="flex flex-col items-center gap-3 py-2 will-change-transform"
            >
              {Array.from({ length: 16 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`block w-1.5 h-3 ${
                    idx % 4 === 0 ? 'bg-accent' : 'bg-dark-outline-variant'
                  }`}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Bottom Quiet Caption Line */}
      {adBanner?.caption?.trim() && (
        <div className="pt-gutter-xs flex items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {adBanner.caption}
          </p>
        </div>
      )}
    </section>
  );
}
