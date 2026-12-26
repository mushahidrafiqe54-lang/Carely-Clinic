import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  Video,
  X,
} from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from './SafeImage';
import type { ClinicVideo } from '../types';

const CATEGORIES: ('All' | ClinicVideo['category'])[] = [
  'All',
  'Clinic Tour',
  'Heart Care',
  'Medicine Tips',
  'Child Care',
];

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface VideoSectionProps {
  mode: 'preview' | 'full';
  onViewAll?: () => void;
}

export function VideoSection({ mode, onViewAll }: VideoSectionProps) {
  const { videos } = useClinicData();
  const [category, setCategory] = useState<'All' | ClinicVideo['category']>('All');
  const [activeVideo, setActiveVideo] = useState<ClinicVideo | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const allVideos = useMemo(
    () => videos.filter((v) => !v.hidden),
    [videos]
  );

  const filteredVideos = useMemo(
    () =>
      category === 'All'
        ? allVideos
        : allVideos.filter((v) => v.category === category),
    [allVideos, category]
  );

  const displayedVideos =
    mode === 'preview' ? filteredVideos.slice(0, 4) : filteredVideos;

  const featuredVideo = displayedVideos[0];
  const secondaryVideos = displayedVideos.slice(1);

  // Animated reel playback timer
  useEffect(() => {
    if (!activeVideo || activeVideo.sourceType !== 'reel' || !isPlaying) return;
    const slides = activeVideo.slides ?? [];
    if (slides.length === 0) return;

    const totalDur = Math.max(activeVideo.durationSec, 15);
    const perSlide = totalDur / slides.length;

    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.25;
        if (next >= totalDur) {
          setSlideIndex(0);
          return 0;
        }
        setSlideIndex(Math.min(slides.length - 1, Math.floor(next / perSlide)));
        return next;
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [activeVideo, isPlaying]);

  const openVideoPlayer = (video: ClinicVideo) => {
    setActiveVideo(video);
    setSlideIndex(0);
    setElapsedSec(0);
    setIsPlaying(true);
  };

  const handleJumpChapter = (idx: number) => {
    if (!activeVideo?.slides?.length) return;
    const perSlide = activeVideo.durationSec / activeVideo.slides.length;
    setSlideIndex(idx);
    setElapsedSec(idx * perSlide);
  };

  const handleStepVideo = (dir: -1 | 1) => {
    if (!activeVideo || filteredVideos.length < 2) return;
    const idx = filteredVideos.findIndex((v) => v.id === activeVideo.id);
    const nextIdx = (idx + dir + filteredVideos.length) % filteredVideos.length;
    openVideoPlayer(filteredVideos[nextIdx]);
  };

  const currentSlide = activeVideo?.slides?.[slideIndex];
  const progressPct =
    activeVideo && activeVideo.durationSec > 0
      ? Math.min(100, (elapsedSec / activeVideo.durationSec) * 100)
      : 0;

  return (
    <section
      id="videos-section"
      className={
        mode === 'preview'
          ? 'py-16 lg:py-24 border-t border-[#DCE3DD] bg-[#FBFDF9]'
          : ''
      }
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-9">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
              Clinic Videos
            </p>
            {mode === 'preview' ? (
              <h2 className="text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F1813] text-balance">
                Watch how we care for every patient
              </h2>
            ) : (
              <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance">
                Clinic tours &amp; <span className="text-[#8FA897]">health</span> videos
              </h1>
            )}
            <p className="text-[15px] sm:text-[15.5px] leading-[1.65] text-[#526158] mt-3">
              Explore clinic tours, heart checkup walkthroughs, and doctor-guided medicine &amp; child care videos.
            </p>
          </div>

          {mode === 'preview' && onViewAll && (
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              <button
                type="button"
                onClick={onViewAll}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E3ECE5] hover:bg-[#D5E3D8] text-[#1D3729] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>View all videos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[12.5px] sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1D3729] text-white'
                    : 'bg-white border border-[#DCE3DD] text-[#4C5C52] hover:bg-[#EDF3EE] hover:text-[#1D3729]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Video Showcase Layout */}
        {featuredVideo ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Featured Main Video Card */}
            <article
              role="button"
              tabIndex={0}
              onClick={() => openVideoPlayer(featuredVideo)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openVideoPlayer(featuredVideo);
                }
              }}
              className="group lg:col-span-7 flex flex-col bg-white rounded-[30px] border border-[#E2E8E3] overflow-hidden shadow-[0_18px_44px_-24px_rgba(21,39,29,0.16)] cursor-pointer transition-all duration-200 hover:-translate-y-1"
            >
              <div className="relative aspect-[16/9] w-full bg-[#1D3729] overflow-hidden">
                <SafeImage
                  src={featuredVideo.thumbnail}
                  alt={featuredVideo.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  fallbackTitle={featuredVideo.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E15]/80 via-[#0D1E15]/20 to-transparent" />

                {/* Top Badges */}
                <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 flex items-center justify-between gap-2">
                  <span className="px-2.5 sm:px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[11px] sm:text-[11.5px] font-bold text-[#1D3729]">
                    {featuredVideo.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-[#0F1813]/70 backdrop-blur-sm text-[11px] sm:text-[11.5px] font-semibold text-white tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {featuredVideo.duration}
                  </span>
                </div>

                {/* Centered Play Button */}
                <div className="absolute inset-0 flex items-center justify-center pb-5 sm:pb-0">
                  <span className="w-12 h-12 sm:w-18 sm:h-18 rounded-full bg-white/95 group-hover:bg-[#1D3729] text-[#1D3729] group-hover:text-white flex items-center justify-center shadow-[0_18px_38px_rgba(0,0,0,0.3)] transition-all duration-200 group-hover:scale-110">
                    <Play className="w-5 h-5 sm:w-7 sm:h-7 fill-current ml-0.5 sm:ml-1" />
                  </span>
                </div>

                {/* Bottom Overlay Title on Poster */}
                <div className="absolute inset-x-3.5 bottom-3 sm:inset-x-6 sm:bottom-5 text-white">
                  <p className="hidden sm:block text-[12.5px] font-medium text-[#D1E3D7] mb-1">
                    {featuredVideo.speaker} · {featuredVideo.speakerRole}
                  </p>
                  <h3 className="text-[15px] sm:text-[clamp(1.25rem,2.1vw,1.65rem)] font-bold leading-snug tracking-[-0.02em] line-clamp-2">
                    {featuredVideo.title}
                  </h3>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                <p className="text-[14px] sm:text-[14.5px] leading-[1.6] text-[#526158] max-w-xl">
                  {featuredVideo.description}
                </p>
              </div>
            </article>

            {/* Right Column Video Playlist Cards */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {secondaryVideos.slice(0, 3).map((vid) => (
                <article
                  key={vid.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openVideoPlayer(vid)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openVideoPlayer(vid);
                    }
                  }}
                  className="group flex flex-col min-[420px]:flex-row gap-3 sm:gap-4 bg-white rounded-[24px] border border-[#E2E8E3] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-18px_rgba(21,39,29,0.18)] cursor-pointer flex-1"
                >
                  <div className="relative w-full min-[420px]:w-36 sm:w-44 aspect-[16/10] rounded-2xl overflow-hidden bg-[#E3ECE5] shrink-0">
                    <SafeImage
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackTitle={vid.title}
                    />
                    <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                      <span className="w-10 h-10 rounded-full bg-white/92 group-hover:bg-[#1D3729] text-[#1D3729] group-hover:text-white flex items-center justify-center shadow-md transition-colors">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-full bg-[#0F1813]/75 text-white text-[10.5px] font-semibold tabular-nums">
                      {vid.duration}
                    </span>
                  </div>

                  <div className="flex flex-col justify-center min-w-0 flex-1 pr-1">
                    <p className="text-[11.5px] font-semibold text-[#6F8877] mb-1">
                      {vid.category}
                    </p>
                    <h3 className="text-[15px] font-bold text-[#0F1813] leading-snug line-clamp-2 mb-1.5 group-hover:text-[#1D3729]">
                      {vid.title}
                    </h3>
                    <p className="text-[12.5px] text-[#6F7D74] truncate">
                      {vid.speaker}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-[28px] bg-white border border-[#DCE3DD] p-12 text-center">
            <Video className="w-10 h-10 text-[#8FA897] mx-auto mb-3" />
            <p className="text-[15px] font-semibold text-[#0F1813]">
              No videos in this category yet.
            </p>
          </div>
        )}

        {/* Extra Videos Grid (full page mode when more than 4 videos exist) */}
        {mode === 'full' && secondaryVideos.length > 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {secondaryVideos.slice(3).map((vid) => (
              <article
                key={vid.id}
                role="button"
                tabIndex={0}
                onClick={() => openVideoPlayer(vid)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openVideoPlayer(vid);
                  }
                }}
                className="group bg-white rounded-[26px] border border-[#E2E8E3] overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_34px_-20px_rgba(21,39,29,0.18)]"
              >
                <div className="relative aspect-[16/9] bg-[#E3ECE5] overflow-hidden">
                  <SafeImage
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={vid.title}
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-white/95 group-hover:bg-[#1D3729] text-[#1D3729] group-hover:text-white flex items-center justify-center shadow-lg transition-colors">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#0F1813]/75 text-white text-[11px] font-semibold tabular-nums">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-[12px] font-semibold text-[#6F8877] mb-1">
                    {vid.category}
                  </p>
                  <h3 className="text-[16px] font-bold text-[#0F1813] leading-snug mb-1">
                    {vid.title}
                  </h3>
                  <p className="text-[12.5px] text-[#6F7D74]">{vid.speaker}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* ===== CINEMATIC VIDEO PLAYER MODAL ===== */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#09140E]/82 backdrop-blur-sm p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-player-title"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="bg-[#0F1C15] text-white rounded-[24px] sm:rounded-[28px] max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#9BB8A4] truncate">
                  {activeVideo.category} · {activeVideo.speaker}
                </p>
                <h2
                  id="video-player-title"
                  className="text-[16px] sm:text-[20px] font-bold truncate"
                >
                  {activeVideo.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {filteredVideos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStepVideo(-1)}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                      aria-label="Previous video"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepVideo(1)}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                      aria-label="Next video"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Close video player"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Real Player Surface */}
            <div className="relative aspect-[16/9] w-full bg-black overflow-hidden">
              {activeVideo.sourceType === 'youtube' && activeVideo.youtubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : activeVideo.sourceType === 'local' && activeVideo.localUrl ? (
                <video
                  src={activeVideo.localUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <>
                  {/* Animated Ken Burns Visual Reel */}
                  <SafeImage
                    key={`${activeVideo.id}-${slideIndex}`}
                    src={currentSlide?.image ?? activeVideo.thumbnail}
                    alt={currentSlide?.chapter ?? activeVideo.title}
                    className={`w-full h-full object-cover ${
                      isPlaying ? 'video-ken-burns' : ''
                    }`}
                    fallbackTitle={activeVideo.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/15 to-transparent" />

                  {/* Play/Pause Center Tap Overlay when Paused */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={() => setIsPlaying(true)}
                      className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer"
                      aria-label="Play video"
                    >
                      <span className="w-12 h-12 sm:w-18 sm:h-18 rounded-full bg-white text-[#1D3729] flex items-center justify-center shadow-2xl">
                        <Play className="w-5 h-5 sm:w-7 sm:h-7 fill-current ml-0.5 sm:ml-1" />
                      </span>
                    </button>
                  )}

                  {/* Captions + Controls Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-6">
                    {currentSlide && (
                      <div className="mb-2 sm:mb-4 max-w-2xl">
                        <span className="inline-block px-2 sm:px-2.5 py-0.5 rounded-full bg-[#1D3729]/90 border border-[#8FA897]/40 text-[10px] sm:text-[11px] font-semibold text-[#D6E8DB] mb-1 sm:mb-1.5">
                          Chapter {slideIndex + 1} · {currentSlide.chapter}
                        </span>
                        <p className="text-[12.5px] sm:text-[16px] leading-snug text-white drop-shadow line-clamp-2">
                          {currentSlide.caption}
                        </p>
                      </div>
                    )}

                    {/* Progress Scrubber Bar */}
                    <div
                      role="progressbar"
                      aria-valuenow={Math.round(progressPct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ratio = Math.max(
                          0,
                          Math.min(1, (e.clientX - rect.left) / rect.width)
                        );
                        const newTime = ratio * activeVideo.durationSec;
                        setElapsedSec(newTime);
                        if (activeVideo.slides?.length) {
                          setSlideIndex(
                            Math.min(
                              activeVideo.slides.length - 1,
                              Math.floor(ratio * activeVideo.slides.length)
                            )
                          );
                        }
                      }}
                      className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden cursor-pointer mb-2 sm:mb-3"
                    >
                      <div
                        className="h-full rounded-full bg-[#B9D5C2] transition-all duration-200"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[12px] sm:text-[13px] text-[#E4EEE7]">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                        >
                          {isPlaying ? (
                            <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                          ) : (
                            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                          )}
                        </button>
                        <span className="tabular-nums font-medium">
                          {formatClock(elapsedSec)} / {formatClock(activeVideo.durationSec)}
                        </span>
                      </div>
                      <span className="hidden sm:inline text-[12px] text-[#B9CEC0]">
                        Visual Walkthrough Reel
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Chapter Selector Buttons for Reel Videos */}
            {activeVideo.sourceType === 'reel' && activeVideo.slides && (
              <div className="p-4 sm:p-6 bg-[#13241B]">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#9BB8A4] mb-3">
                  Video Chapters
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {activeVideo.slides.map((s, idx) => {
                    const active = idx === slideIndex;
                    return (
                      <button
                        key={s.chapter}
                        type="button"
                        onClick={() => handleJumpChapter(idx)}
                        className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1D3729] border-[#8FA897] text-white'
                            : 'bg-white/5 border-white/10 text-[#C8D9CE] hover:bg-white/10'
                        }`}
                      >
                        <p className="text-[11px] text-[#9BB8A4] tabular-nums mb-0.5">
                          0{idx + 1}
                        </p>
                        <p className="text-[13px] font-semibold leading-snug">
                          {s.chapter}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
