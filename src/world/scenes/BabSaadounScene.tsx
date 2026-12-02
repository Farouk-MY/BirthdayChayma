"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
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
        {/* Subtle warm golden sunbeam & Béja Zlabia/Makroudh hospitality tray motif (desktop) */}
        {!quality.isMobile && (
          <>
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

            <group position={[-2.55, -2.5, 0.35]} rotation={[0.18, 0.32, 0]}>
              <mesh>
                <cylinderGeometry args={[0.36, 0.28, 0.05, 24]} />
                <meshStandardMaterial
                  color="#d9a452"
                  metalness={0.75}
                  roughness={0.28}
                />
              </mesh>
              <mesh position={[-0.09, 0.06, 0.04]} rotation={[0, 0.4, 0]}>
                <boxGeometry args={[0.14, 0.08, 0.1]} />
                <meshStandardMaterial color="#b46a2c" roughness={0.7} />
              </mesh>
              <mesh position={[0.1, 0.07, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.09, 0.024, 8, 18]} />
                <meshStandardMaterial
                  color="#c95d22"
                  emissive="#8c3b0e"
                  emissiveIntensity={0.25}
                  roughness={0.4}
                />
              </mesh>
            </group>
          </>
        )}
      </CinematicStage>
    </>
  );
}
