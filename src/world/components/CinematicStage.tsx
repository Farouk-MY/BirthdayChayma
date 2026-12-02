"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createGlowSpriteTexture,
  seededRandom,
} from "@/src/world/utils/proceduralTextures";
import {
  createLivingStageMaterial,
  getLivingModeIndex,
  type LivingStageMode,
} from "@/src/world/shaders/livingStageShader";
import type { HotspotConfig, MediaAsset } from "@/src/types";

/**
 * React 19 Strict-Mode safe texture loader hook.
 */
export function useSceneTexture(src: string | null): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      src,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        loaded = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        if (!cancelled) setTexture(null);
      }
    );

    return () => {
      cancelled = true;
      if (loaded) {
        loaded.dispose();
      }
    };
  }, [src]);

  return texture;
}

/**
 * Builds a smooth concave 16:9 cinema backdrop mesh facing +Z.
 */
function createCurvedStageGeometry(
  width = 11.4,
  height = 6.4125,
  curveDepth = 1.15
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 40, 2);
  const pos = geo.attributes.position;
  const halfW = width / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const normX = x / halfW;
    const z = -1.6 + curveDepth * normX * normX;
    pos.setZ(i, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function LivingPaintedMesh({
  geometry,
  texture,
  mode,
  reducedMotion,
  isMobile = false,
  position = [0, 0, 0],
  fallbackColor = "#141c2e",
}: {
  geometry: THREE.BufferGeometry;
  texture: THREE.Texture | null;
  mode: LivingStageMode;
  reducedMotion: boolean;
  isMobile?: boolean;
  position?: [number, number, number];
  fallbackColor?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const shaderMaterial = useMemo(() => {
    if (!texture) return null;
    return createLivingStageMaterial(texture, mode, reducedMotion, isMobile);
  }, [isMobile, mode, reducedMotion, texture]);

  useEffect(() => {
    return () => {
      if (shaderMaterial) {
        shaderMaterial.dispose();
      }
    };
  }, [shaderMaterial]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const mat = mesh.material;
    if (mat instanceof THREE.ShaderMaterial && mat.uniforms.uTime) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
      mat.uniforms.uMode.value = getLivingModeIndex(mode);
      mat.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
      if (mat.uniforms.uIsMobile) {
        mat.uniforms.uIsMobile.value = isMobile ? 1.0 : 0.0;
      }
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} position={position}>
      {shaderMaterial ? (
        <primitive object={shaderMaterial} attach="material" />
      ) : (
        <meshStandardMaterial color={fallbackColor} roughness={0.8} />
      )}
    </mesh>
  );
}

interface HotspotBeaconProps {
  hotspot: HotspotConfig;
  active: boolean;
  accentColor: string;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
}

function HotspotBeacon({
  hotspot,
  active,
  accentColor,
  reducedMotion,
  onSelect,
}: HotspotBeaconProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 2.5) * 0.18;
      ringRef.current.scale.set(s, s, 1);
    }
    if (orbRef.current) {
      orbRef.current.position.y = Math.sin(t * 2.2) * 0.045;
    }
  });

  return (
    <group position={hotspot.position}>
      <mesh ref={ringRef}>
        <ringGeometry args={[0.17, 0.24, 28]} />
        <meshBasicMaterial
          color={active ? "#fff3d1" : accentColor}
          transparent
          opacity={active ? 0.95 : hovered ? 0.85 : 0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={orbRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(hotspot.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[active ? 0.12 : 0.095, 18, 18]} />
        <meshStandardMaterial
          color={active ? "#fff8e6" : accentColor}
          emissive={accentColor}
          emissiveIntensity={active ? 1.4 : hovered ? 1.15 : 0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function FloatingPhotoFrame({
  asset,
  position,
  rotationY,
  baseScale = 1,
  phase,
  revealed,
  reducedMotion,
  onOpen,
}: {
  asset: MediaAsset;
  position: [number, number, number];
  rotationY: number;
  baseScale?: number;
  phase: number;
  revealed: boolean;
  reducedMotion: boolean;
  onOpen: (id: string) => void;
}) {
  const tex = useSceneTexture(asset.thumbnail ?? asset.src);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      groupRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 1.25 + phase) * 0.055;
    }
    const targetScale = baseScale * (hovered ? 1.08 : revealed ? 1 : 0.9);
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.14
    );
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onOpen(asset.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[0.92, 1.32, 0.04]} />
        <meshStandardMaterial
          color={hovered ? "#f0c678" : "#cfa054"}
          metalness={0.65}
          roughness={0.32}
        />
      </mesh>

      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[0.8, 1.2]} />
        {tex ? (
          <meshBasicMaterial
            map={tex}
            transparent
            opacity={revealed ? 1 : 0.65}
          />
        ) : (
          <meshStandardMaterial color="#1f2a3e" />
        )}
      </mesh>
    </group>
  );
}

export function FloatingStardust({
  count = 40,
  color = "#ffe6b8",
  seed = 101,
  particleScale = 1,
  reducedMotion = false,
}: {
  count?: number;
  color?: string;
  seed?: number;
  particleScale?: number;
  reducedMotion?: boolean;
}) {
  const ref = useRef<THREE.Points>(null);
  const actualCount = Math.max(0, Math.round(count * particleScale));
  const glowTex = useMemo(() => createGlowSpriteTexture(), []);

  useEffect(() => {
    return () => {
      glowTex.dispose();
    };
  }, [glowTex]);

  const positions = useMemo(() => {
    const arr = new Float32Array(actualCount * 3);
    const rand = seededRandom(seed);
    for (let i = 0; i < actualCount; i++) {
      arr[i * 3] = (rand() - 0.5) * 11;
      arr[i * 3 + 1] = (rand() - 0.5) * 5.2;
      arr[i * 3 + 2] = -0.8 + rand() * 3.5;
    }
    return arr;
  }, [actualCount, seed]);

  useFrame((state) => {
    if (reducedMotion || !ref.current) return;
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.06;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
  });

  if (actualCount === 0) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        map={glowTex}
        size={0.14}
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

interface CinematicStageProps {
  artworkSrc: string;
  livingMode: LivingStageMode;
  accentColor: string;
  hotspots: HotspotConfig[];
  activeHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  reducedMotion: boolean;
  isMobile?: boolean;
  particleScale: number;
  particleColor?: string;
  floatingPhotos?: MediaAsset[];
  photosRevealed?: boolean;
  onOpenPhoto?: (id: string) => void;
  children?: React.ReactNode;
}

export function CinematicStage({
  artworkSrc,
  livingMode,
  accentColor,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  reducedMotion,
  isMobile = false,
  particleScale,
  particleColor = "#ffe2ad",
  floatingPhotos = [],
  photosRevealed = true,
  onOpenPhoto,
  children,
}: CinematicStageProps) {
  const artworkTex = useSceneTexture(artworkSrc);

  const stageGeo = useMemo(
    () =>
      isMobile
        ? createCurvedStageGeometry(5.4, 9.6, 0.55)
        : createCurvedStageGeometry(11.4, 6.4125, 1.15),
    [isMobile]
  );
  const frameGeo = useMemo(
    () =>
      isMobile
        ? createCurvedStageGeometry(5.55, 9.8, 0.55)
        : createCurvedStageGeometry(11.65, 6.62, 1.15),
    [isMobile]
  );

  useEffect(() => {
    return () => {
      stageGeo.dispose();
      frameGeo.dispose();
    };
  }, [frameGeo, stageGeo]);

  const photoSlots: Array<{ pos: [number, number, number]; rotY: number }> =
    isMobile
      ? [
          { pos: [-1.35, -1.6, 0.85], rotY: 0.18 },
          { pos: [1.35, -1.6, 0.85], rotY: -0.18 },
          { pos: [-2.65, -1.55, 0.65], rotY: 0.22 },
          { pos: [2.65, -1.55, 0.65], rotY: -0.22 },
        ]
      : [
          { pos: [-4.15, -1.45, 0.25], rotY: 0.24 },
          { pos: [4.15, -1.45, 0.25], rotY: -0.24 },
          { pos: [-3.05, -1.75, 0.65], rotY: 0.16 },
          { pos: [3.05, -1.75, 0.65], rotY: -0.16 },
        ];

  return (
    <group>
      <mesh geometry={frameGeo} position={[0, 0.1, -0.06]}>
        <meshStandardMaterial
          color="#241c17"
          metalness={0.35}
          roughness={0.65}
        />
      </mesh>

      {/* Main Curved Living Painterly Cinema Backdrop */}
      <LivingPaintedMesh
        geometry={stageGeo}
        texture={artworkTex}
        mode={livingMode}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        position={[0, 0.1, 0]}
        fallbackColor="#162033"
      />

      {/* Ambient foreground floor (desktop theatrical stage floor) */}
      {!isMobile && (
        <mesh position={[0, -3.15, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 6]} />
          <meshStandardMaterial
            color="#0a0f1a"
            roughness={0.45}
            metalness={0.25}
            transparent
            opacity={0.85}
          />
        </mesh>
      )}

      {!isMobile &&
        hotspots.map((spot) => (
          <HotspotBeacon
            key={spot.id}
            hotspot={spot}
            active={activeHotspotId === spot.id}
            accentColor={accentColor}
            reducedMotion={reducedMotion}
            onSelect={onSelectHotspot}
          />
        ))}

      {!isMobile &&
        onOpenPhoto &&
        floatingPhotos.slice(0, 4).map((photo, idx) => {
          const slot = photoSlots[idx];
          if (!slot) return null;
          return (
            <FloatingPhotoFrame
              key={photo.id}
              asset={photo}
              position={slot.pos}
              rotationY={slot.rotY}
              baseScale={1}
              phase={idx * 1.3}
              revealed={photosRevealed}
              reducedMotion={reducedMotion}
              onOpen={onOpenPhoto}
            />
          );
        })}

      <FloatingStardust
        count={38}
        color={particleColor}
        seed={515}
        particleScale={particleScale}
        reducedMotion={reducedMotion}
      />

      {children}
    </group>
  );
}
