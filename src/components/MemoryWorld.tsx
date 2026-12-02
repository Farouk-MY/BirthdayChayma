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
import { useAppState } from "@/src/app/AppState";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { useI18n } from "@/src/i18n/I18nContext";
import {
  getLocalizedChapter,
  getLocalizedChapters,
  getLocalizedSiteContent,
} from "@/src/i18n/content";
import { LoadingScreen } from "@/src/components/LoadingScreen";
import { LocationPanel } from "@/src/components/LocationPanel";
import { BidiText, LanguageSwitcher } from "@/src/components/LanguageSwitcher";
import { MemoryNavigation } from "@/src/components/MemoryNavigation";
import { PhotoViewer } from "@/src/components/PhotoViewer";
import { WebGLFallback } from "@/src/components/WebGLFallback";
import { SoundToggle } from "@/src/components/SoundToggle";
import { soundEngine, toneToAmbientMood } from "@/src/utils/soundEngine";
import type { LocationId } from "@/src/types";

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
  const { locale, isRtl, t } = useI18n();
  const site = getLocalizedSiteContent(locale);
  const chapters = getLocalizedChapters(locale);

  const [contextLost, setContextLost] = useState(false);
  const [hoveredChapterId, setHoveredChapterId] = useState<LocationId | null>(
    null
  );
  const [mobileHubIndex, setMobileHubIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const activeChapter = state.activeLocation
    ? getLocalizedChapter(state.activeLocation, locale)
    : null;
  const hoveredChapter = hoveredChapterId
    ? getLocalizedChapter(hoveredChapterId, locale)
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
    ((mobileHubIndex % chapters.length) + chapters.length) % chapters.length;
  const focusedMobileChapter = chapters[safeIndex];

  const stepMobileHub = (delta: number) => {
    soundEngine.playHotspotPing();
    setMobileHubIndex(
      (prev) => (prev + delta + chapters.length) % chapters.length
    );
  };

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#081020] text-[#f7f1e5]">
      {/* Top Minimal Cinema Header (transparent gradient overlay on mobile, frosted bar on desktop) */}
      <header
        className={
          quality.isMobile
            ? "pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 bg-gradient-to-b from-[#060b16]/85 via-[#060b16]/40 to-transparent px-3 pt-[max(0.7rem,env(safe-area-inset-top))] pb-6"
            : "z-30 flex shrink-0 items-center justify-between gap-2 border-b border-amber-200/15 bg-[#091224]/88 px-5 py-2.5 backdrop-blur-md"
        }
      >
        <div className="pointer-events-auto flex min-w-0 items-center gap-2">
          {activeChapter ? (
            <button
              type="button"
              onClick={returnToHub}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/65 px-3 py-1 text-xs font-semibold text-[#f7f1e5] backdrop-blur-md transition-colors hover:bg-white/15 cursor-pointer"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 rtl:rotate-180"
                aria-hidden="true"
              />
              <span>{t.common.hub}</span>
            </button>
          ) : (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-300/30 bg-amber-300/12 text-amber-200 backdrop-blur-md">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
          )}

          <div className="min-w-0">
            <p className="truncate font-display text-base font-semibold leading-tight text-[#fbf6ee] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:text-xl">
              {activeChapter ? activeChapter.title : site.title}
            </p>
            <p className="truncate text-[11px] text-[#dce6f5]/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
              {activeChapter ? (
                activeChapter.placeLabel
              ) : quality.isMobile ? (
                t.hub.headerSubtitleMobile
              ) : (
                <BidiText text={t.hub.headerSubtitleDesktop} />
              )}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="hidden lg:inline-flex items-center rounded-full border border-amber-200/20 bg-white/5 px-3 py-1 text-[11px] font-medium text-amber-100/90">
            {t.hub.discoveredCounter(visitedCount, totalLocations)}
          </span>

          <LanguageSwitcher compact={quality.isMobile} />

          <SoundToggle />

          <button
            type="button"
            onClick={() => setForce2D(true)}
            title={t.hub.view2DTooltip}
            aria-label={t.hub.view2DTooltip}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/65 px-2.5 py-1 text-xs font-medium text-[#f7f1e5] backdrop-blur-md transition-colors hover:bg-white/15 sm:px-3 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.hub.view2D}</span>
          </button>
        </div>
      </header>

      {/* Main 3D Stage (kept LTR spatially so WebGL coordinates never mirror in RTL) */}
      <main
        dir="ltr"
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
            const dirFactor = isRtl ? -1 : 1;
            stepMobileHub((delta < 0 ? 1 : -1) * dirFactor);
          }
        }}
      >
        {quality.isReady ? (
          <WorldCanvas
            quality={quality}
            onWebGLContextLost={() => setContextLost(true)}
            onHoverChapter={(ch) => setHoveredChapterId(ch ? ch.id : null)}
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
          <div
            dir={t.dir}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center bg-gradient-to-t from-[#060b16]/88 via-[#060b16]/42 to-transparent px-4 pt-12 pb-[max(4.9rem,calc(env(safe-area-inset-bottom)+4.5rem))] text-center"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              {t.common.chapter} {focusedMobileChapter.chapterNumber}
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
                aria-label={t.hub.prevMedallionAria}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#091224]/55 text-amber-200 backdrop-blur-md active:scale-95 cursor-pointer"
              >
                {isRtl ? (
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => selectLocation(focusedMobileChapter.id, true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d9825b] to-[#e2ab55] px-5 py-2 text-xs font-semibold text-[#17120e] shadow-[0_6px_22px_rgba(217,130,91,0.45)] active:scale-95 cursor-pointer"
              >
                <span>{t.hub.stepInside}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 rtl:rotate-180"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => stepMobileHub(1)}
                aria-label={t.hub.nextMedallionAria}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#091224]/55 text-amber-200 backdrop-blur-md active:scale-95 cursor-pointer"
              >
                {isRtl ? (
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="pointer-events-auto mt-2.5 flex items-center gap-1.5">
              {chapters.map((loc, idx) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playHotspotPing();
                    setMobileHubIndex(idx);
                  }}
                  aria-label={t.hub.focusMedallionAria(loc.hubLabel)}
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
          <div
            dir={t.dir}
            className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center px-4"
          >
            <p className="rounded-full border border-amber-200/20 bg-[#081020]/78 px-4 py-1.5 text-center text-xs text-[#efe7d8]/90 shadow-lg backdrop-blur-md transition-all">
              {hoveredChapter ? (
                <span>
                  <span className="font-semibold text-amber-200">
                    {t.common.chapter} {hoveredChapter.chapterNumber} ·{" "}
                    {hoveredChapter.hubLabel}
                  </span>{" "}
                  — <span className="italic">{hoveredChapter.subtitle}</span>
                </span>
              ) : (
                t.hub.desktopIdleWhisper
              )}
            </p>
          </div>
        )}

        <div dir={t.dir}>
          <LocationPanel />
        </div>
      </main>

      {/* Persistent Chronological Bottom Bar */}
      <MemoryNavigation />

      {/* Fullscreen Photograph Lightbox */}
      <PhotoViewer />
    </div>
  );
}
