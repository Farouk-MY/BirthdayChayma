"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, BookOpen, Compass } from "lucide-react";
import { getChapterConfig } from "@/src/data/locations";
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
    setForce2D,
  } = useAppState();
  const quality = useDeviceQuality();
  const [contextLost, setContextLost] = useState(false);
  const [hoveredChapter, setHoveredChapter] = useState<ChapterConfig | null>(
    null
  );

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

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#081020] text-[#f7f1e5]">
      {/* Top Minimal Cinema Header */}
      <header className="z-30 flex shrink-0 items-center justify-between gap-2 border-b border-amber-200/15 bg-[#091224]/88 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          {activeChapter ? (
            <button
              type="button"
              onClick={returnToHub}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-white/8 px-3 py-1 text-xs font-semibold text-[#f7f1e5] transition-colors hover:bg-white/15 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hub</span>
            </button>
          ) : (
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/30 bg-amber-300/12 text-amber-200">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
          )}

          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold leading-tight text-[#fbf6ee] sm:text-xl">
              {activeChapter ? activeChapter.title : "OUR LITTLE UNIVERSE"}
            </p>
            <p className="truncate text-[11px] text-[#dce6f5]/75">
              {activeChapter
                ? activeChapter.placeLabel
                : "Happy Birthday, Vampira · Choose a memory medallion"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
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
      <main className="relative min-h-0 flex-1 overflow-hidden">
        {quality.isReady ? (
          <WorldCanvas
            quality={quality}
            onWebGLContextLost={() => setContextLost(true)}
            onHoverChapter={setHoveredChapter}
          />
        ) : (
          <LoadingScreen dark />
        )}

        {/* Single Clean Poetic Whisper on the Hub (no duplicate button row) */}
        {!state.activeLocation && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center px-4">
            <p className="rounded-full border border-amber-200/20 bg-[#081020]/78 px-4 py-1.5 text-center text-xs text-[#efe7d8]/90 shadow-lg backdrop-blur-md transition-all">
              {hoveredChapter ? (
                <span>
                  <span className="font-semibold text-amber-200">
                    Chapter {hoveredChapter.chapterNumber} · {hoveredChapter.hubLabel}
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
