"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getChapterConfig } from "@/src/data/locations";
import { getPhotosByLocation } from "@/src/data/media";
import { CinematicStage } from "@/src/world/components/CinematicStage";
import type { DeviceQuality } from "@/src/types";

interface DarElAnbarSceneProps {
  activeHotspotId: string | null;
  mirrorRevealed: boolean;
  onSelectHotspot: (id: string) => void;
  onOpenPhoto?: (id: string) => void;
  quality: DeviceQuality;
}

export default function DarElAnbarScene({
  activeHotspotId,
  mirrorRevealed,
  onSelectHotspot,
  onOpenPhoto,
  quality,
}: DarElAnbarSceneProps) {
  const chapter = getChapterConfig("dar-el-anbar");
  const mirrorHaloRef = useRef<THREE.Mesh>(null);

  const featuredPhotos = useMemo(() => {
    const originals = getPhotosByLocation("dar-el-anbar", "original");
    // Highlight the vivid mirror photos & outdoor keepsake right beside the stage
    return [originals[2], originals[3], originals[4], originals[0]].filter(
      Boolean
    );
  }, []);

  useFrame((state) => {
    if (quality.reducedMotion || !mirrorHaloRef.current) return;
    const mat = mirrorHaloRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity =
      (mirrorRevealed ? 0.18 : 0.08) +
      Math.sin(state.clock.elapsedTime * 1.9) * 0.04;
  });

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
      >
        {!quality.isMobile && (
          <mesh ref={mirrorHaloRef} position={[0.1, 0.25, -1.42]}>
            <circleGeometry args={[1.25, 32]} />
            <meshBasicMaterial
              color="#ffe5a3"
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
