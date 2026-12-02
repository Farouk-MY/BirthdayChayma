"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LOCATIONS } from "@/src/data/locations";
import { getLocalizedChapters } from "@/src/i18n/content";
import {
  FloatingStardust,
  LivingPaintedMesh,
  useSceneTexture,
} from "@/src/world/components/CinematicStage";
import {
  createGlowSpriteTexture,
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
  hoveredChapterId?: LocationId | null;
  onProjectPlaques?: (
    coords: Partial<
      Record<LocationId, { x: number; y: number; visible: boolean }>
    >
  ) => void;
  mobileHubIndex?: number;
  onChangeMobileIndex?: (index: number) => void;
  quality: DeviceQuality;
}

const PORTAL_ARC: Record<
  LocationId,
  { pos: [number, number, number]; rotY: number; desktopUCenter: number }
> = {
  "bab-saadoun": { pos: [-4.15, 0.2, 0.72], rotY: 0.24, desktopUCenter: 0.54 },
  "dar-el-anbar": { pos: [-1.42, 0.55, -0.25], rotY: 0.08, desktopUCenter: 0.55 },
  "birthday-sfax": { pos: [1.42, 0.55, -0.25], rotY: -0.08, desktopUCenter: 0.5 },
  "casino-corniche": { pos: [4.15, 0.2, 0.72], rotY: -0.24, desktopUCenter: 0.52 },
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
  chapterIndex,
  visited,
  glowSprite,
  isMobile,
  mobileHubIndex,
  onSelect,
  onFocusMobileIndex,
  onHover,
  externalHovered = false,
  reducedMotion,
}: {
  chapter: ChapterConfig;
  chapterIndex: number;
  visited: boolean;
  glowSprite: THREE.Texture;
  isMobile: boolean;
  mobileHubIndex: number;
  onSelect: (id: LocationId) => void;
  onFocusMobileIndex?: (idx: number) => void;
  onHover: (chapter: ChapterConfig | null) => void;
  externalHovered?: boolean;
  reducedMotion: boolean;
}) {
  const artworkTex = useSceneTexture(
    isMobile ? chapter.mobileArtworkSrc : chapter.artworkSrc
  );
  const groupRef = useRef<THREE.Group>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const isHovered = hovered || externalHovered;

  const lensGeo = useMemo(() => {
    const geo = new THREE.CircleGeometry(1.03, 56);
    const uv = geo.attributes.uv;
    if (isMobile) {
      // Crop square 1:1 central window vertically from the 9:16 portrait texture (768/1376 ≈ 0.5581)
      const vSpan = 768 / 1376;
      const vOffset = 0.22;
      for (let i = 0; i < uv.count; i++) {
        uv.setY(i, vOffset + uv.getY(i) * vSpan);
      }
    } else {
      // Crop square 1:1 focal window horizontally from 1376x768 landscape artwork so people are never squished
      const uSpan = 768 / 1376;
      const center = PORTAL_ARC[chapter.id].desktopUCenter;
      const uOffset = Math.min(1 - uSpan, Math.max(0, center - uSpan / 2));
      for (let i = 0; i < uv.count; i++) {
        uv.setX(i, uOffset + uv.getX(i) * uSpan);
      }
    }
    uv.needsUpdate = true;
    return geo;
  }, [chapter.id, isMobile]);

  useEffect(() => {
    return () => {
      lensGeo.dispose();
    };
  }, [lensGeo]);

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
    const targetScale = baseScale * (isHovered ? 1.09 : 1.0);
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
          color={isHovered || (isMobile && isFront) ? "#ffd88a" : chapter.accentColor}
          transparent
          opacity={
            isMobile
              ? isFront
                ? 0.48
                : 0.14
              : isHovered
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
          color={isHovered || (isMobile && isFront) ? "#ffe5a8" : "#d9a452"}
          metalness={0.82}
          roughness={0.22}
          emissive={
            isHovered || visited || (isMobile && isFront)
              ? chapter.id === "birthday-sfax"
                ? "#9e2938"
                : "#a86b24"
              : "#000000"
          }
          emissiveIntensity={isHovered ? 0.48 : isFront ? 0.28 : 0.12}
        />
      </mesh>

      {/* Delicate Rotating Constellation Halo Ring */}
      <mesh ref={orbitRingRef} position={[0, 0, -0.03]}>
        <torusGeometry args={[1.25, 0.014, 8, 48]} />
        <meshBasicMaterial
          color={
            chapter.id === "casino-corniche" && visited
              ? "#cfe2ff"
              : chapter.accentColor
          }
          transparent
          opacity={isHovered || (isMobile && isFront) ? 0.86 : 0.3}
        />
      </mesh>

      {/* Constellation Node Star perched at crown of medallion */}
      <group position={[0, 1.38, 0.06]}>
        <sprite scale={[visited ? 0.56 : 0.4, visited ? 0.56 : 0.4, 1]}>
          <spriteMaterial
            map={glowSprite}
            color={
              chapter.id === "casino-corniche"
                ? "#d6e7ff"
                : visited
                  ? "#ffd884"
                  : chapter.accentColor
            }
            transparent
            opacity={isHovered || visited || (isMobile && isFront) ? 0.92 : 0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
        <mesh>
          <octahedronGeometry args={[visited ? 0.07 : 0.05, 0]} />
          <meshStandardMaterial
            color={visited ? "#fff6d6" : chapter.accentColor}
            emissive={visited ? "#ffd06b" : chapter.accentColor}
            emissiveIntensity={visited || isHovered ? 1.1 : 0.5}
          />
        </mesh>
        {visited && (
          <mesh>
            <ringGeometry args={[0.105, 0.13, 24]} />
            <meshBasicMaterial
              color={chapter.id === "casino-corniche" ? "#cfe2ff" : "#f5ca74"}
              transparent
              opacity={0.82}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>

      {/* Painted Scene Artwork Lens (crisp un-hazed artwork) */}
      <mesh geometry={lensGeo} position={[0, 0, 0.004]}>
        {artworkTex ? (
          <meshBasicMaterial map={artworkTex} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#18243b" />
        )}
      </mesh>
    </group>
  );
}

interface SkyConstellationSegment {
  curve: THREE.CatmullRomCurve3;
  lineGeo: THREE.TubeGeometry;
  beads: { pos: THREE.Vector3; isCenter: boolean }[];
  fromId: LocationId;
  toId: LocationId;
}

function buildSkyConstellationSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  midOffset: [number, number, number],
  fromId: LocationId,
  toId: LocationId,
  trimMargin: number,
  beadTs: readonly number[],
  tubeRadius: number
): SkyConstellationSegment {
  const mid = new THREE.Vector3(
    (start.x + end.x) * 0.5 + midOffset[0],
    Math.max(start.y, end.y) + midOffset[1],
    (start.z + end.z) * 0.5 + midOffset[2]
  );
  const fullCurve = new THREE.CatmullRomCurve3([start, mid, end]);
  const arcPts: THREE.Vector3[] = [];
  const steps = 20;
  for (let s = 0; s <= steps; s++) {
    const t = trimMargin + (1 - trimMargin * 2) * (s / steps);
    arcPts.push(fullCurve.getPointAt(t));
  }
  const trimmedCurve = new THREE.CatmullRomCurve3(arcPts);
  const beads = beadTs.map((t, i) => ({
    pos: fullCurve.getPointAt(t),
    isCenter: i === Math.floor(beadTs.length / 2),
  }));
  return {
    curve: fullCurve,
    lineGeo: new THREE.TubeGeometry(trimmedCurve, 32, tubeRadius, 6, false),
    beads,
    fromId,
    toId,
  };
}

export default function HubScene({
  locale,
  visitedLocations,
  onSelectLocation,
  onHoverChapter,
  hoveredChapterId = null,
  onProjectPlaques,
  mobileHubIndex = 0,
  onChangeMobileIndex,
  quality,
}: HubSceneProps) {
  const chapters = useMemo(() => getLocalizedChapters(locale), [locale]);
  const projVecRef = useRef(new THREE.Vector3());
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

  const constellationSegments = useMemo(() => {
    const segs: SkyConstellationSegment[] = [];
    for (let i = 0; i < LOCATIONS.length - 1; i++) {
      const a = LOCATIONS[i];
      const b = LOCATIONS[i + 1];
      const pa = PORTAL_ARC[a.id].pos;
      const pb = PORTAL_ARC[b.id].pos;
      // Anchor smoothly to each medallion's overhead Crown Star (y + 1.38)
      const start = new THREE.Vector3(pa[0], pa[1] + 1.38, pa[2] + 0.04);
      const end = new THREE.Vector3(pb[0], pb[1] + 1.38, pb[2] + 0.04);
      const isCenterSpan = i === 1;
      segs.push(
        buildSkyConstellationSegment(
          start,
          end,
          [0, isCenterSpan ? 0.38 : 0.24, isCenterSpan ? -0.14 : -0.06],
          a.id,
          b.id,
          0.09,
          [0.18, 0.29, 0.4, 0.5, 0.6, 0.71, 0.82],
          0.0042
        )
      );
    }
    return segs;
  }, []);

  const mobileStarPositions = useMemo(
    () =>
      LOCATIONS.map((_, i) => {
        const x = (i - 1.5) * 0.72;
        const y = i === 1 || i === 2 ? 2.31 : 2.22;
        return new THREE.Vector3(x, y, 0.26);
      }),
    []
  );

  const mobileConstellationSegments = useMemo(() => {
    const segs: SkyConstellationSegment[] = [];
    for (let i = 0; i < LOCATIONS.length - 1; i++) {
      segs.push(
        buildSkyConstellationSegment(
          mobileStarPositions[i],
          mobileStarPositions[i + 1],
          [0, i === 1 ? 0.09 : 0.06, -0.02],
          LOCATIONS[i].id,
          LOCATIONS[i + 1].id,
          0.16,
          [0.32, 0.5, 0.68],
          0.0038
        )
      );
    }
    return segs;
  }, [mobileStarPositions]);

  const constellationCurve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    constellationSegments.forEach((seg, segIdx) => {
      const samples = segIdx === 0 ? [0, 0.33, 0.66, 1] : [0.33, 0.66, 1];
      for (const s of samples) {
        pts.push(seg.curve.getPointAt(s));
      }
    });
    return new THREE.CatmullRomCurve3(pts);
  }, [constellationSegments]);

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
      constellationSegments.forEach((s) => s.lineGeo.dispose());
      mobileConstellationSegments.forEach((s) => s.lineGeo.dispose());
      glowSprite.dispose();
    };
  }, [constellationSegments, glowSprite, mobileConstellationSegments, skyGeo]);

  useFrame((state) => {
    if (!quality.reducedMotion && pearlRef.current) {
      const t = (state.clock.elapsedTime * 0.11) % 1;
      const pt = constellationCurve.getPointAt(t);
      pearlRef.current.position.copy(pt);
    }

    if (!quality.isMobile && onProjectPlaques) {
      const vec = projVecRef.current;
      const coords: Partial<
        Record<LocationId, { x: number; y: number; visible: boolean }>
      > = {};
      for (const ch of chapters) {
        const placement = PORTAL_ARC[ch.id];
        const bob = quality.reducedMotion
          ? 0
          : Math.sin(state.clock.elapsedTime * 1.1 + ch.order * 1.45) * 0.07;
        vec.set(
          placement.pos[0],
          placement.pos[1] - 1.38 + bob,
          placement.pos[2] + 0.06
        );
        vec.project(state.camera);
        coords[ch.id] = {
          visible: vec.z >= -1 && vec.z <= 1,
          x: (vec.x * 0.5 + 0.5) * state.size.width,
          y: (-vec.y * 0.5 + 0.5) * state.size.height,
        };
      }
      onProjectPlaques(coords);
    }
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

      {/* Overhead Celestial Star-Arch Constellation Connecting the 4 Crown Stars (Desktop) */}
      {!quality.isMobile &&
        constellationSegments.map((seg) => {
          const lit =
            visitedLocations.includes(seg.fromId) ||
            visitedLocations.includes(seg.toId);
          return (
            <group key={`${seg.fromId}-${seg.toId}`}>
              <mesh geometry={seg.lineGeo}>
                <meshBasicMaterial
                  color={lit ? "#f8d587" : "#9dbbe6"}
                  transparent
                  opacity={lit ? 0.52 : 0.2}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
              {seg.beads.map((bead, bIdx) => (
                <group key={bIdx} position={bead.pos}>
                  <sprite
                    scale={[
                      bead.isCenter ? 0.2 : 0.115,
                      bead.isCenter ? 0.2 : 0.115,
                      1,
                    ]}
                  >
                    <spriteMaterial
                      map={glowSprite}
                      color={lit ? "#ffd884" : "#b8d0f2"}
                      transparent
                      opacity={
                        bead.isCenter ? (lit ? 0.92 : 0.56) : lit ? 0.72 : 0.36
                      }
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </sprite>
                  {bead.isCenter && (
                    <mesh>
                      <octahedronGeometry args={[0.024, 0]} />
                      <meshBasicMaterial color={lit ? "#fff3cf" : "#c7daf5"} />
                    </mesh>
                  )}
                </group>
              ))}
            </group>
          );
        })}

      {/* Overhead Arched Celestial Constellation Strip (Mobile) */}
      {quality.isMobile && (
        <group>
          {mobileConstellationSegments.map((seg, segIdx) => {
            const lit =
              visitedLocations.includes(seg.fromId) ||
              visitedLocations.includes(seg.toId) ||
              mobileHubIndex === segIdx ||
              mobileHubIndex === segIdx + 1;
            return (
              <group key={`${seg.fromId}-${seg.toId}`}>
                <mesh geometry={seg.lineGeo}>
                  <meshBasicMaterial
                    color={lit ? "#f8d587" : "#9dbbe6"}
                    transparent
                    opacity={lit ? 0.55 : 0.22}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </mesh>
                {seg.beads.map((bead, bIdx) => (
                  <sprite
                    key={bIdx}
                    position={bead.pos}
                    scale={[
                      bead.isCenter ? 0.12 : 0.08,
                      bead.isCenter ? 0.12 : 0.08,
                      1,
                    ]}
                  >
                    <spriteMaterial
                      map={glowSprite}
                      color={lit ? "#ffd884" : "#b8d0f2"}
                      transparent
                      opacity={lit ? 0.8 : 0.38}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </sprite>
                ))}
              </group>
            );
          })}
          {chapters.map((ch, idx) => {
            const isCurrent = idx === mobileHubIndex;
            const isDone = visitedLocations.includes(ch.id);
            return (
              <group key={ch.id} position={mobileStarPositions[idx]}>
                <sprite scale={[isCurrent ? 0.38 : 0.24, isCurrent ? 0.38 : 0.24, 1]}>
                  <spriteMaterial
                    map={glowSprite}
                    color={isCurrent || isDone ? "#ffd884" : ch.accentColor}
                    transparent
                    opacity={isCurrent ? 0.92 : isDone ? 0.72 : 0.42}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </sprite>
                <mesh>
                  <octahedronGeometry args={[isCurrent ? 0.048 : 0.032, 0]} />
                  <meshBasicMaterial
                    color={isCurrent ? "#fff6d6" : isDone ? "#f2c36b" : ch.accentColor}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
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
          chapterIndex={idx}
          visited={visitedLocations.includes(chapter.id)}
          glowSprite={glowSprite}
          isMobile={quality.isMobile}
          mobileHubIndex={mobileHubIndex}
          onSelect={onSelectLocation}
          onFocusMobileIndex={onChangeMobileIndex}
          onHover={(ch) => onHoverChapter?.(ch)}
          externalHovered={hoveredChapterId === chapter.id}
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
