"use client";

import React, { Component, Suspense, lazy, useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import {
  HUB_CAMERA,
  MOBILE_HUB_CAMERA,
} from "@/src/data/locations";
import { useAppState } from "@/src/app/AppState";
import { useI18n } from "@/src/i18n/I18nContext";
import { getLocalizedChapter } from "@/src/i18n/content";
import { CameraController } from "@/src/world/components/CameraController";
import { soundEngine } from "@/src/utils/soundEngine";
import type {
  CameraPose,
  ChapterConfig,
  DeviceQuality,
  LocationId,
} from "@/src/types";

const HubScene = lazy(() => import("@/src/world/scenes/HubScene"));
const BabSaadounScene = lazy(
  () => import("@/src/world/scenes/BabSaadounScene")
);
const DarElAnbarScene = lazy(
  () => import("@/src/world/scenes/DarElAnbarScene")
);
const BirthdaySfaxScene = lazy(
  () => import("@/src/world/scenes/BirthdaySfaxScene")
);
const CasinoScene = lazy(() => import("@/src/world/scenes/CasinoScene"));

let consoleHookInstalled = false;
function ensureThreeClockDeprecationSilenced() {
  if (consoleHookInstalled || typeof window === "undefined") return;
  consoleHookInstalled = true;
  const prevHandler = THREE.getConsoleFunction?.();
  THREE.setConsoleFunction((type, message, ...params) => {
    if (
      type === "warn" &&
      typeof message === "string" &&
      message.includes("Clock: This module has been deprecated")
    ) {
      return;
    }
    if (prevHandler) {
      prevHandler(type, message, ...params);
      return;
    }
    const fn = console[type] ?? console.warn;
    fn(message, ...params);
  });
}

function SceneBackdrop({ locationId }: { locationId: LocationId | null }) {
  const palette = useMemo(() => {
    switch (locationId) {
      case "bab-saadoun":
        return { bg: "#17110d", fog: "#17110d", near: 14, far: 30 };
      case "dar-el-anbar":
        return { bg: "#16110e", fog: "#16110e", near: 14, far: 30 };
      case "birthday-sfax":
        return { bg: "#0d1221", fog: "#0d1221", near: 14, far: 30 };
      case "casino-corniche":
        return { bg: "#060d1b", fog: "#060d1b", near: 14, far: 30 };
      default:
        return { bg: "#081020", fog: "#081020", near: 16, far: 34 };
    }
  }, [locationId]);

  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.fog, palette.near, palette.far]} />
    </>
  );
}

class CanvasErrorBoundary extends Component<
  { onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface PlaqueScreenCoord {
  x: number;
  y: number;
  visible: boolean;
}

export default function WorldCanvas({
  quality,
  onWebGLContextLost,
  onHoverChapter,
  hoveredChapterId = null,
  onProjectPlaques,
  mobileHubIndex = 0,
  onChangeMobileIndex,
}: {
  quality: DeviceQuality;
  onWebGLContextLost: () => void;
  onHoverChapter?: (chapter: ChapterConfig | null) => void;
  hoveredChapterId?: LocationId | null;
  onProjectPlaques?: (
    coords: Partial<Record<LocationId, PlaqueScreenCoord>>
  ) => void;
  mobileHubIndex?: number;
  onChangeMobileIndex?: (index: number) => void;
}) {
  ensureThreeClockDeprecationSilenced();
  const timerRef = useRef<THREE.Timer | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const unmountedRef = useRef(false);
  const contextLostHandlerRef = useRef<((e: Event) => void) | null>(null);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      if (canvasElRef.current && contextLostHandlerRef.current) {
        canvasElRef.current.removeEventListener(
          "webglcontextlost",
          contextLostHandlerRef.current
        );
      }
      timerRef.current?.disconnect();
      timerRef.current?.dispose();
      timerRef.current = null;
    };
  }, []);
  const {
    state,
    selectLocation,
    selectHotspot,
    openJournal,
    revealMirror,
    openLightbox,
  } = useAppState();

  const { locale } = useI18n();

  const activeChapter = state.activeLocation
    ? getLocalizedChapter(state.activeLocation, locale)
    : null;

  const activeHotspot =
    activeChapter && state.activeHotspotId
      ? activeChapter.hotspots.find((h) => h.id === state.activeHotspotId) ??
        null
      : null;

  const activePose: CameraPose = useMemo(() => {
    if (activeHotspot) {
      if (quality.isMobile) {
        const hx = THREE.MathUtils.clamp(
          activeHotspot.position[0] * 0.22,
          -0.48,
          0.48
        );
        const hy = THREE.MathUtils.clamp(
          activeHotspot.position[1] * 0.45,
          -0.45,
          0.45
        );
        return {
          position: [hx, hy + 0.05, 7.15],
          target: [hx * 0.9, hy, -0.6],
          fov: 50,
        };
      }
      return activeHotspot.camera;
    }
    if (activeChapter) {
      return quality.isMobile
        ? activeChapter.mobileCamera
        : activeChapter.defaultCamera;
    }
    return quality.isMobile ? MOBILE_HUB_CAMERA : HUB_CAMERA;
  }, [activeChapter, activeHotspot, quality.isMobile]);

  const handleHotspotSelect = (hotspotId: string) => {
    if (!activeChapter) return;
    const hotspot = activeChapter.hotspots.find((h) => h.id === hotspotId);
    if (!hotspot) return;

    if (hotspot.action === "navigate" && hotspot.targetLocationId) {
      selectLocation(hotspot.targetLocationId, quality.isMobile);
      return;
    }

    soundEngine.playHotspotPing();
    selectHotspot(hotspotId);

    if (activeChapter.id === "dar-el-anbar" && hotspotId === "mirror-alcove") {
      revealMirror();
    }
    if (hotspot.action === "gallery") {
      openJournal("photos");
    } else if (hotspot.action === "video") {
      openJournal("video");
    }
  };

  return (
    <div className="relative h-full w-full touch-none select-none">
      <CanvasErrorBoundary onError={onWebGLContextLost}>
        <Canvas
          dpr={quality.dpr}
          shadows={quality.shadows}
          gl={{
            antialias: quality.tier !== "low",
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          camera={{
            position: quality.isMobile
              ? MOBILE_HUB_CAMERA.position
              : HUB_CAMERA.position,
            fov: quality.isMobile ? MOBILE_HUB_CAMERA.fov : HUB_CAMERA.fov,
            near: 0.1,
            far: 100,
          }}
          onCreated={(rootState) => {
            // Replace R3F's internal deprecated THREE.Clock with THREE.Timer for frame & elapsed tracking
            const timer = new THREE.Timer();
            if (typeof document !== "undefined") {
              timer.connect(document);
            }
            timerRef.current?.disconnect();
            timerRef.current?.dispose();
            timerRef.current = timer;

            const timerClock = {
              autoStart: true,
              startTime: 0,
              oldTime: 0,
              running: true,
              get elapsedTime() {
                return timer.getElapsed();
              },
              set elapsedTime(_val: number) {
                timer.reset();
              },
              start() {
                this.running = true;
                if (typeof document !== "undefined") timer.connect(document);
              },
              stop() {
                this.running = false;
                timer.disconnect();
              },
              getElapsedTime() {
                return timer.getElapsed();
              },
              getDelta() {
                timer.update();
                return timer.getDelta();
              },
            };
            rootState.set({ clock: timerClock as unknown as THREE.Clock });

            const el = rootState.gl.domElement;
            if (canvasElRef.current && contextLostHandlerRef.current) {
              canvasElRef.current.removeEventListener(
                "webglcontextlost",
                contextLostHandlerRef.current
              );
            }
            const onLost = (event: Event) => {
              event.preventDefault();
              if (!unmountedRef.current) {
                onWebGLContextLost();
              }
            };
            canvasElRef.current = el;
            contextLostHandlerRef.current = onLost;
            el.addEventListener("webglcontextlost", onLost, false);
          }}
        >
        <SceneBackdrop locationId={state.activeLocation} />
        <CameraController
          pose={activePose}
          reducedMotion={quality.reducedMotion}
          isMobile={quality.isMobile}
          isHub={state.activeLocation === null}
          calmMode={state.activeLocation === "casino-corniche"}
          minDistance={state.activeLocation ? 2.6 : 5.2}
          maxDistance={state.activeLocation ? 12.5 : 15.5}
        />

        <Suspense fallback={null}>
          {state.activeLocation === null && (
            <HubScene
              locale={locale}
              visitedLocations={state.visitedLocations}
              onSelectLocation={(id) => {
                onHoverChapter?.(null);
                selectLocation(id, quality.isMobile);
              }}
              onHoverChapter={onHoverChapter}
              hoveredChapterId={hoveredChapterId}
              onProjectPlaques={onProjectPlaques}
              mobileHubIndex={mobileHubIndex}
              onChangeMobileIndex={onChangeMobileIndex}
              quality={quality}
            />
          )}

          {state.activeLocation === "bab-saadoun" && (
            <BabSaadounScene
              locale={locale}
              activeHotspotId={state.activeHotspotId}
              onSelectHotspot={handleHotspotSelect}
              quality={quality}
            />
          )}

          {state.activeLocation === "dar-el-anbar" && (
            <DarElAnbarScene
              locale={locale}
              activeHotspotId={state.activeHotspotId}
              mirrorRevealed={state.mirrorRevealed}
              onSelectHotspot={handleHotspotSelect}
              onOpenPhoto={openLightbox}
              quality={quality}
            />
          )}

          {state.activeLocation === "birthday-sfax" && (
            <BirthdaySfaxScene
              locale={locale}
              activeHotspotId={state.activeHotspotId}
              onSelectHotspot={handleHotspotSelect}
              onOpenPhoto={openLightbox}
              quality={quality}
            />
          )}

          {state.activeLocation === "casino-corniche" && (
            <CasinoScene
              locale={locale}
              activeHotspotId={state.activeHotspotId}
              onSelectHotspot={handleHotspotSelect}
              quality={quality}
            />
          )}
        </Suspense>
      </Canvas>
      </CanvasErrorBoundary>

      {/* Subtle top & bottom dark atmospheric blend on mobile portrait panoramas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#081020]/70 to-transparent md:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#081020]/80 to-transparent md:hidden"
      />
    </div>
  );
}
