"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
} from "lucide-react";
import { LOCATIONS, getChapterConfig } from "@/src/data/locations";
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { LoadingScreen } from "@/src/components/LoadingScreen";
import { LocationPanel } from "@/src/components/LocationPanel";
import { MemoryNavigation } from "@/src/components/MemoryNavigation";
import { PhotoViewer } from "@/src/components/PhotoViewer";
import { WebGLFallback } from "@/src/components/WebGLFallback";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine, toneToAmbientMood } from "@/src/utils/soundEngine";
import type { ChapterConfig } from "@/src/types";

const WorldCanvas = dynamic(() => import("@/src/components/WorldCanvas"), {
  ssr: false,
  loading: () => <LoadingScreen dark />,
});

export function MemoryWorld() {
  const {
    state,
    visitedCount,
    totalLocations,
    returnToHub,
    selectLocation,
    setForce2D,
  } = useAppState();
  const quality = useDeviceQuality();
  const [contextLost, setContextLost] = useState(false);
  const [hoveredChapter, setHoveredChapter] = useState<ChapterConfig | null>(
    null
  );
  const [mobileHubIndex, setMobileHubIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const activeChapter = state.activeLocation
    ? getChapterConfig(state.activeLocation)
    : null;

  useEffect(() => {
    const mood = toneToAmbientMood(activeChapter?.themeTone);
    soundEngine.setAmbientMood(mood);
    soundEngine.playPortalChime(activeChapter?.themeTone);
  }, [activeChapter?.id, activeChapter?.themeTone]);

  if (quality.isReady && (!quality.webglSupported || contextLost)) {
    return <WebGLFallback reason="unsupported" canReturnTo3D={false} />;
  }

  if (state.force2DMode) {
    return (
      <WebGLFallback
        reason="2d-mode"
        canReturnTo3D={quality.webglSupported && !contextLost}
      />
    );
  }

  const safeIndex =
    ((mobileHubIndex % LOCATIONS.length) + LOCATIONS.length) % LOCATIONS.length;
  const focusedMobileChapter = LOCATIONS[safeIndex];

  const stepMobileHub = (delta: number) => {
    soundEngine.playHotspotPing();
    setMobileHubIndex(
      (prev) => (prev + delta + LOCATIONS.length) % LOCATIONS.length
    );
  };

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#081020] text-[#f7f1e5]">
      {/* Top Minimal Cinema Header (transparent gradient overlay on mobile, frosted bar on desktop) */}
      <header
        className={
          quality.isMobile
            ? "pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 bg-gradient-to-b from-[#060b16]/85 via-[#060b16]/40 to-transparent px-3.5 pt-[max(0.7rem,env(safe-area-inset-top))] pb-6"
            : "z-30 flex shrink-0 items-center justify-between gap-2 border-b border-amber-200/15 bg-[#091224]/88 px-5 py-2.5 backdrop-blur-md"
        }
      >
        <div className="pointer-events-auto flex min-w-0 items-center gap-2.5">
          {activeChapter ? (
            <button
              type="button"
              onClick={returnToHub}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/65 px-3 py-1 text-xs font-semibold text-[#f7f1e5] backdrop-blur-md transition-colors hover:bg-white/15 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hub</span>
            </button>
          ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/30 bg-amber-300/12 text-amber-200 backdrop-blur-md">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
          )}

          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold leading-tight text-[#fbf6ee] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:text-xl">
              {activeChapter ? activeChapter.title : "OUR LITTLE UNIVERSE"}
            </p>
            <p className="truncate text-[11px] text-[#dce6f5]/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
              {activeChapter
                ? activeChapter.placeLabel
                : quality.isMobile
                  ? "Swipe to turn the 3D medallions"
                  : "Happy Birthday, Vampira · Choose a memory medallion"}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          <span className="hidden md:inline-flex items-center rounded-full border border-amber-200/20 bg-white/5 px-3 py-1 text-[11px] font-medium text-amber-100/90">
            {visitedCount}/{totalLocations} Discovered
          </span>

          <SoundToggle />

          <button
            type="button"
            onClick={() => setForce2D(true)}
            title="Switch to 2D Storybook View"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-white/8 px-3 py-1 text-xs font-medium text-[#f7f1e5] transition-colors hover:bg-white/15 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">2D View</span>
          </button>
        </div>
      </header>

      {/* Main 3D Stage + Editorial Story Overlays */}
      <main
        className="relative min-h-0 flex-1 overflow-hidden"
        onTouchStart={(e) => {
          if (!quality.isMobile || state.activeLocation) return;
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (!quality.isMobile || state.activeLocation) return;
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(delta) > 36) {
            stepMobileHub(delta < 0 ? 1 : -1);
          }
        }}
      >
        {quality.isReady ? (
          <WorldCanvas
            quality={quality}
            onWebGLContextLost={() => setContextLost(true)}
            onHoverChapter={setHoveredChapter}
            mobileHubIndex={safeIndex}
            onChangeMobileIndex={(idx) => {
              soundEngine.playHotspotPing();
              setMobileHubIndex(idx);
            }}
          />
        ) : (
          <LoadingScreen dark />
        )}

        {/* Mobile Box-Free Floating Hub Controls (sea & sunset horizon stay visible) */}
        {!state.activeLocation && quality.isMobile && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center bg-gradient-to-t from-[#060b16]/88 via-[#060b16]/42 to-transparent px-4 pt-12 pb-[max(4.9rem,calc(env(safe-area-inset-bottom)+4.5rem))] text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-300/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              Chapter {focusedMobileChapter.chapterNumber}
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#fbf6ee] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              {focusedMobileChapter.hubLabel}
            </h2>
            <p className="mt-0.5 max-w-xs text-xs italic text-[#efe7d8]/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              {focusedMobileChapter.subtitle}
            </p>

            <div className="pointer-events-auto mt-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => stepMobileHub(-1)}
                aria-label="Previous memory medallion"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#091224]/55 text-amber-200 backdrop-blur-md active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => selectLocation(focusedMobileChapter.id, true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-5 py-2 text-xs font-semibold text-[#17120e] shadow-[0_6px_22px_rgba(217,130,91,0.45)] active:scale-95 cursor-pointer"
              >
                <span>Step Inside</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => stepMobileHub(1)}
                aria-label="Next memory medallion"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#091224]/55 text-amber-200 backdrop-blur-md active:scale-95 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="pointer-events-auto mt-2.5 flex items-center gap-1.5">
              {LOCATIONS.map((loc, idx) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playHotspotPing();
                    setMobileHubIndex(idx);
                  }}
                  aria-label={`Focus ${loc.hubLabel}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex ? "w-5 bg-amber-300" : "w-1.5 bg-white/35"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Desktop Poetic Whisper on the Hub */}
        {!state.activeLocation && !quality.isMobile && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center px-4">
            <p className="rounded-full border border-amber-200/20 bg-[#081020]/78 px-4 py-1.5 text-center text-xs text-[#efe7d8]/90 shadow-lg backdrop-blur-md transition-all">
              {hoveredChapter ? (
                <span>
                  <span className="font-semibold text-amber-200">
                    Chapter {hoveredChapter.chapterNumber} ·{" "}
                    {hoveredChapter.hubLabel}
                  </span>{" "}
                  — <span className="italic">{hoveredChapter.subtitle}</span>
                </span>
              ) : (
                "Click a glowing memory medallion to step inside · Drag gently for 3D parallax"
              )}
            </p>
          </div>
        )}

        <LocationPanel />
      </main>

      {/* Persistent Chronological Bottom Bar */}
      <MemoryNavigation />

      {/* Fullscreen Aspect-Preserving Photo Lightbox */}
      <PhotoViewer />
    </div>
  );
}
