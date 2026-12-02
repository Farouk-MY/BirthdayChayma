"use client";

import React from "react";
import { getLocalizedChapter } from "@/src/i18n/content";
import { CinematicStage } from "@/src/world/components/CinematicStage";
import type { DeviceQuality, Locale } from "@/src/types";

interface SceneProps {
  locale: Locale;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  quality: DeviceQuality;
}

export default function BabSaadounScene({
  locale,
  activeHotspotId,
  onSelectHotspot,
  quality,
}: SceneProps) {
  const chapter = getLocalizedChapter("bab-saadoun", locale);

  return (
    <>
      <ambientLight intensity={0.85} color="#fff2de" />
      <directionalLight position={[5, 8, 6]} intensity={1.1} color="#ffd599" />

      <CinematicStage
        artworkSrc={quality.isMobile ? chapter.mobileArtworkSrc : chapter.artworkSrc}
        livingMode="daylight"
        accentColor={chapter.accentColor}
        hotspots={chapter.hotspots}
        activeHotspotId={activeHotspotId}
        onSelectHotspot={onSelectHotspot}
        reducedMotion={quality.reducedMotion}
        isMobile={quality.isMobile}
        particleScale={quality.particleScale}
        particleColor="#ffe4a8"
      />
    </>
  );
}
