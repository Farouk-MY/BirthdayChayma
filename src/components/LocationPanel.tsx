"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpenText,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  MapPin,
  MoveHorizontal,
  Sparkles,
  Stamp,
  X,
} from "lucide-react";
import { LOCATIONS, getChapterConfig } from "@/src/data/locations";
import { MEMORY_STORIES } from "@/src/data/memories";
import {
  getOptionalLocationVideo,
  getPhotosByLocation,
  getVideosByLocation,
} from "@/src/data/media";
import { useAppState, type JournalTab } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { MemoryGallery } from "@/src/components/MemoryGallery";
import { VideoPlayer } from "@/src/components/VideoPlayer";
import { soundEngine } from "@/src/utils/soundEngine";

export function LocationPanel() {
  const {
    state,
    allDiscovered,
    selectHotspot,
    selectLocation,
    openJournal,
    closeJournal,
    setJournalTab,
    revealMirror,
    openFinal,
  } = useAppState();
  const { isMobile, reducedMotion } = useDeviceQuality();

  const [beatIndex, setBeatIndex] = useState(0);
  const [ribbonCollapsed, setRibbonCollapsed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const locationId = state.activeLocation;
  const chapter = locationId ? getChapterConfig(locationId) : null;
  const story = locationId ? MEMORY_STORIES[locationId] : null;
  const photosCount = locationId
    ? getPhotosByLocation(locationId, "original").length
    : 0;
  const videos = useMemo(
    () => (locationId ? getVideosByLocation(locationId) : []),
    [locationId]
  );
  const optionalVideo = locationId
    ? getOptionalLocationVideo(locationId)
    : null;

  const activeHotspot =
    chapter && state.activeHotspotId
      ? chapter.hotspots.find((h) => h.id === state.activeHotspotId) ?? null
      : null;

  const storyBeats = useMemo(() => {
    if (!story) return [];
    const beats: Array<{ label: string; text: string }> = [
      { label: story.placeLabel, text: story.primaryMessage },
    ];
    if (story.secondaryMessage) {
      beats.push({ label: "Memory Note", text: story.secondaryMessage });
    }
    return beats;
  }, [story]);

  if (!chapter || !story) {
    return null;
  }

  const currentIdx = LOCATIONS.findIndex((l) => l.id === chapter.id);
  const nextChapter =
    currentIdx >= 0 && currentIdx < LOCATIONS.length - 1
      ? LOCATIONS[currentIdx + 1]
      : null;

  const safeBeatIndex = beatIndex % Math.max(1, storyBeats.length);
  const displayedBeat = activeHotspot
    ? { label: activeHotspot.label, text: activeHotspot.storyNote }
    : storyBeats[safeBeatIndex];

  const handleHotspotTap = (hotspotId: string) => {
    const target = chapter.hotspots.find((h) => h.id === hotspotId);
    if (!target) return;
    if (target.action === "navigate" && target.targetLocationId) {
      selectLocation(target.targetLocationId, isMobile);
      return;
    }

    soundEngine.playHotspotPing();
    selectHotspot(hotspotId);

    if (chapter.id === "dar-el-anbar" && hotspotId === "mirror-alcove") {
      revealMirror();
    }
    if (target.action === "gallery") {
      openJournal("photos");
    } else if (target.action === "video") {
      openJournal("video");
    }
  };

  const cycleBeat = (dir: -1 | 1) => {
    if (activeHotspot) {
      selectHotspot(null);
    }
    setBeatIndex(
      (prev) => (prev + dir + storyBeats.length) % Math.max(1, storyBeats.length)
    );
  };

  const tabs: Array<{ id: JournalTab; label: string }> = [
    { id: "story", label: "The Story" },
    ...(chapter.hasRealPhotos
      ? [{ id: "photos" as const, label: `Photographs (${photosCount})` }]
      : []),
    ...(videos.length > 0
      ? [{ id: "video" as const, label: "Film Clip" }]
      : []),
  ];

  const openingChar = story.primaryMessage.charAt(0);
  const openingRest = story.primaryMessage.slice(1);

  return (
    <>
      {/* 1. Floating Editorial Masthead (ultra-compact on mobile so characters stay clear) */}
      <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 z-10 flex items-start justify-between gap-2 sm:top-5 sm:left-6 sm:right-auto sm:max-w-md">
        <motion.div
          key={chapter.id}
          initial={reducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="inline-block rounded-2xl border border-amber-200/15 bg-[#081020]/62 px-3 py-2 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.4)] sm:px-4 sm:py-2.5"
        >
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200/90">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: chapter.accentColor }}
              aria-hidden="true"
            />
            <span>Chapter {chapter.chapterNumber}</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{story.placeLabel}</span>
          </div>
          <h2 className="mt-0.5 font-display text-xl font-semibold tracking-wide text-[#fbf6ee] drop-shadow sm:text-3xl">
            {story.chapterTitle}
          </h2>
          <p className="hidden font-display text-sm italic text-amber-100/85 sm:block sm:text-base">
            {story.subtitle}
          </p>
        </motion.div>

        {isMobile && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-[#081020]/65 px-2.5 py-1 text-[10px] text-[#dce6f5]/85 backdrop-blur-md">
            <MoveHorizontal className="h-3 w-3 text-amber-300" aria-hidden="true" />
            <span>Pan 3D</span>
          </span>
        )}
      </div>

      {/* 2. Bottom Poetic Cinema Story Ribbon */}
      {!state.journalOpen && (
        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex justify-center px-2.5 sm:bottom-3 sm:px-6">
          <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-amber-200/22 bg-[#091224]/84 px-3 py-2.5 text-[#f7f1e5] shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:px-5 sm:py-3.5">
            {isMobile && ribbonCollapsed ? (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => openJournal("story")}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-amber-200/35 bg-white/10 px-3 text-[11px] font-semibold text-[#fbf6ee] cursor-pointer"
                  >
                    <BookOpenText className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>Journal</span>
                  </button>
                  {chapter.hasRealPhotos && (
                    <button
                      type="button"
                      onClick={() => openJournal("photos")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-amber-300 px-3 text-[11px] font-semibold text-[#14100d] cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Photos ({photosCount})</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setRibbonCollapsed(false)}
                  aria-label="Expand story bar"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/8 text-amber-200 cursor-pointer"
                >
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <>
                {/* Crossfading Poetic Beat (swipeable left/right on mobile) */}
                <div
                  className="flex items-start gap-2"
                  onTouchStart={(e) => {
                    touchStartX.current = e.touches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartX.current === null) return;
                    const endX =
                      e.changedTouches[0]?.clientX ?? touchStartX.current;
                    const delta = endX - touchStartX.current;
                    touchStartX.current = null;
                    if (Math.abs(delta) > 40) {
                      cycleBeat(delta < 0 ? 1 : -1);
                    }
                  }}
                >
                  {storyBeats.length > 1 && (
                    <button
                      type="button"
                      onClick={() => cycleBeat(-1)}
                      aria-label="Previous story line"
                      className="mt-1 hidden sm:inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-amber-200 hover:bg-white/12 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/90">
                        {displayedBeat?.label}
                      </p>
                      {isMobile && (
                        <button
                          type="button"
                          onClick={() => setRibbonCollapsed(true)}
                          aria-label="Minimize story bar to view full 3D scene"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#dce6f5]/75 cursor-pointer"
                        >
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.p
                        key={`${chapter.id}-${activeHotspot?.id ?? safeBeatIndex}`}
                        initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.25 }}
                        className="mt-1 font-display text-[15px] leading-snug text-[#fbf6ee] sm:text-lg"
                      >
                        “{displayedBeat?.text}”
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  {storyBeats.length > 1 && (
                    <button
                      type="button"
                      onClick={() => cycleBeat(1)}
                      aria-label="Next story line"
                      className="mt-1 hidden sm:inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-amber-200 hover:bg-white/12 cursor-pointer"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Compact Action Strip */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2 sm:mt-3 sm:gap-2 sm:pt-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {chapter.hotspots.map((spot) => {
                      const isActive = state.activeHotspotId === spot.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => handleHotspotTap(spot.id)}
                          aria-pressed={isActive}
                          className={`inline-flex min-h-[30px] items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all cursor-pointer sm:min-h-[32px] sm:py-1 ${
                            isActive
                              ? "border-amber-300 bg-amber-300/20 text-[#fbf6ee]"
                              : "border-white/15 bg-white/6 text-[#dce6f5]/85 hover:border-amber-200/50"
                          }`}
                        >
                          <MapPin className="h-3 w-3 text-amber-300" aria-hidden="true" />
                          <span>{spot.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openJournal("story")}
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-amber-200/35 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#fbf6ee] hover:bg-white/18 cursor-pointer sm:min-h-[34px]"
                    >
                      <BookOpenText className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      <span>Journal</span>
                    </button>

                    {chapter.hasRealPhotos && (
                      <button
                        type="button"
                        onClick={() => openJournal("photos")}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-semibold text-[#14100d] hover:brightness-105 cursor-pointer sm:min-h-[34px]"
                      >
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Photos ({photosCount})</span>
                      </button>
                    )}

                    {videos.length > 0 && (
                      <button
                        type="button"
                        onClick={() => openJournal("video")}
                        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-300/15 px-3 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-300/25 cursor-pointer sm:min-h-[34px]"
                      >
                        <Film className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Clip</span>
                      </button>
                    )}

                    {nextChapter ? (
                      <button
                        type="button"
                        onClick={() => selectLocation(nextChapter.id, isMobile)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[11px] font-semibold text-[#fbf6ee] hover:bg-white/16 cursor-pointer sm:min-h-[34px]"
                      >
                        <span>Next</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ) : (
                      allDiscovered && (
                        <button
                          type="button"
                          onClick={openFinal}
                          className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-3.5 py-1 text-[11px] font-semibold text-[#14100d] cursor-pointer sm:min-h-[34px]"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Letter</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 3. Tabbed Editorial "Keepsake Journal" Overlay */}
      <AnimatePresence>
        {state.journalOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-2 backdrop-blur-sm sm:items-center sm:p-6"
            onClick={closeJournal}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={`${story.chapterTitle} Keepsake Journal`}
              initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 16 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-amber-200/28 bg-[#0b1324]/95 text-[#f7f1e5] shadow-[0_30px_90px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300/90">
                    Chapter {chapter.chapterNumber} · {story.placeLabel}
                  </p>
                  <h3 className="mt-0.5 font-display text-2xl font-semibold text-[#fbf6ee] sm:text-3xl">
                    {story.chapterTitle}
                  </h3>
                  <p className="text-xs italic text-[#dce6f5]/75">
                    {story.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeJournal}
                  aria-label="Close journal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white hover:bg-white/16 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {tabs.length > 1 && (
                <div className="flex gap-2 border-b border-white/10 px-5 py-2.5 sm:px-6">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setJournalTab(tab.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        state.journalTab === tab.id
                          ? "bg-amber-300 text-[#14100d]"
                          : "bg-white/6 text-[#dce6f5]/80 hover:bg-white/12"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="universe-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                {state.journalTab === "story" && (
                  <>
                    <div className="space-y-3 text-sm leading-relaxed text-[#eef3fb] sm:text-base">
                      <p>
                        <span className="float-left mr-2.5 mt-1 font-display text-5xl font-semibold leading-[0.82] text-amber-300">
                          {openingChar}
                        </span>
                        {openingRest}
                      </p>
                      {story.secondaryMessage && (
                        <p className="text-[#dce6f5]/85">{story.secondaryMessage}</p>
                      )}
                    </div>

                    <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-200/30 to-transparent" />

                    <ul className="space-y-2 text-xs leading-relaxed text-[#dce6f5]/90 sm:text-sm">
                      {story.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {!chapter.hasRealPhotos && story.unphotographedNote && (
                      <div className="relative overflow-hidden rounded-2xl border border-amber-200/30 bg-[linear-gradient(135deg,rgba(28,39,64,0.88),rgba(14,22,38,0.92))] p-4 shadow-inner">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200">
                            <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Unphotographed Keepsake</span>
                          </span>
                          <span className="rounded-full border border-amber-300/40 bg-amber-300/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                            Kept in Heart
                          </span>
                        </div>
                        <p className="mt-2 font-display text-base italic leading-relaxed text-[#fbf6ee]">
                          “{story.unphotographedNote}”
                        </p>
                      </div>
                    )}

                    {videos.length === 0 && optionalVideo && (
                      <VideoPlayer
                        src={optionalVideo.src}
                        title={optionalVideo.title}
                        description={optionalVideo.description}
                        darkSurface
                        optionalSlot
                      />
                    )}
                  </>
                )}

                {state.journalTab === "photos" && chapter.hasRealPhotos && (
                  <MemoryGallery
                    locationId={chapter.id}
                    mirrorPrompt={story.mirrorPrompt}
                    darkSurface
                  />
                )}

                {state.journalTab === "video" &&
                  videos.map((vid) => (
                    <VideoPlayer
                      key={vid.id}
                      src={vid.src}
                      title={vid.caption}
                      description={vid.description}
                      darkSurface
                    />
                  ))}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
