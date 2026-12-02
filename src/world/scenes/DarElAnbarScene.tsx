"use client";

import React, { useMemo } from "react";
import { getPhotosByLocation } from "@/src/data/media";
import { getLocalizedChapter } from "@/src/i18n/content";
import { CinematicStage } from "@/src/world/components/CinematicStage";
import type { DeviceQuality, Locale } from "@/src/types";

interface DarElAnbarSceneProps {
  locale: Locale;
  activeHotspotId: string | null;
  mirrorRevealed: boolean;
  onSelectHotspot: (id: string) => void;
  onOpenPhoto?: (id: string) => void;
  quality: DeviceQuality;
}

export default function DarElAnbarScene({
  locale,
  activeHotspotId,
  mirrorRevealed,
  onSelectHotspot,
  onOpenPhoto,
  quality,
}: DarElAnbarSceneProps) {
  const chapter = getLocalizedChapter("dar-el-anbar", locale);

  const featuredPhotos = useMemo(() => {
    const originals = getPhotosByLocation("dar-el-anbar", "original");
    return [originals[2], originals[3], originals[4], originals[0]].filter(
      Boolean
    );
  }, []);

  return (
    <>
      <ambientLight intensity={0.9} color="#ffe9cc" />
      <directionalLight position={[4, 7, 7]} intensity={1.15} color="#ffd594" />

      <CinematicStage
        artworkSrc={quality.isMobile ? chapter.mobileArtworkSrc : chapter.artworkSrc}
        livingMode="lanterns"
        accentColor={chapter.accentColor}
        hotspots={chapter.hotspots}
        activeHotspotId={activeHotspotId}
        onSelectHotspot={onSelectHotspot}
        reducedMotion={quality.reducedMotion}
        isMobile={quality.isMobile}
        particleScale={quality.particleScale}
        particleColor="#ffdda3"
        floatingPhotos={featuredPhotos}
        photosRevealed={mirrorRevealed}
        onOpenPhoto={onOpenPhoto}
      />
    </>
  );
}
