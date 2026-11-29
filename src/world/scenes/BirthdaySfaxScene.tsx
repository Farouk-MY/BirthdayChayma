"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getChapterConfig } from "@/src/data/locations";
import { getPhotosByLocation } from "@/src/data/media";
import { CinematicStage } from "@/src/world/components/CinematicStage";
import type { DeviceQuality } from "@/src/types";

interface BirthdaySfaxSceneProps {
  activeHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  onOpenPhoto?: (id: string) => void;
  quality: DeviceQuality;
}

export default function BirthdaySfaxScene({
  activeHotspotId,
  onSelectHotspot,
  onOpenPhoto,
  quality,
}: BirthdaySfaxSceneProps) {
  const chapter = getChapterConfig("birthday-sfax");
  const candleHaloRef = useRef<THREE.Mesh>(null);

  const birthdayPhotos = useMemo(
    () => getPhotosByLocation("birthday-sfax", "original"),
    []
  );

  useFrame((state) => {
    if (quality.reducedMotion || !candleHaloRef.current) return;
    const mat = candleHaloRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.12 + Math.sin(state.clock.elapsedTime * 5.2) * 0.035;
  });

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
      >
        {/* Warm candlelight glow over the birthday cake area */}
        {!quality.isMobile && (
          <mesh ref={candleHaloRef} position={[0, -0.55, -1.42]}>
            <circleGeometry args={[1.15, 32]} />
            <meshBasicMaterial
              color="#ffcb6e"
              transparent
              opacity={0.12}
              depthWrite={false}
            />
          </mesh>
        )}
      </CinematicStage>
    </>
  );
}
