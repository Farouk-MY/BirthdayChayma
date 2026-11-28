"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOCATIONS } from "@/src/data/locations";
import {
  FloatingStardust,
  LivingPaintedMesh,
  useSceneTexture,
} from "@/src/world/components/CinematicStage";
import {
  createGlowSpriteTexture,
  createMedallionPlaqueTexture,
  seededRandom,
} from "@/src/world/utils/proceduralTextures";
import type { ChapterConfig, DeviceQuality, LocationId } from "@/src/types";

interface HubSceneProps {
  visitedLocations: LocationId[];
  onSelectLocation: (id: LocationId) => void;
  onHoverChapter?: (chapter: ChapterConfig | null) => void;
  quality: DeviceQuality;
}

const PORTAL_ARC: Record<
  LocationId,
  { pos: [number, number, number]; rotY: number }
> = {
  "bab-saadoun": { pos: [-4.15, 0.2, 0.72], rotY: 0.24 },
  "dar-el-anbar": { pos: [-1.42, 0.55, -0.25], rotY: 0.08 },
  "birthday-sfax": { pos: [1.42, 0.55, -0.25], rotY: -0.08 },
  "casino-corniche": { pos: [4.15, 0.2, 0.72], rotY: -0.24 },
};

function MemoryPortal({
  chapter,
  visited,
  glowSprite,
  onSelect,
  onHover,
  reducedMotion,
}: {
  chapter: ChapterConfig;
  visited: boolean;
  glowSprite: THREE.Texture;
  onSelect: (id: LocationId) => void;
  onHover: (chapter: ChapterConfig | null) => void;
  reducedMotion: boolean;
}) {
  const artworkTex = useSceneTexture(chapter.artworkSrc);
  const groupRef = useRef<THREE.Group>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const plaqueTex = useMemo(
    () =>
      createMedallionPlaqueTexture(
        chapter.chapterNumber,
        chapter.hubLabel,
        visited
      ),
    [chapter.chapterNumber, chapter.hubLabel, visited]
  );

  useEffect(() => {
    return () => {
      plaqueTex.dispose();
    };
  }, [plaqueTex]);

  const placement = PORTAL_ARC[chapter.id];

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      groupRef.current.position.y =
        placement.pos[1] +
        Math.sin(state.clock.elapsedTime * 1.1 + chapter.order * 1.45) * 0.075;
      if (orbitRingRef.current) {
        orbitRingRef.current.rotation.z += delta * 0.24;
      }
    }
    const targetScale = hovered ? 1.09 : 1.0;
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.14
    );
  });

  return (
    <group
      ref={groupRef}
      position={placement.pos}
      rotation={[0, placement.rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(chapter.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHover(chapter);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        onHover(null);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Soft additive golden aura halo behind medallion */}
      <mesh position={[0, 0, -0.14]}>
        <planeGeometry args={[3.15, 3.15]} />
        <meshBasicMaterial
          map={glowSprite}
          color={hovered ? "#ffd88a" : chapter.accentColor}
          transparent
          opacity={hovered ? 0.52 : visited ? 0.3 : 0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Recessed bronze back casing for real 3D medallion depth */}
      <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.1, 1.15, 0.12, 48]} />
        <meshStandardMaterial
          color="#241b13"
          metalness={0.65}
          roughness={0.42}
        />
      </mesh>

      {/* Sculpted Brushed-Gold Outer Bezel */}
      <mesh position={[0, 0, -0.01]}>
        <torusGeometry args={[1.08, 0.07, 18, 48]} />
        <meshStandardMaterial
          color={hovered ? "#ffe5a8" : "#d9a452"}
          metalness={0.82}
          roughness={0.22}
          emissive={hovered || visited ? "#a86b24" : "#000000"}
          emissiveIntensity={hovered ? 0.45 : visited ? 0.18 : 0}
        />
      </mesh>

      {/* Delicate Rotating Constellation Halo Ring */}
      <mesh ref={orbitRingRef} position={[0, 0, -0.03]}>
        <torusGeometry args={[1.25, 0.014, 8, 48]} />
        <meshBasicMaterial
          color={chapter.accentColor}
          transparent
          opacity={hovered ? 0.85 : visited ? 0.48 : 0.26}
        />
      </mesh>

      {/* Painted Scene Artwork Lens */}
      <mesh position={[0, 0, 0]}>
        <circleGeometry args={[1.03, 48]} />
        {artworkTex ? (
          <meshBasicMaterial map={artworkTex} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#18243b" />
        )}
      </mesh>

      {/* Subtle Domed Glass Sheen */}
      <mesh position={[0, 0, 0.018]}>
        <circleGeometry args={[1.02, 40]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={hovered ? 0.1 : 0.06}
          roughness={0.12}
          metalness={0.05}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>

      {/* Crisp Etched Velvet & Gold Nameplate below Medallion */}
      <mesh position={[0, -1.42, 0.04]}>
        <planeGeometry args={[1.76, 0.44]} />
        <meshBasicMaterial map={plaqueTex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function HubScene({
  visitedLocations,
  onSelectLocation,
  onHoverChapter,
  quality,
}: HubSceneProps) {
  const skyTex = useSceneTexture("/assets/scenes/hub-sky.png");
  const pearlRef = useRef<THREE.Sprite>(null);
  const glowSprite = useMemo(() => createGlowSpriteTexture(), []);

  const skyGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(24, 13.5, 36, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const normX = x / 12;
      pos.setZ(i, -4.8 + 2.2 * normX * normX);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const constellationCurve = useMemo(() => {
    const pts = LOCATIONS.map((l) => {
      const p = PORTAL_ARC[l.id].pos;
      return new THREE.Vector3(p[0], p[1] - 0.05, p[2] - 0.18);
    });
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const constellationTubeGeo = useMemo(
    () => new THREE.TubeGeometry(constellationCurve, 64, 0.022, 8, false),
    [constellationCurve]
  );

  const starPositions = useMemo(() => {
    const rand = seededRandom(777);
    const arr = new Float32Array(85 * 3);
    for (let i = 0; i < 85; i++) {
      arr[i * 3] = (rand() - 0.5) * 18;
      arr[i * 3 + 1] = (rand() - 0.25) * 7.5;
      arr[i * 3 + 2] = -3.6 + rand() * 3.2;
    }
    return arr;
  }, []);

  useEffect(() => {
    return () => {
      skyGeo.dispose();
      constellationTubeGeo.dispose();
      glowSprite.dispose();
    };
  }, [constellationTubeGeo, glowSprite, skyGeo]);

  useFrame((state) => {
    if (quality.reducedMotion || !pearlRef.current) return;
    const t = (state.clock.elapsedTime * 0.11) % 1;
    const pt = constellationCurve.getPointAt(t);
    pearlRef.current.position.copy(pt);
  });

  return (
    <>
      <ambientLight intensity={0.85} color="#fff2dd" />
      <directionalLight position={[4, 6, 8]} intensity={1.25} color="#ffe0aa" />

      {/* Living Moving Twilight Sky & Mediterranean Horizon */}
      <LivingPaintedMesh
        geometry={skyGeo}
        texture={skyTex}
        mode="sky"
        reducedMotion={quality.reducedMotion}
        position={[0, 0.25, 0]}
        fallbackColor="#0d172b"
      />

      {/* Luminous Constellation Arc */}
      <mesh geometry={constellationTubeGeo}>
        <meshBasicMaterial color="#e6b86a" transparent opacity={0.42} />
      </mesh>

      {/* Soft Glowing Travelling Pearl (circular glow sprite, zero harsh dots) */}
      {!quality.reducedMotion && (
        <sprite ref={pearlRef} scale={[0.42, 0.42, 1]}>
          <spriteMaterial
            map={glowSprite}
            color="#fff3c4"
            transparent
            opacity={0.9}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      {/* Four Sculpted Curved-Gallery Memory Medallions */}
      {LOCATIONS.map((chapter) => (
        <MemoryPortal
          key={chapter.id}
          chapter={chapter}
          visited={visitedLocations.includes(chapter.id)}
          glowSprite={glowSprite}
          onSelect={onSelectLocation}
          onHover={(ch) => onHoverChapter?.(ch)}
          reducedMotion={quality.reducedMotion}
        />
      ))}

      {/* Circular Soft Starfield (zero square particles) */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fff4db"
          map={glowSprite}
          size={0.16}
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <FloatingStardust
        count={36}
        color="#ffe2a8"
        seed={303}
        particleScale={quality.particleScale}
        reducedMotion={quality.reducedMotion}
      />
    </>
  );
}
