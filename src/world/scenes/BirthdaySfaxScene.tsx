"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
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
        {/* Warm candlelight glow & subtle red Mikasa scarf motif (desktop) */}
        {!quality.isMobile && (
          <>
            <mesh ref={candleHaloRef} position={[0, -0.55, -1.42]}>
              <circleGeometry args={[1.15, 32]} />
              <meshBasicMaterial
                color="#ffcb6e"
                transparent
                opacity={0.12}
                depthWrite={false}
              />
            </mesh>

            <group position={[-2.2, -2.55, 0.35]} rotation={[0.15, 0.25, -0.1]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.26, 0.075, 10, 26]} />
                <meshStandardMaterial color="#b91c2c" roughness={0.78} />
              </mesh>
              <mesh position={[0.18, -0.12, 0.08]} rotation={[0.1, 0, -0.35]}>
                <boxGeometry args={[0.16, 0.36, 0.05]} />
                <meshStandardMaterial color="#9e1725" roughness={0.82} />
              </mesh>
            </group>
          </>
        )}
      </CinematicStage>
    </>
  );
}
