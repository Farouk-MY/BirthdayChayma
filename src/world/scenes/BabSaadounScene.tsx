"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getChapterConfig } from "@/src/data/locations";
import { CinematicStage } from "@/src/world/components/CinematicStage";
import type { DeviceQuality } from "@/src/types";

interface SceneProps {
  activeHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  quality: DeviceQuality;
}

export default function BabSaadounScene({
  activeHotspotId,
  onSelectHotspot,
  quality,
}: SceneProps) {
  const chapter = getChapterConfig("bab-saadoun");
  const sunRingRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (quality.reducedMotion || !sunRingRef.current) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.08;
    sunRingRef.current.scale.set(pulse, pulse, 1);
  });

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
      >
        {/* Subtle warm golden sunbeam glow behind the meeting point */}
        {!quality.isMobile && (
          <mesh
            ref={sunRingRef}
            position={[0, -0.55, -1.42]}
            rotation={[0, 0, 0]}
          >
            <circleGeometry args={[1.45, 32]} />
            <meshBasicMaterial
              color="#ffd88c"
              transparent
              opacity={0.1}
              depthWrite={false}
            />
          </mesh>
        )}
      </CinematicStage>
    </>
  );
}
