"use client";

import React, { Suspense, lazy, useMemo } from "react";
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

export default function WorldCanvas({
  quality,
  onWebGLContextLost,
  onHoverChapter,
  mobileHubIndex = 0,
  onChangeMobileIndex,
}: {
  quality: DeviceQuality;
  onWebGLContextLost: () => void;
  onHoverChapter?: (chapter: ChapterConfig | null) => void;
  mobileHubIndex?: number;
  onChangeMobileIndex?: (index: number) => void;
}) {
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
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              onWebGLContextLost();
            },
            false
          );
        }}
      >
        <SceneBackdrop locationId={state.activeLocation} />
        <CameraController
          pose={activePose}
          reducedMotion={quality.reducedMotion}
          isMobile={quality.isMobile}
          isHub={state.activeLocation === null}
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
