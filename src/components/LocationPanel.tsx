"use client";

import React from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  MapPin,
  Sparkles,
} from "lucide-react";
import { LOCATIONS, getChapterConfig } from "@/src/data/locations";
import { MEMORY_STORIES } from "@/src/data/memories";
import {
  getOptionalLocationVideo,
  getVideosByLocation,
} from "@/src/data/media";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { MemoryGallery } from "@/src/components/MemoryGallery";
import { VideoPlayer } from "@/src/components/VideoPlayer";

export function LocationPanel() {
  const {
    state,
    allDiscovered,
    selectHotspot,
    selectLocation,
    setPanelExpanded,
    revealMirror,
    openFinal,
  } = useAppState();
  const { isMobile } = useDeviceQuality();

  if (!state.activeLocation) {
    return null;
  }

  const chapter = getChapterConfig(state.activeLocation);
  const story = MEMORY_STORIES[state.activeLocation];
  const videos = getVideosByLocation(state.activeLocation);
  const optionalVideo = getOptionalLocationVideo(state.activeLocation);

  const activeHotspot = state.activeHotspotId
    ? chapter.hotspots.find((h) => h.id === state.activeHotspotId) ?? null
    : null;

  const currentIdx = LOCATIONS.findIndex((l) => l.id === chapter.id);
  const nextChapter =
    currentIdx >= 0 && currentIdx < LOCATIONS.length - 1
      ? LOCATIONS[currentIdx + 1]
      : null;

  const handleHotspotTap = (hotspotId: string) => {
    const target = chapter.hotspots.find((h) => h.id === hotspotId);
    if (!target) return;
    if (target.action === "navigate" && target.targetLocationId) {
      selectLocation(target.targetLocationId, isMobile);
      return;
    }
    selectHotspot(hotspotId, true);
    if (chapter.id === "dar-el-anbar" && hotspotId === "mirror-alcove") {
      revealMirror();
    }
  };

  return (
    <aside
      aria-label={`${story.chapterTitle} story panel`}
      className={`pointer-events-auto z-20 flex flex-col border border-amber-200/20 bg-[#0b1324]/88 text-[#f7f1e5] shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-300 ${
        isMobile
          ? "absolute inset-x-2.5 bottom-2.5 rounded-2xl max-h-[60dvh]"
          : "absolute top-4 right-4 bottom-4 w-[395px] rounded-3xl"
      }`}
    >
      {/* Header / Mobile Peek Toggle */}
      <div className="flex items-start justify-between gap-3 px-4 py-3 sm:px-5 sm:pt-5 sm:pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200/80">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: chapter.accentColor }}
              aria-hidden="true"
            />
            <span>Chapter {chapter.chapterNumber}</span>
            <span>·</span>
            <span className="truncate">{story.placeLabel}</span>
          </div>

          <h2 className="mt-1 font-display text-2xl font-semibold tracking-wide text-[#fbf6ee] sm:text-3xl">
            {story.chapterTitle}
          </h2>
          <p className="text-xs italic text-[#dce6f5]/80 sm:text-sm">
            {story.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPanelExpanded(!state.panelExpanded)}
          aria-expanded={state.panelExpanded}
          aria-label={
            state.panelExpanded ? "Collapse story panel" : "Expand story panel"
          }
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-200/25 bg-white/8 text-[#fbf6ee] transition-colors hover:bg-white/15 cursor-pointer"
        >
          {state.panelExpanded ? (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Scrollable Body */}
      {(state.panelExpanded || !isMobile) && (
        <div
          className={`universe-scroll flex-1 space-y-4 overflow-y-auto px-4 pb-4 sm:px-5 sm:pb-5 ${
            !state.panelExpanded && !isMobile ? "hidden" : ""
          }`}
        >
          {/* Accessible Hotspot Zoom Chips */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dce6f5]/60">
              Focus in Scene
            </p>
            <div className="flex flex-wrap gap-1.5">
              {chapter.hotspots.map((hotspot) => {
                const isActive = state.activeHotspotId === hotspot.id;
                return (
                  <button
                    key={hotspot.id}
                    type="button"
                    onClick={() => handleHotspotTap(hotspot.id)}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? "border-amber-300 bg-amber-300/20 font-semibold text-[#fbf6ee]"
                        : "border-white/15 bg-white/6 text-[#e8effa] hover:border-amber-200/50"
                    }`}
                  >
                    <MapPin className="h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{hotspot.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Hotspot Note */}
          {activeHotspot && (
            <div className="rounded-2xl border border-amber-300/35 bg-amber-300/12 px-3.5 py-2.5 text-xs leading-relaxed text-[#fbf6ee]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                {activeHotspot.label}
              </p>
              <p className="mt-1">{activeHotspot.storyNote}</p>
            </div>
          )}

          {/* Core Memory Story */}
          <div className="space-y-2.5 text-sm leading-relaxed text-[#eef3fb]">
            <p>{story.primaryMessage}</p>
            {story.secondaryMessage && (
              <p className="text-[#dce6f5]/85">{story.secondaryMessage}</p>
            )}
          </div>

          {/* Unphotographed Keepsake Card */}
          {!chapter.hasRealPhotos && story.unphotographedNote && (
            <div className="rounded-2xl border border-sky-200/20 bg-[#14223a]/75 p-3.5 text-xs leading-relaxed text-[#dce6f5]">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unphotographed Memory</span>
              </div>
              <p>{story.unphotographedNote}</p>
            </div>
          )}

          {/* Real Photographs Gallery */}
          {chapter.hasRealPhotos && (
            <MemoryGallery
              locationId={chapter.id}
              mirrorPrompt={story.mirrorPrompt}
              darkSurface
            />
          )}

          {/* Real Personal Videos */}
          {videos.map((video) => (
            <VideoPlayer
              key={video.id}
              src={video.src}
              title={video.caption}
              description={video.description}
              darkSurface
            />
          ))}

          {/* Optional Future Video Slot */}
          {videos.length === 0 && (
            <VideoPlayer
              src={optionalVideo.src}
              title={optionalVideo.title}
              description={optionalVideo.description}
              darkSurface
              optionalSlot
            />
          )}

          {/* Next Chapter or Final Experience */}
          <div className="pt-1">
            {nextChapter ? (
              <button
                type="button"
                onClick={() => selectLocation(nextChapter.id, isMobile)}
                className="inline-flex min-h-[42px] w-full items-center justify-between rounded-2xl border border-amber-200/25 bg-white/8 px-4 py-2.5 text-xs font-semibold text-[#fbf6ee] transition-colors hover:bg-white/14 cursor-pointer"
              >
                <span>
                  Next: {nextChapter.hubLabel} ({nextChapter.title})
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              allDiscovered && (
                <button
                  type="button"
                  onClick={openFinal}
                  className="inline-flex min-h-[44px] w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-4 py-2.5 text-xs font-semibold text-[#17120e] shadow-md hover:brightness-105 cursor-pointer"
                >
                  <span>Open Birthday Letter for Vampira</span>
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              )
            )}
          </div>
        </div>
      )}

      {!state.panelExpanded && !isMobile && (
        <div className="px-5 pb-4 text-xs text-amber-200/80">
          <button
            type="button"
            onClick={() => setPanelExpanded(true)}
            className="underline underline-offset-4 hover:text-amber-100 cursor-pointer"
          >
            Open story & memories
          </button>
        </div>
      )}
    </aside>
  );
}
