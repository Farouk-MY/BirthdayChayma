"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOCATIONS } from "@/src/data/locations";
import { getLocalizedChapters } from "@/src/i18n/content";
import { TRANSLATIONS } from "@/src/i18n/translations";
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
import type {
  ChapterConfig,
  DeviceQuality,
  Locale,
  LocationId,
} from "@/src/types";

interface HubSceneProps {
  locale: Locale;
  visitedLocations: LocationId[];
  onSelectLocation: (id: LocationId) => void;
  onHoverChapter?: (chapter: ChapterConfig | null) => void;
  mobileHubIndex?: number;
  onChangeMobileIndex?: (index: number) => void;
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

function getMobileCarouselPose(
  chapterIndex: number,
  activeIndex: number
): { pos: [number, number, number]; rotY: number; scale: number; isFront: boolean } {
  const total = LOCATIONS.length;
  // Shortest signed circular offset in [-1, 2]
  let offset = (chapterIndex - activeIndex + total) % total;
  if (offset > 2) offset -= total;

  if (offset === 0) {
    return { pos: [0, 0.72, 0.85], rotY: 0, scale: 0.76, isFront: true };
  }
  if (offset === 1) {
    return { pos: [1.72, 0.56, -1.15], rotY: -0.42, scale: 0.46, isFront: false };
  }
  if (offset === -1) {
    return { pos: [-1.72, 0.56, -1.15], rotY: 0.42, scale: 0.46, isFront: false };
  }
  return { pos: [0, 0.35, -2.5], rotY: 0, scale: 0.32, isFront: false };
}

function MemoryPortal({
  chapter,
  locale,
  chapterIndex,
  visited,
  glowSprite,
  isMobile,
  mobileHubIndex,
  onSelect,
  onFocusMobileIndex,
  onHover,
  reducedMotion,
}: {
  chapter: ChapterConfig;
  locale: Locale;
  chapterIndex: number;
  visited: boolean;
  glowSprite: THREE.Texture;
  isMobile: boolean;
  mobileHubIndex: number;
  onSelect: (id: LocationId) => void;
  onFocusMobileIndex?: (idx: number) => void;
  onHover: (chapter: ChapterConfig | null) => void;
  reducedMotion: boolean;
}) {
  const artworkTex = useSceneTexture(
    isMobile ? chapter.mobileArtworkSrc : chapter.artworkSrc
  );
  const groupRef = useRef<THREE.Group>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const lensGeo = useMemo(() => {
    const geo = new THREE.CircleGeometry(1.03, 48);
    if (isMobile) {
      // Crop square 1:1 central window vertically from the 9:16 portrait texture (768/1376 ≈ 0.5581)
      const uv = geo.attributes.uv;
      const vSpan = 768 / 1376;
      const vOffset = 0.22;
      for (let i = 0; i < uv.count; i++) {
        uv.setY(i, vOffset + uv.getY(i) * vSpan);
      }
      uv.needsUpdate = true;
    }
    return geo;
  }, [isMobile]);

  const chapterPrefix = TRANSLATIONS[locale].hub.plaqueChapterPrefix;
  const isRtl = locale === "tn";

  const plaqueTex = useMemo(
    () =>
      createMedallionPlaqueTexture(
        chapter.chapterNumber,
        chapter.hubLabel,
        visited,
        chapterPrefix,
        isRtl
      ),
    [chapter.chapterNumber, chapter.hubLabel, chapterPrefix, isRtl, visited]
  );

  useEffect(() => {
    return () => {
      lensGeo.dispose();
      plaqueTex.dispose();
    };
  }, [lensGeo, plaqueTex]);

  const desktopPlacement = PORTAL_ARC[chapter.id];
  const mobilePose = getMobileCarouselPose(chapterIndex, mobileHubIndex);
  const isFront = !isMobile || mobilePose.isFront;

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const targetX = isMobile ? mobilePose.pos[0] : desktopPlacement.pos[0];
    const baseTargetY = isMobile ? mobilePose.pos[1] : desktopPlacement.pos[1];
    const targetZ = isMobile ? mobilePose.pos[2] : desktopPlacement.pos[2];
    const targetRotY = isMobile ? mobilePose.rotY : desktopPlacement.rotY;

    const bob = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 1.1 + chapter.order * 1.45) * 0.07;

    if (isMobile) {
      const lerpFactor = reducedMotion ? 1 : 1 - Math.exp(-7.5 * Math.min(delta, 0.1));
      groupRef.current.position.lerp(
        new THREE.Vector3(targetX, baseTargetY + bob, targetZ),
        lerpFactor
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        lerpFactor
      );
    } else {
      groupRef.current.position.set(targetX, baseTargetY + bob, targetZ);
      groupRef.current.rotation.y = targetRotY;
    }

    if (!reducedMotion && orbitRingRef.current) {
      orbitRingRef.current.rotation.z += delta * 0.24;
    }

    const baseScale = isMobile ? mobilePose.scale : 1.0;
    const targetScale = baseScale * (hovered ? 1.09 : 1.0);
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.14
    );
  });

  return (
    <group
      ref={groupRef}
      position={isMobile ? mobilePose.pos : desktopPlacement.pos}
      rotation={[0, isMobile ? mobilePose.rotY : desktopPlacement.rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (isMobile && !mobilePose.isFront && onFocusMobileIndex) {
          onFocusMobileIndex(chapterIndex);
        } else {
          onSelect(chapter.id);
        }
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
          color={hovered || (isMobile && isFront) ? "#ffd88a" : chapter.accentColor}
          transparent
          opacity={
            isMobile
              ? isFront
                ? 0.48
                : 0.14
              : hovered
                ? 0.52
                : visited
                  ? 0.3
                  : 0.2
          }
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Recessed bronze back casing */}
      <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.1, 1.15, 0.12, 48]} />
        <meshStandardMaterial color="#241b13" metalness={0.65} roughness={0.42} />
      </mesh>

      {/* Sculpted Brushed-Gold Outer Bezel */}
      <mesh position={[0, 0, -0.01]}>
        <torusGeometry args={[1.08, 0.07, 18, 48]} />
        <meshStandardMaterial
          color={hovered || (isMobile && isFront) ? "#ffe5a8" : "#d9a452"}
          metalness={0.82}
          roughness={0.22}
          emissive={hovered || visited || (isMobile && isFront) ? "#a86b24" : "#000000"}
          emissiveIntensity={hovered ? 0.45 : isFront ? 0.28 : 0.12}
        />
      </mesh>

      {/* Delicate Rotating Constellation Halo Ring */}
      <mesh ref={orbitRingRef} position={[0, 0, -0.03]}>
        <torusGeometry args={[1.25, 0.014, 8, 48]} />
        <meshBasicMaterial
          color={chapter.accentColor}
          transparent
          opacity={hovered || (isMobile && isFront) ? 0.8 : 0.28}
        />
      </mesh>

      {/* Painted Scene Artwork Lens */}
      <mesh geometry={lensGeo} position={[0, 0, 0]}>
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

      {/* Crisp Etched Velvet & Gold Nameplate below Medallion (desktop only so sea remains open on mobile) */}
      {!isMobile && (
        <mesh position={[0, -1.42, 0.04]}>
          <planeGeometry args={[1.76, 0.44]} />
          <meshBasicMaterial
            map={plaqueTex}
            transparent
            opacity={1}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}

export default function HubScene({
  locale,
  visitedLocations,
  onSelectLocation,
  onHoverChapter,
  mobileHubIndex = 0,
  onChangeMobileIndex,
  quality,
}: HubSceneProps) {
  const chapters = useMemo(() => getLocalizedChapters(locale), [locale]);
  const skyTex = useSceneTexture(
    quality.isMobile
      ? "/assets/derived/scenes/mobile/hub-sky.webp"
      : "/assets/derived/scenes/hub-sky.webp"
  );
  const pearlRef = useRef<THREE.Sprite>(null);
  const glowSprite = useMemo(() => createGlowSpriteTexture(), []);

  const skyGeo = useMemo(() => {
    const w = quality.isMobile ? 9.5 : 24;
    const h = quality.isMobile ? 16.9 : 15.5;
    const baseZ = quality.isMobile ? -4.2 : -4.8;
    const curveZ = quality.isMobile ? 1.1 : 2.2;
    const halfW = w / 2;

    const geo = new THREE.PlaneGeometry(w, h, 36, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const normX = x / halfW;
      pos.setZ(i, baseZ + curveZ * normX * normX);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [quality.isMobile]);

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
        isMobile={quality.isMobile}
        position={quality.isMobile ? [0, 0.1, 0] : [0, 0.25, 0]}
        fallbackColor="#0d172b"
      />

      {/* Luminous Constellation Arc */}
      {!quality.isMobile && (
        <mesh geometry={constellationTubeGeo}>
          <meshBasicMaterial color="#e6b86a" transparent opacity={0.42} />
        </mesh>
      )}

      {/* Soft Glowing Travelling Pearl */}
      {!quality.reducedMotion && !quality.isMobile && (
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

      {/* Four Sculpted Memory Medallions (Carousel on Mobile, Curved Gallery on Desktop) */}
      {chapters.map((chapter, idx) => (
        <MemoryPortal
          key={chapter.id}
          chapter={chapter}
          locale={locale}
          chapterIndex={idx}
          visited={visitedLocations.includes(chapter.id)}
          glowSprite={glowSprite}
          isMobile={quality.isMobile}
          mobileHubIndex={mobileHubIndex}
          onSelect={onSelectLocation}
          onFocusMobileIndex={onChangeMobileIndex}
          onHover={(ch) => onHoverChapter?.(ch)}
          reducedMotion={quality.reducedMotion}
        />
      ))}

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
