"use client";

import React, { useMemo } from "react";
import { getPhotosByLocation } from "@/src/data/media";
import { getLocalizedChapter } from "@/src/i18n/content";
import { CinematicStage } from "@/src/world/components/CinematicStage";
import type { DeviceQuality, Locale } from "@/src/types";

interface BirthdaySfaxSceneProps {
  locale: Locale;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  onOpenPhoto?: (id: string) => void;
  quality: DeviceQuality;
}

export default function BirthdaySfaxScene({
  locale,
  activeHotspotId,
  onSelectHotspot,
  onOpenPhoto,
  quality,
}: BirthdaySfaxSceneProps) {
  const chapter = getLocalizedChapter("birthday-sfax", locale);

  const birthdayPhotos = useMemo(
    () => getPhotosByLocation("birthday-sfax", "original"),
    []
  );

  return (
    <>
      <ambientLight intensity={0.85} color="#ffe3bf" />
      <directionalLight position={[4, 7, 7]} intensity={1.1} color="#ffc77d" />

      <CinematicStage
        artworkSrc={quality.isMobile ? chapter.mobileArtworkSrc : chapter.artworkSrc}
        livingMode="birthday"
        accentColor={chapter.accentColor}
        hotspots={chapter.hotspots}
        activeHotspotId={activeHotspotId}
        onSelectHotspot={onSelectHotspot}
        reducedMotion={quality.reducedMotion}
        isMobile={quality.isMobile}
        particleScale={quality.particleScale}
        particleColor="#ffd98a"
        floatingPhotos={birthdayPhotos}
        photosRevealed
        onOpenPhoto={onOpenPhoto}
      />
    </>
  );
}
