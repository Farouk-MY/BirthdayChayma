"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lock,
  Sparkles,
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
    lockVault,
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
  const constellationBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hubPlaqueRefs = useRef<
    Partial<Record<LocationId, HTMLButtonElement | null>>
  >({});
  const handleProjectPlaques = React.useCallback(
    (
      coords: Partial<
        Record<LocationId, { x: number; y: number; visible: boolean }>
      >
    ) => {
      for (const [id, pt] of Object.entries(coords)) {
        const el = hubPlaqueRefs.current[id as LocationId];
        if (!el || !pt) continue;
        el.style.setProperty(
          "transform",
          `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -50%)`
        );
        el.style.setProperty("opacity", pt.visible ? "1" : "0");
      }
    },
    []
  );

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

  if (!quality.isReady) {
    return (
      <div className="h-dvh w-full bg-[#081020]">
        <LoadingScreen dark />
      </div>
    );
  }

  if (!quality.webglSupported || contextLost) {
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

  const headerTitle = activeChapter ? activeChapter.title : site.title;
  const headerSubtitle = activeChapter ? (
    activeChapter.placeLabel
  ) : quality.isMobile ? (
    t.hub.headerSubtitleMobile
  ) : (
    <BidiText text={t.hub.headerSubtitleDesktop} />
  );

  const counterBadge = (
    <span
      aria-label={t.hub.discoveredCounter(visitedCount, totalLocations)}
      className="inline-flex items-center gap-1 rounded-full border border-amber-200/22 bg-[#091224]/70 px-2.5 py-1 text-[11px] font-medium text-amber-100/90 backdrop-blur-md"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden="true" />
      <span className={quality.isMobile ? undefined : "sm:hidden"} dir="ltr">
        {visitedCount}/{totalLocations}
      </span>
      {!quality.isMobile && (
        <span className="hidden sm:inline">
          {t.hub.discoveredCounter(visitedCount, totalLocations)}
        </span>
      )}
    </span>
  );

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#081020] text-[#f7f1e5]">
      {/* Top Minimal Cinema Header (transparent gradient overlay on mobile, frosted bar on desktop) */}
      <header
        key={quality.isMobile ? "world-header-mobile" : "world-header-desktop"}
        className={
          quality.isMobile
            ? "pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col gap-1 bg-gradient-to-b from-[#060b16]/88 via-[#060b16]/48 to-transparent px-3 pt-[max(0.65rem,env(safe-area-inset-top))] pb-5"
            : "z-30 flex shrink-0 items-center justify-between gap-2 border-b border-amber-200/15 bg-[#091224]/88 px-5 py-2.5 backdrop-blur-md"
        }
      >
        <div
          className={
            quality.isMobile
              ? "pointer-events-auto flex w-full items-center justify-between gap-1"
              : "contents"
          }
        >
          <div className="pointer-events-auto flex min-w-0 items-center gap-1.5 sm:flex-1 sm:gap-2">
            {activeChapter ? (
              <button
                type="button"
                onClick={returnToHub}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-amber-200/25 bg-[#091224]/65 px-2.5 py-1 text-xs font-semibold text-[#f7f1e5] backdrop-blur-md transition-colors hover:bg-white/15 sm:h-auto sm:min-h-[38px] sm:gap-1.5 sm:px-3 cursor-pointer"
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

            {quality.isMobile ? (
              counterBadge
            ) : (
              <div className="min-w-0">
                <p className="truncate font-display text-base font-semibold leading-tight text-[#fbf6ee] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:text-xl rtl:leading-snug">
                  {headerTitle}
                </p>
                <p className="truncate text-[11px] text-[#dce6f5]/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                  {headerSubtitle}
                </p>
              </div>
            )}
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
            {!quality.isMobile && counterBadge}

            <LanguageSwitcher compact={quality.isMobile} />

            <SoundToggle />

            <button
              type="button"
              onClick={() => setForce2D(true)}
              title={t.hub.view2DTooltip}
              aria-label={t.hub.view2DTooltip}
              className="inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-full border border-amber-200/25 bg-[#091224]/65 text-xs font-medium text-[#f7f1e5] backdrop-blur-md transition-colors hover:bg-white/15 sm:h-auto sm:min-h-[38px] sm:w-auto sm:px-3 sm:py-1 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {!quality.isMobile && (
                <span className="hidden sm:inline">{t.hub.view2D}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => void lockVault()}
              title={t.hub.lockVaultAria}
              aria-label={t.hub.lockVaultAria}
              className="inline-flex h-8 w-8 items-center justify-center gap-1 rounded-full border border-white/18 bg-[#091224]/65 text-xs font-medium text-[#dce6f5]/85 backdrop-blur-md transition-colors hover:border-amber-200/40 hover:bg-white/12 hover:text-white sm:h-auto sm:min-h-[38px] sm:w-auto sm:px-2.5 sm:py-1 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-amber-200/80" aria-hidden="true" />
              {!quality.isMobile && (
                <span className="hidden md:inline">{t.hub.lockVault}</span>
              )}
            </button>
          </div>
        </div>

        {quality.isMobile && (
          <div className="w-full min-w-0 px-0.5">
            <p className="font-display text-[17px] font-semibold leading-tight text-[#fbf6ee] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] rtl:leading-snug">
              {headerTitle}
            </p>
            <p className="truncate text-[11px] text-[#dce6f5]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
              {headerSubtitle}
            </p>
          </div>
        )}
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
        <WorldCanvas
          key="world-canvas"
          quality={quality}
          onWebGLContextLost={() => setContextLost(true)}
          onHoverChapter={(ch) => setHoveredChapterId(ch ? ch.id : null)}
          hoveredChapterId={hoveredChapterId}
          onProjectPlaques={handleProjectPlaques}
          mobileHubIndex={safeIndex}
          onChangeMobileIndex={(idx) => {
            soundEngine.playHotspotPing();
            setMobileHubIndex(idx);
          }}
        />

        {/* Native React DOM Nameplate Plaques Projected over Desktop Hub Medallions (zero R3F createRoot portals) */}
        {!state.activeLocation && !quality.isMobile && (
          <div
            key="desktop-hub-plaques"
            dir="ltr"
            className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
          >
            {chapters.map((loc) => {
              const visited = state.visitedLocations.includes(loc.id);
              const isHovered = hoveredChapterId === loc.id;
              return (
                <button
                  key={loc.id}
                  ref={(el) => {
                    hubPlaqueRefs.current[loc.id] = el;
                  }}
                  type="button"
                  dir={t.dir}
                  lang={t.htmlLang}
                  onClick={() => {
                    setHoveredChapterId(null);
                    selectLocation(loc.id, false);
                  }}
                  onMouseEnter={() => setHoveredChapterId(loc.id)}
                  onMouseLeave={() => setHoveredChapterId(null)}
                  style={{ left: 0, top: 0, opacity: 0 }}
                  className={`pointer-events-auto absolute cursor-pointer select-none whitespace-nowrap rounded-2xl border px-3.5 py-1.5 text-center shadow-[0_12px_30px_rgba(4,8,18,0.8)] backdrop-blur-xl transition-colors ${
                    isHovered
                      ? "border-amber-300/90 bg-[#0d182f]/94"
                      : visited
                        ? "border-amber-200/60 bg-[#091224]/90"
                        : "border-amber-200/38 bg-[#091224]/86"
                  }`}
                >
                  <p className="text-[10px] font-semibold text-amber-300 ltr:tracking-[0.16em] ltr:uppercase rtl:tracking-normal">
                    {t.hub.plaqueChapterPrefix} {loc.chapterNumber}
                    {visited ? " · ✓" : ""}
                  </p>
                  <p className="mt-0.5 font-display text-[14px] font-semibold leading-snug text-[#fbf6ee]">
                    {loc.hubLabel}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Mobile Box-Free Floating Hub Controls (sea & sunset horizon stay visible) */}
        {!state.activeLocation && quality.isMobile && (
          <div
            key="mobile-hub-controls"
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

        {/* Desktop Memory Constellation Bar & Poetic Whisper */}
        {!state.activeLocation && !quality.isMobile && (
          <div
            key="desktop-constellation-bar"
            dir={t.dir}
            className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center gap-2.5 px-4"
          >
            <div
              role="group"
              aria-label={t.hub.constellationAria}
              className="pointer-events-auto relative flex items-center gap-2 rounded-full border border-amber-200/32 bg-[#081020]/88 px-3.5 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.72)] backdrop-blur-xl sm:gap-3 sm:px-5"
            >
              {chapters.map((loc, idx) => {
                const isVisited = state.visitedLocations.includes(loc.id);
                const isHovered = hoveredChapterId === loc.id;
                const isFinale = loc.id === "casino-corniche";
                return (
                  <React.Fragment key={loc.id}>
                    {idx > 0 && (() => {
                      const segmentLit =
                        state.visitedLocations.includes(chapters[idx - 1].id) ||
                        isVisited;
                      return (
                        <span
                          aria-hidden="true"
                          className="flex w-5 items-center justify-center gap-1 sm:w-8"
                        >
                          <span
                            className={`h-px flex-1 rounded-full ${
                              segmentLit
                                ? "bg-gradient-to-r from-transparent via-amber-300/75 to-amber-200/80"
                                : "bg-sky-200/20"
                            }`}
                          />
                          <span
                            className={`h-1 w-1 rotate-45 rounded-[1px] ${
                              segmentLit
                                ? "bg-amber-200 shadow-[0_0_6px_rgba(252,211,77,0.85)]"
                                : "bg-sky-200/40"
                            }`}
                          />
                          <span
                            className={`h-px flex-1 rounded-full ${
                              segmentLit
                                ? "bg-gradient-to-r from-amber-200/80 via-amber-300/75 to-transparent"
                                : "bg-sky-200/20"
                            }`}
                          />
                        </span>
                      );
                    })()}
                    <button
                      ref={(el) => {
                        constellationBtnRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => {
                        setHoveredChapterId(null);
                        selectLocation(loc.id, false);
                      }}
                      onMouseEnter={() => setHoveredChapterId(loc.id)}
                      onMouseLeave={() => setHoveredChapterId(null)}
                      onFocus={() => setHoveredChapterId(loc.id)}
                      onBlur={() => setHoveredChapterId(null)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                          e.preventDefault();
                          const dirStep =
                            e.key === "ArrowRight"
                              ? isRtl
                                ? -1
                                : 1
                              : isRtl
                                ? 1
                                : -1;
                          const targetIdx =
                            (idx + dirStep + chapters.length) % chapters.length;
                          constellationBtnRefs.current[targetIdx]?.focus();
                        }
                      }}
                      aria-label={t.navigation.chapterAria(loc.chapterNumber, loc.hubLabel)}
                      className={`group inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3 py-1 text-[13px] font-medium transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                        isHovered
                          ? "border-amber-300/80 bg-amber-300/20 text-[#fbf6ee] shadow-[0_0_20px_rgba(226,171,85,0.3)]"
                          : isVisited
                            ? "border-amber-200/45 bg-white/10 text-[#fbf6ee]"
                            : "border-white/18 bg-white/[0.06] text-[#eef3fb] hover:border-amber-200/55 hover:bg-white/12"
                      }`}
                    >
                      <span
                        className="inline-flex h-4 w-4 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: isVisited ? loc.accentColor : "transparent",
                          border: isVisited ? "none" : `1.5px solid ${loc.accentColor}`,
                        }}
                        aria-hidden="true"
                      >
                        {isVisited ? (
                          <Check className="h-2.5 w-2.5 text-[#14100d]" strokeWidth={3} />
                        ) : isFinale ? (
                          <Sparkles className="h-2.5 w-2.5 text-sky-200" />
                        ) : (
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: loc.accentColor }}
                          />
                        )}
                      </span>
                      <span className="max-w-[9rem] truncate">{loc.hubLabel}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            <p className="rounded-full border border-amber-200/25 bg-[#081020]/84 px-4 py-1.5 text-center text-xs font-medium text-[#f5efe6] shadow-lg backdrop-blur-md transition-all">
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
