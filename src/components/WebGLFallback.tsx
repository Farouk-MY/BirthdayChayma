"use client";

import React from "react";
import { ArrowRight, Check, Compass, MapPin, Sparkles } from "lucide-react";
import { getVideosByLocation } from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useI18n } from "@/src/i18n/I18nContext";
import {
  getLocalizedChapter,
  getLocalizedChapters,
  getLocalizedMediaAsset,
  getLocalizedSiteContent,
  getLocalizedStory,
} from "@/src/i18n/content";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { MemoryGallery } from "@/src/components/MemoryGallery";
import { VideoPlayer } from "@/src/components/VideoPlayer";
import { MemoryNavigation } from "@/src/components/MemoryNavigation";
import { PhotoViewer } from "@/src/components/PhotoViewer";
import { SoundToggle } from "@/src/components/SoundToggle";

export function WebGLFallback({
  reason = "2d-mode",
  canReturnTo3D = false,
}: {
  reason?: "unsupported" | "2d-mode";
  canReturnTo3D?: boolean;
}) {
  const {
    state,
    allDiscovered,
    visitedCount,
    totalLocations,
    selectLocation,
    returnToHub,
    openFinal,
    setForce2D,
  } = useAppState();
  const { locale, t } = useI18n();
  const site = getLocalizedSiteContent(locale);
  const chapters = getLocalizedChapters(locale);

  const activeChapter = state.activeLocation
    ? getLocalizedChapter(state.activeLocation, locale)
    : null;
  const activeStory = state.activeLocation
    ? getLocalizedStory(state.activeLocation, locale)
    : null;
  const activeVideos = state.activeLocation
    ? getVideosByLocation(state.activeLocation).map((v) =>
        getLocalizedMediaAsset(v, locale)
      )
    : [];

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#081020] text-[#f7f1e5]">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/15 bg-[#091224]/90 px-4 py-3 backdrop-blur-md sm:flex-nowrap sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Compass
            className="h-5 w-5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="font-display text-base leading-tight font-semibold sm:truncate sm:text-xl rtl:leading-snug">
              {site.title}
            </p>
            <p className="text-[11px] text-[#dce6f5]/70">
              {reason === "unsupported"
                ? t.fallback.unsupportedSubtitle
                : t.fallback.mode2dSubtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher compact />
          <SoundToggle />
          {state.activeLocation && (
            <button
              type="button"
              onClick={returnToHub}
              className="min-h-[38px] rounded-full border border-white/20 bg-white/8 px-3 text-xs font-medium hover:bg-white/15 cursor-pointer"
            >
              {t.fallback.allChapters}
            </button>
          )}
          {canReturnTo3D && (
            <button
              type="button"
              onClick={() => setForce2D(false)}
              className="min-h-[38px] rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-3.5 text-xs font-semibold text-[#17120e] cursor-pointer"
            >
              {t.fallback.switchTo3D}
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 pb-20 sm:px-6 sm:py-8">
        {!activeChapter || !activeStory ? (
          <div className="space-y-6">
            <div className="rounded-3xl border border-amber-200/20 bg-[#0d172b] p-6 text-center shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200">
                <BidiText text={t.intro.badge} /> ·{" "}
                <span dir="ltr">
                  {visitedCount}/{totalLocations}
                </span>
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                {site.headline}
              </h1>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[#dce6f5]/80">
                {t.fallback.heroPrompt}
              </p>

              {/* 2D Memory Constellation Map */}
              <div
                role="group"
                aria-label={t.fallback.constellationAria}
                className="mx-auto mt-6 flex max-w-2xl items-center justify-between gap-1 rounded-2xl border border-amber-200/15 bg-[#081020]/70 px-3 py-3.5 sm:px-6"
              >
                {chapters.map((loc, idx) => {
                  const visited = state.visitedLocations.includes(loc.id);
                  return (
                    <React.Fragment key={loc.id}>
                      {idx > 0 && (() => {
                        const segmentLit =
                          visited ||
                          state.visitedLocations.includes(chapters[idx - 1].id);
                        return (
                          <div
                            aria-hidden="true"
                            className="flex flex-1 items-center gap-1.5 px-1"
                          >
                            <span
                              className={`h-px flex-1 transition-colors ${
                                segmentLit
                                  ? "bg-gradient-to-r from-amber-300/35 to-amber-200/85"
                                  : "border-t border-dotted border-sky-200/25"
                              }`}
                            />
                            <span
                              className={`h-1.5 w-1.5 rotate-45 rounded-[1px] transition-all ${
                                segmentLit
                                  ? "bg-amber-200 shadow-[0_0_8px_rgba(252,211,77,0.8)]"
                                  : "bg-sky-200/35"
                              }`}
                            />
                            <span
                              className={`h-px flex-1 transition-colors ${
                                segmentLit
                                  ? "bg-gradient-to-r from-amber-200/85 to-amber-300/35"
                                  : "border-t border-dotted border-sky-200/25"
                              }`}
                            />
                          </div>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => selectLocation(loc.id, false)}
                        aria-label={t.navigation.chapterAria(
                          loc.chapterNumber,
                          loc.hubLabel
                        )}
                        className="group flex flex-col items-center gap-1.5 rounded-xl px-1.5 py-1 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
                      >
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-full border transition-shadow sm:h-9 sm:w-9"
                          style={{
                            borderColor: loc.accentColor,
                            backgroundColor: visited
                              ? loc.accentColor
                              : "rgba(13, 23, 43, 0.9)",
                            boxShadow: visited
                              ? `0 0 18px ${loc.accentColor}66`
                              : "none",
                          }}
                        >
                          {visited ? (
                            <Check
                              className="h-4 w-4 text-[#14100d]"
                              strokeWidth={3}
                              aria-hidden="true"
                            />
                          ) : (
                            <span
                              dir="ltr"
                              className="font-display text-xs font-semibold text-[#fbf6ee]"
                            >
                              {loc.chapterNumber}
                            </span>
                          )}
                        </span>
                        <span className="max-w-[4.75rem] truncate text-[10px] font-medium text-[#dce6f5]/90 sm:max-w-none sm:text-[11px]">
                          {loc.hubLabel}
                        </span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {chapters.map((loc) => {
                const story = getLocalizedStory(loc.id, locale);
                const isVisited = state.visitedLocations.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => selectLocation(loc.id, false)}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-amber-200/20 bg-[#0d172b] text-start shadow-md transition-all hover:border-amber-300/60 cursor-pointer"
                  >
                    <div className="aspect-video w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={loc.artworkSrc}
                        alt={story.chapterTitle}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#dce6f5]/70">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: loc.accentColor }}
                              aria-hidden="true"
                            />
                            {t.common.chapter} {loc.chapterNumber}
                          </span>
                          {isVisited && (
                            <span className="inline-flex items-center gap-1 text-amber-300">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {t.fallback.visited}
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#fbf6ee]">
                          {story.chapterTitle}
                        </h2>
                        <p className="text-xs font-medium text-amber-200/85">
                          {story.placeLabel}
                        </p>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#dce6f5]/80">
                          <BidiText text={story.primaryMessage} />
                        </p>
                      </div>

                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">
                        <span>{t.fallback.openChapter}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 rtl:rotate-180"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {allDiscovered && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={openFinal}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-6 py-2.5 text-sm font-semibold text-[#17120e] shadow-md cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{t.fallback.openBirthdayLetterCta}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <article className="overflow-hidden rounded-3xl border border-amber-200/20 bg-[#0d172b] shadow-xl">
            <div className="aspect-video w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeChapter.artworkSrc}
                alt={activeStory.chapterTitle}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="space-y-6 p-5 sm:p-8">
              <div className="border-b border-white/10 pb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-200">
                  {t.common.chapter} {activeChapter.chapterNumber} ·{" "}
                  {activeStory.placeLabel}
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold text-[#fbf6ee] sm:text-4xl">
                  {activeStory.chapterTitle}
                </h1>
                <p className="mt-1 font-display text-lg italic text-[#dce6f5]/80">
                  {activeStory.subtitle}
                </p>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-[#eef3fb] sm:text-base">
                {activeStory.storyParagraphs.map((para, idx) => (
                  <p key={idx}>
                    <BidiText text={para} />
                  </p>
                ))}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {activeChapter.hotspots.map((spot) => (
                  <div
                    key={spot.id}
                    className="rounded-2xl border border-white/12 bg-white/5 p-3.5 text-xs leading-relaxed"
                  >
                    <p className="flex items-center gap-1.5 font-semibold text-amber-200">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        <BidiText text={spot.label} />
                      </span>
                    </p>
                    <p className="mt-1 text-[#dce6f5]/85">
                      <BidiText text={spot.storyNote} />
                    </p>
                  </div>
                ))}
              </div>

              {activeChapter.hasRealPhotos ? (
                <MemoryGallery
                  locationId={activeChapter.id}
                  mirrorPrompt={activeStory.mirrorPrompt}
                  darkSurface
                />
              ) : (
                activeStory.unphotographedNote && (
                  <div className="rounded-2xl border border-sky-200/20 bg-[#14223a] p-4 text-xs leading-relaxed text-[#dce6f5]">
                    <BidiText text={activeStory.unphotographedNote} />
                  </div>
                )
              )}

              {activeVideos.map((vid) => (
                <VideoPlayer
                  key={vid.id}
                  src={vid.src}
                  poster={vid.poster}
                  title={vid.caption}
                  description={vid.description}
                  darkSurface
                />
              ))}
            </div>
          </article>
        )}
      </main>

      <MemoryNavigation />
      <PhotoViewer />
    </div>
  );
}
