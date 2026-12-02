"use client";

import React, { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpenText,
  Camera,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Film,
  MapPin,
  Sparkles,
  Stamp,
  X,
} from "lucide-react";
import {
  getOptionalLocationVideo,
  getPhotosByLocation,
  getVideosByLocation,
} from "@/src/data/media";
import { useAppState, type JournalTab } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import {
  getLocalizedChapter,
  getLocalizedChapters,
  getLocalizedMediaAsset,
  getLocalizedStory,
} from "@/src/i18n/content";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { MemoryGallery } from "@/src/components/MemoryGallery";
import { VideoPlayer } from "@/src/components/VideoPlayer";
import { soundEngine } from "@/src/utils/soundEngine";
import type { LocationId } from "@/src/types";

export function LocationPanel() {
  const { state } = useAppState();
  if (!state.activeLocation) {
    return null;
  }
  return (
    <LocationPanelContent
      key={state.activeLocation}
      locationId={state.activeLocation}
    />
  );
}

function LocationPanelContent({ locationId }: { locationId: LocationId }) {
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
  const { locale, isRtl, t } = useI18n();

  const [beatIndex, setBeatIndex] = useState(0);
  const [mobileTextHidden, setMobileTextHidden] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const justSwipedRef = useRef(false);

  const chapters = getLocalizedChapters(locale);
  const chapter = getLocalizedChapter(locationId, locale);
  const story = getLocalizedStory(locationId, locale);

  const photosCount = getPhotosByLocation(locationId, "original").length;
  const videos = useMemo(
    () =>
      getVideosByLocation(locationId).map((v) =>
        getLocalizedMediaAsset(v, locale)
      ),
    [locale, locationId]
  );
  const optionalVideo = getOptionalLocationVideo(locationId);

  const activeHotspot = state.activeHotspotId
    ? chapter.hotspots.find((h) => h.id === state.activeHotspotId) ?? null
    : null;

  const storyBeats = useMemo(
    () =>
      story.storyParagraphs.map((para) => ({
        label: story.placeLabel,
        text: para,
      })),
    [story]
  );

  const currentIdx = chapters.findIndex((l) => l.id === chapter.id);
  const nextChapter =
    currentIdx >= 0 && currentIdx < chapters.length - 1
      ? chapters[currentIdx + 1]
      : null;

  const safeBeatIndex = beatIndex % Math.max(1, storyBeats.length);
  const displayedBeat = activeHotspot
    ? { label: activeHotspot.label, text: activeHotspot.storyNote }
    : storyBeats[safeBeatIndex];

  const cycleMobileFocus = () => {
    const spots = chapter.hotspots;
    if (spots.length === 0) return;
    const currentIdxSpot = activeHotspot
      ? spots.findIndex((s) => s.id === activeHotspot.id)
      : -1;
    if (currentIdxSpot >= spots.length - 1) {
      soundEngine.playHotspotPing();
      selectHotspot(null);
      return;
    }
    const nextSpot = spots[currentIdxSpot + 1];
    soundEngine.playHotspotPing();
    selectHotspot(nextSpot.id);
    if (chapter.id === "dar-el-anbar" && nextSpot.id === "mirror-alcove") {
      revealMirror();
    }
  };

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
    {
      id: "story",
      label: isMobile ? t.panel.storyTabMobile : t.panel.storyTabDesktop,
    },
    ...(chapter.hasRealPhotos
      ? [
          {
            id: "photos" as const,
            label: isMobile
              ? t.panel.photosTabMobile(photosCount)
              : t.panel.photosTabDesktop(photosCount),
          },
        ]
      : []),
    ...(videos.length > 0
      ? [
          {
            id: "video" as const,
            label: isMobile ? t.panel.filmTabMobile : t.panel.filmTabDesktop,
          },
        ]
      : []),
  ];

  const firstPara = story.storyParagraphs[0] ?? story.primaryMessage;
  const restParas = story.storyParagraphs.slice(1);
  const openingChar = firstPara.charAt(0);
  const openingRest = firstPara.slice(1);

  return (
    <>
      {/* 1. Floating Editorial Masthead (desktop only; mobile uses transparent header) */}
      {!isMobile && (
        <div className="pointer-events-none absolute top-5 start-6 z-10 max-w-md">
          <motion.div
            key={chapter.id}
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-block rounded-2xl border border-amber-200/15 bg-[#081020]/62 px-4 py-2.5 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200/90">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: chapter.accentColor }}
                aria-hidden="true"
              />
              <span>
                {t.common.chapter} {chapter.chapterNumber}
              </span>
              <span>·</span>
              <span>{story.placeLabel}</span>
            </div>
            <h2 className="mt-0.5 font-display text-3xl font-semibold tracking-wide text-[#fbf6ee] drop-shadow">
              {story.chapterTitle}
            </h2>
            <p className="font-display text-sm italic text-amber-100/85 sm:text-base">
              {story.subtitle}
            </p>
          </motion.div>
        </div>
      )}

      {/* 2A. Mobile Box-Free Bottom Gradient Cinema Subtitles */}
      {!state.journalOpen && isMobile && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center bg-gradient-to-t from-[#060b16]/90 via-[#060b16]/52 to-transparent px-4 pt-16 pb-[max(4.85rem,calc(env(safe-area-inset-bottom)+4.35rem))]">
          {mobileTextHidden ? (
            <div className="pointer-events-auto flex w-full justify-end">
              <button
                type="button"
                onClick={() => setMobileTextHidden(false)}
                aria-label={t.panel.showSubtitlesAria}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#091224]/60 text-amber-200 backdrop-blur-md cursor-pointer"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex w-full max-w-md flex-col items-center text-center">
              <div
                className="pointer-events-auto w-full"
                onTouchStart={(e) => {
                  touchStartX.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchStartX.current === null) return;
                  const endX =
                    e.changedTouches[0]?.clientX ?? touchStartX.current;
                  const delta = endX - touchStartX.current;
                  touchStartX.current = null;
                  if (Math.abs(delta) > 36) {
                    justSwipedRef.current = true;
                    window.setTimeout(() => {
                      justSwipedRef.current = false;
                    }, 250);
                    const rtlFactor = isRtl ? -1 : 1;
                    cycleBeat(((delta < 0 ? 1 : -1) * rtlFactor) as -1 | 1);
                  }
                }}
              >
                <div className="flex items-center justify-center gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                    <BidiText text={displayedBeat?.label ?? ""} />
                  </p>
                  {storyBeats.length > 1 && (
                    <span
                      dir="ltr"
                      className="rounded-full border border-amber-200/25 bg-[#091224]/70 px-2 py-0.5 text-[10px] font-mono text-amber-200/90"
                    >
                      {activeHotspot
                        ? "✦"
                        : `${safeBeatIndex + 1}/${storyBeats.length}`}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileTextHidden(true);
                    }}
                    aria-label={t.panel.hideSubtitlesAria}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-[#091224]/65 text-[#dce6f5]/80 backdrop-blur-md transition-colors hover:text-white cursor-pointer"
                  >
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-1.5 flex items-center gap-1.5">
                  {storyBeats.length > 1 && (
                    <button
                      type="button"
                      onClick={() => cycleBeat(-1)}
                      aria-label={t.panel.prevStoryLineAria}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-200/30 bg-[#091224]/75 text-amber-200 backdrop-blur-md transition-colors hover:bg-white/15 active:scale-95 cursor-pointer"
                    >
                      {isRtl ? (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  )}

                  <div
                    role="presentation"
                    onClick={() => {
                      if (justSwipedRef.current) return;
                      if (storyBeats.length > 1) cycleBeat(1);
                    }}
                    className="min-w-0 flex-1 rounded-xl px-1 py-0.5 text-center transition-opacity active:opacity-80 cursor-pointer"
                  >
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={`${chapter.id}-${locale}-${activeHotspot?.id ?? safeBeatIndex}`}
                        initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.25 }}
                        className="font-display text-[15px] leading-relaxed text-[#fbf6ee] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
                      >
                        {locale === "tn" ? "«" : "“"}
                        <BidiText text={displayedBeat?.text ?? ""} />
                        {locale === "tn" ? "»" : "”"}
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  {storyBeats.length > 1 && (
                    <button
                      type="button"
                      onClick={() => cycleBeat(1)}
                      aria-label={t.panel.nextStoryLineAria}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/60 bg-amber-300/18 text-amber-100 backdrop-blur-md shadow-[0_0_12px_rgba(226,171,85,0.22)] transition-colors hover:bg-amber-300/30 active:scale-95 cursor-pointer"
                    >
                      {isRtl ? (
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                {storyBeats.length > 1 && (
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    {storyBeats.map((_, idx) => {
                      const active = !activeHotspot && idx === safeBeatIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (activeHotspot) selectHotspot(null);
                            setBeatIndex(idx);
                          }}
                          aria-label={`${idx + 1}/${storyBeats.length}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            active
                              ? "w-5 bg-amber-300"
                              : "w-1.5 bg-white/35 hover:bg-white/60"
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Single sleek floating action row */}
              <div className="pointer-events-auto mt-2.5 flex flex-wrap items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => openJournal("story")}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-white/20 bg-[#091224]/58 px-2.5 py-1 text-[11px] font-semibold text-[#fbf6ee] backdrop-blur-md cursor-pointer"
                >
                  <BookOpenText
                    className="h-3.5 w-3.5 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>{t.panel.journal}</span>
                </button>

                {chapter.hasRealPhotos ? (
                  <button
                    type="button"
                    onClick={() => openJournal("photos")}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-semibold text-[#14100d] shadow-md cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.panel.photosBtn(photosCount)}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={cycleMobileFocus}
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md cursor-pointer ${
                      activeHotspot
                        ? "border-amber-300 bg-amber-300/20 text-[#fbf6ee]"
                        : "border-white/20 bg-[#091224]/58 text-[#dce6f5]"
                    }`}
                  >
                    <MapPin
                      className="h-3.5 w-3.5 text-amber-300"
                      aria-hidden="true"
                    />
                    <span>
                      {activeHotspot ? t.panel.nextFocus : t.panel.focus}
                    </span>
                  </button>
                )}

                {videos.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openJournal("video")}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-amber-300/45 bg-amber-300/15 px-2.5 py-1 text-[11px] font-semibold text-amber-100 backdrop-blur-md cursor-pointer"
                  >
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.panel.clipBtn}</span>
                  </button>
                )}

                {nextChapter ? (
                  <button
                    type="button"
                    onClick={() => selectLocation(nextChapter.id, true)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-white/20 bg-[#091224]/58 px-2.5 py-1 text-[11px] font-semibold text-[#fbf6ee] backdrop-blur-md cursor-pointer"
                  >
                    <span>
                      {t.common.chapter} {nextChapter.chapterNumber}
                    </span>
                    <ArrowRight
                      className="h-3 w-3 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  allDiscovered && (
                    <button
                      type="button"
                      onClick={openFinal}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-3 py-1 text-[11px] font-semibold text-[#14100d] shadow-md cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.panel.letter}</span>
                    </button>
                  )
                )}

              </div>
            </div>
          )}
        </div>
      )}

      {/* 2B. Desktop Bottom Poetic Cinema Story Ribbon */}
      {!state.journalOpen && !isMobile && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-6">
          <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-amber-200/22 bg-[#091224]/84 px-5 py-3.5 text-[#f7f1e5] shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <div className="flex items-start gap-2">
              {storyBeats.length > 1 && (
                <button
                  type="button"
                  onClick={() => cycleBeat(-1)}
                  aria-label={t.panel.prevStoryLineAria}
                  className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-amber-200 hover:bg-white/12 cursor-pointer"
                >
                  {isRtl ? (
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300/90">
                    <BidiText text={displayedBeat?.label ?? ""} />
                  </p>
                  {!activeHotspot && storyBeats.length > 1 && (
                    <span
                      dir="ltr"
                      className="text-[10px] font-mono text-amber-200/65"
                    >
                      {safeBeatIndex + 1}/{storyBeats.length}
                    </span>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={`${chapter.id}-${locale}-${activeHotspot?.id ?? safeBeatIndex}`}
                    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="mt-1 font-display text-lg leading-relaxed text-[#fbf6ee]"
                  >
                    {locale === "tn" ? "«" : "“"}
                    <BidiText text={displayedBeat?.text ?? ""} />
                    {locale === "tn" ? "»" : "”"}
                  </motion.p>
                </AnimatePresence>
              </div>

              {storyBeats.length > 1 && (
                <button
                  type="button"
                  onClick={() => cycleBeat(1)}
                  aria-label={t.panel.nextStoryLineAria}
                  className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-amber-200 hover:bg-white/12 cursor-pointer"
                >
                  {isRtl ? (
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            {/* Compact Action Strip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {chapter.hotspots.map((spot) => {
                  const isActive = state.activeHotspotId === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleHotspotTap(spot.id)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                        isActive
                          ? "border-amber-300 bg-amber-300/20 text-[#fbf6ee]"
                          : "border-white/15 bg-white/6 text-[#dce6f5]/85 hover:border-amber-200/50"
                      }`}
                    >
                      <MapPin
                        className="h-3 w-3 text-amber-300"
                        aria-hidden="true"
                      />
                      <span>
                        <BidiText text={spot.label} />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openJournal("story")}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-amber-200/35 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#fbf6ee] hover:bg-white/18 cursor-pointer"
                >
                  <BookOpenText
                    className="h-3.5 w-3.5 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>{t.panel.journal}</span>
                </button>

                {chapter.hasRealPhotos && (
                  <button
                    type="button"
                    onClick={() => openJournal("photos")}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-semibold text-[#14100d] hover:brightness-105 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.panel.photosBtn(photosCount)}</span>
                  </button>
                )}

                {videos.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openJournal("video")}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-300/15 px-3 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-300/25 cursor-pointer"
                  >
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.panel.clipBtn}</span>
                  </button>
                )}

                {nextChapter ? (
                  <button
                    type="button"
                    onClick={() => selectLocation(nextChapter.id, false)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[11px] font-semibold text-[#fbf6ee] hover:bg-white/16 cursor-pointer"
                  >
                    <span>{t.panel.next}</span>
                    <ArrowRight
                      className="h-3 w-3 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  allDiscovered && (
                    <button
                      type="button"
                      onClick={openFinal}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-3.5 py-1 text-[11px] font-semibold text-[#14100d] cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.panel.letter}</span>
                    </button>
                  )
                )}
              </div>
            </div>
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
            className={`fixed inset-0 z-40 flex justify-center bg-[#040812]/65 backdrop-blur-md ${
              isMobile ? "items-end p-0" : "items-center p-6"
            }`}
            onClick={closeJournal}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={`${story.chapterTitle} — ${t.panel.journal}`}
              initial={
                reducedMotion
                  ? false
                  : isMobile
                    ? { opacity: 0, y: 40 }
                    : { opacity: 0, y: 20, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reducedMotion
                  ? undefined
                  : isMobile
                    ? { opacity: 0, y: 36 }
                    : { opacity: 0, y: 16 }
              }
              transition={{ duration: 0.28, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className={`relative flex w-full max-w-xl flex-col overflow-hidden text-[#f7f1e5] backdrop-blur-2xl ${
                isMobile
                  ? "max-h-[88dvh] rounded-t-[28px] border-t border-amber-200/28 bg-[#081020]/94 shadow-[0_-20px_70px_rgba(0,0,0,0.85)]"
                  : "max-h-[82dvh] rounded-3xl border border-amber-200/28 bg-[#0b1324]/95 shadow-[0_30px_90px_rgba(0,0,0,0.8)]"
              }`}
            >
              {/* Subtle accent radial wash */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-25"
                style={{
                  background: `radial-gradient(ellipse at 50% 0%, ${chapter.accentColor}, transparent 75%)`,
                }}
              />

              {/* Mobile Drag Handle */}
              {isMobile && (
                <div className="relative flex shrink-0 justify-center pt-2.5 pb-1">
                  <span
                    aria-hidden="true"
                    className="h-1 w-10 rounded-full bg-white/25"
                  />
                </div>
              )}

              <div className="relative flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-5 pt-3 pb-3.5 sm:px-6 sm:pt-4 sm:pb-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300/90">
                    {t.common.chapter} {chapter.chapterNumber} · {story.placeLabel}
                  </p>
                  <h3 className="mt-0.5 font-display text-2xl font-semibold text-[#fbf6ee] sm:text-3xl">
                    {story.chapterTitle}
                  </h3>
                  <p className="text-xs italic text-[#dce6f5]/75">
                    {story.subtitle}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <LanguageSwitcher compact />
                  <button
                    type="button"
                    onClick={closeJournal}
                    aria-label={t.panel.closeJournalAria}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white hover:bg-white/16 cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {tabs.length > 1 && (
                <div className="relative shrink-0 border-b border-white/10 px-4 py-2.5 sm:px-6">
                  <div
                    role="tablist"
                    aria-label={t.panel.tabsAria}
                    className="inline-flex w-full items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1 sm:w-auto"
                  >
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={state.journalTab === tab.id}
                        onClick={() => setJournalTab(tab.id)}
                        className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer sm:flex-none sm:px-4 ${
                          state.journalTab === tab.id
                            ? "bg-amber-300 text-[#14100d] shadow-sm"
                            : "text-[#dce6f5]/80 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="universe-scroll min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain touch-pan-y px-5 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
                {state.journalTab === "story" && (
                  <>
                    <div className="space-y-3.5 text-[15px] leading-[1.82] text-[#eef3fb] sm:text-base">
                      {!isRtl && firstPara ? (
                        <p>
                          <span className="float-start me-2.5 mt-1 font-display text-5xl font-semibold leading-[0.82] text-amber-300">
                            {openingChar}
                          </span>
                          <BidiText text={openingRest} />
                        </p>
                      ) : (
                        <p className="font-medium text-[#fbf6ee]">
                          <BidiText text={firstPara} />
                        </p>
                      )}

                      {restParas.map((para, idx) => (
                        <p key={idx} className="text-[#dce6f5]/92">
                          <BidiText text={para} />
                        </p>
                      ))}
                    </div>

                    <ul className="space-y-2.5 border-s-2 border-amber-300/35 ps-3.5 text-xs leading-relaxed text-[#dce6f5]/90 sm:text-sm">
                      {story.highlights.map((item, idx) => (
                        <li key={idx}>
                          <BidiText text={item} />
                        </li>
                      ))}
                    </ul>

                    {!chapter.hasRealPhotos && story.unphotographedNote && (
                      <div className="relative overflow-hidden rounded-2xl border border-amber-200/30 bg-[linear-gradient(135deg,rgba(28,39,64,0.88),rgba(14,22,38,0.92))] p-4 shadow-inner">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200">
                            <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.panel.unphotographedBadge}</span>
                          </span>
                          <span className="rounded-full border border-amber-300/40 bg-amber-300/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                            {t.panel.keptInHeart}
                          </span>
                        </div>
                        <p className="mt-2 font-display text-base italic leading-relaxed text-[#fbf6ee]">
                          {locale === "tn" ? "«" : "“"}
                          <BidiText text={story.unphotographedNote} />
                          {locale === "tn" ? "»" : "”"}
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
                      poster={vid.poster}
                      title={vid.caption}
                      description={vid.description}
                      darkSurface
                    />
                  ))}

                {/* Journal Footer Navigation CTA */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={closeJournal}
                    className="inline-flex min-h-[38px] items-center rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-[#dce6f5] hover:bg-white/12 cursor-pointer"
                  >
                    {t.common.backToScene}
                  </button>

                  {nextChapter ? (
                    <button
                      type="button"
                      onClick={() => selectLocation(nextChapter.id, isMobile)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-4 py-1.5 text-xs font-semibold text-[#17120e] shadow-md hover:brightness-105 cursor-pointer"
                    >
                      <span>
                        {t.panel.nextChapterPrefix}: {nextChapter.hubLabel}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    allDiscovered && (
                      <button
                        type="button"
                        onClick={openFinal}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-4 py-1.5 text-xs font-semibold text-[#17120e] shadow-md hover:brightness-105 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.panel.openBirthdayLetter}</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
