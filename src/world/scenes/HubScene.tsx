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
import { seededRandom } from "@/src/world/utils/proceduralTextures";
import type { ChapterConfig, DeviceQuality, LocationId } from "@/src/types";

interface HubSceneProps {
  visitedLocations: LocationId[];
  onSelectLocation: (id: LocationId) => void;
  quality: DeviceQuality;
}

function MemoryPortal({
  chapter,
  visited,
  onSelect,
  reducedMotion,
}: {
  chapter: ChapterConfig;
  visited: boolean;
  onSelect: (id: LocationId) => void;
  reducedMotion: boolean;
}) {
  const artworkTex = useSceneTexture(chapter.artworkSrc);
  const groupRef = useRef<THREE.Group>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (!reducedMotion) {
      groupRef.current.position.y =
        chapter.hubPosition[1] +
        Math.sin(state.clock.elapsedTime * 1.15 + chapter.order * 1.4) * 0.08;
      if (orbitRingRef.current) {
        orbitRingRef.current.rotation.z += delta * 0.28;
      }
    }
    const targetScale = hovered ? 1.1 : 1.0;
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.14
    );
  });

  return (
    <group
      ref={groupRef}
      position={chapter.hubPosition}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(chapter.id);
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
      <mesh>
        <torusGeometry args={[1.08, 0.065, 16, 48]} />
        <meshStandardMaterial
          color={hovered ? "#ffe2a3" : "#d9a452"}
          metalness={0.78}
          roughness={0.25}
          emissive={hovered || visited ? "#b87a2a" : "#000000"}
          emissiveIntensity={hovered ? 0.55 : visited ? 0.25 : 0}
        />
      </mesh>

      <mesh ref={orbitRingRef} rotation={[0.18, 0, 0]}>
        <torusGeometry args={[1.24, 0.015, 8, 48]} />
        <meshBasicMaterial
          color={chapter.accentColor}
          transparent
          opacity={hovered ? 0.85 : visited ? 0.55 : 0.3}
        />
      </mesh>

      <mesh position={[0, 0, -0.01]}>
        <circleGeometry args={[1.04, 48]} />
        {artworkTex ? (
          <meshBasicMaterial map={artworkTex} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#18243b" />
        )}
      </mesh>

      <mesh position={[0, -1.32, 0]}>
        <sphereGeometry args={[visited ? 0.09 : 0.06, 12, 12]} />
        <meshStandardMaterial
          color={visited ? "#ffd984" : "#89a3c4"}
          emissive={visited ? "#e2ab55" : "#405c82"}
          emissiveIntensity={visited ? 1.2 : 0.4}
        />
      </mesh>
    </group>
  );
}

export default function HubScene({
  visitedLocations,
  onSelectLocation,
  quality,
}: HubSceneProps) {
  const skyTex = useSceneTexture("/assets/scenes/hub-sky.png");
  const pearlRef = useRef<THREE.Mesh>(null);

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
    const pts = LOCATIONS.map(
      (l) =>
        new THREE.Vector3(
          l.hubPosition[0],
          l.hubPosition[1] - 0.1,
          l.hubPosition[2] - 0.15
        )
    );
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const constellationTubeGeo = useMemo(
    () => new THREE.TubeGeometry(constellationCurve, 64, 0.025, 8, false),
    [constellationCurve]
  );

  const starPositions = useMemo(() => {
    const rand = seededRandom(777);
    const arr = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      arr[i * 3] = (rand() - 0.5) * 18;
      arr[i * 3 + 1] = (rand() - 0.3) * 8;
      arr[i * 3 + 2] = -3.8 + rand() * 3.5;
    }
    return arr;
  }, []);

  useEffect(() => {
    return () => {
      skyGeo.dispose();
      constellationTubeGeo.dispose();
    };
  }, [constellationTubeGeo, skyGeo]);

  useFrame((state) => {
    if (quality.reducedMotion || !pearlRef.current) return;
    const t = (state.clock.elapsedTime * 0.12) % 1;
    const pt = constellationCurve.getPointAt(t);
    pearlRef.current.position.copy(pt);
  });

  return (
    <>
      <ambientLight intensity={0.75} color="#fff2dd" />
      <directionalLight position={[4, 6, 8]} intensity={1.15} color="#ffe0aa" />

      {/* Living Moving Twilight Sky & Sea Horizon Dome */}
      <LivingPaintedMesh
        geometry={skyGeo}
        texture={skyTex}
        mode="sky"
        reducedMotion={quality.reducedMotion}
        position={[0, 0.25, 0]}
        fallbackColor="#0d172b"
      />

      <mesh geometry={constellationTubeGeo}>
        <meshBasicMaterial color="#e2ab55" transparent opacity={0.45} />
      </mesh>

      {!quality.reducedMotion && (
        <mesh ref={pearlRef}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshBasicMaterial color="#fff3c4" />
        </mesh>
      )}

      {LOCATIONS.map((chapter) => (
        <MemoryPortal
          key={chapter.id}
          chapter={chapter}
          visited={visitedLocations.includes(chapter.id)}
          onSelect={onSelectLocation}
          reducedMotion={quality.reducedMotion}
        />
      ))}

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fff4db"
          size={0.055}
          transparent
          opacity={0.72}
          sizeAttenuation
          depthWrite={false}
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
