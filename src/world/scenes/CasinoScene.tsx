"use client";

import React, { useEffect, useMemo, useRef } from "react";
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

const NIGHT_SEA_VERT = `
  uniform float uTime;
  uniform float uSimplified;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 1.4 + uTime * 0.9) * 0.03;
    float w2 = uSimplified > 0.5 ? 0.0 : cos(pos.y * 2.2 - uTime * 0.7) * 0.02;
    pos.z += w1 + w2;
    vWave = w1 + w2;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const NIGHT_SEA_FRAG = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vec3 deepNavy = vec3(0.025, 0.055, 0.12);
    vec3 seaBlue = vec3(0.05, 0.11, 0.22);
    vec3 moonSilver = vec3(0.78, 0.87, 0.98);

    vec3 base = mix(seaBlue, deepNavy, vUv.y);
    float dist = abs(vUv.x - 0.53);
    float shimmer = sin(vUv.y * 58.0 - uTime * 2.1 + vWave * 28.0) * 0.5 + 0.5;
    float col = exp(-pow(dist / mix(0.05, 0.14, vUv.y), 2.0));
    float reflectAmt = col * (0.28 + 0.54 * shimmer) * smoothstep(0.05, 0.85, vUv.y);

    vec3 finalCol = mix(base, moonSilver, clamp(reflectAmt, 0.0, 0.82));
    gl_FragColor = vec4(finalCol, 0.92);
  }
`;

export default function CasinoScene({
  locale,
  activeHotspotId,
  onSelectHotspot,
  quality,
}: SceneProps) {
  const chapter = getLocalizedChapter("casino-corniche", locale);
  const waterMatRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSimplified: { value: quality.simplifiedWater ? 1.0 : 0.0 },
    }),
    [quality.simplifiedWater]
  );

  useEffect(() => {
    if (waterMatRef.current) {
      waterMatRef.current.uniforms.uSimplified.value = quality.simplifiedWater
        ? 1.0
        : 0.0;
    }
  }, [quality.simplifiedWater]);

  useFrame((_, delta) => {
    if (quality.reducedMotion) return;
    if (waterMatRef.current) {
      waterMatRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <>
      <ambientLight intensity={0.68} color="#a4c2e8" />
      <directionalLight position={[0.5, 6, 4]} intensity={0.95} color="#cfe2ff" />

      <CinematicStage
        artworkSrc={quality.isMobile ? chapter.mobileArtworkSrc : chapter.artworkSrc}
        livingMode="moonlit-sea"
        accentColor={chapter.accentColor}
        hotspots={chapter.hotspots}
        activeHotspotId={activeHotspotId}
        onSelectHotspot={onSelectHotspot}
        reducedMotion={quality.reducedMotion}
        isMobile={quality.isMobile}
        particleScale={quality.particleScale}
        particleColor="#dce8fa"
      >
        {/* Animated Moonlit Sea Shader on lower stage foreground */}
        <mesh
          position={[0, quality.isMobile ? -3.05 : -3.1, 1.0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry
            args={[
              quality.isMobile ? 9 : 14,
              quality.isMobile ? 4.4 : 5.5,
              quality.isMobile ? 18 : 34,
              quality.isMobile ? 10 : 20,
            ]}
          />
          <shaderMaterial
            ref={waterMatRef}
            vertexShader={NIGHT_SEA_VERT}
            fragmentShader={NIGHT_SEA_FRAG}
            uniforms={uniforms}
            transparent
          />
        </mesh>
      </CinematicStage>
    </>
  );
}
