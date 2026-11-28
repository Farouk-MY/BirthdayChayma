"use client";

import React, { useMemo } from "react";
import * as THREE from "three";

interface IslandBaseProps {
  radius?: number;
  thickness?: number;
  topColor?: string;
  rimColor?: string;
  crustColor?: string;
  shadowColor?: string;
  topTexture?: THREE.Texture | null;
  receiveShadow?: boolean;
  shape?: "round" | "oval" | "courtyard";
}

export function IslandBase({
  radius = 5.6,
  thickness = 0.9,
  topColor = "#e7dcc9",
  rimColor = "#d6c5ad",
  crustColor = "#b98d70",
  shadowColor = "#7b6c5b",
  topTexture = null,
  receiveShadow = true,
  shape = "round",
}: IslandBaseProps) {
  const scaleX = shape === "oval" ? 1.24 : 1;
  const scaleZ = shape === "oval" ? 0.9 : 1;

  const haloMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: shadowColor,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      }),
    [shadowColor]
  );

  if (shape === "courtyard") {
    return (
      <group>
        {/* Warm stone plinth */}
        <mesh position={[0, -0.1, 0]} receiveShadow={receiveShadow}>
          <boxGeometry args={[radius * 1.85, 0.24, radius * 1.6]} />
          <meshStandardMaterial
            color={topColor}
            map={topTexture ?? undefined}
            roughness={0.88}
            metalness={0.02}
          />
        </mesh>

        {/* Chamfered rim */}
        <mesh position={[0, -0.28, 0]}>
          <boxGeometry args={[radius * 1.9, 0.14, radius * 1.65]} />
          <meshStandardMaterial color={rimColor} roughness={0.92} />
        </mesh>

        {/* Terracotta earthen base */}
        <mesh position={[0, -0.58, 0]}>
          <boxGeometry args={[radius * 1.72, thickness * 0.65, radius * 1.48]} />
          <meshStandardMaterial color={crustColor} roughness={0.95} />
        </mesh>

        {/* Soft floating shadow */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.05, 0]}
          material={haloMaterial}
        >
          <circleGeometry args={[radius * 1.25, 36]} />
        </mesh>
      </group>
    );
  }

  return (
    <group scale={[scaleX, 1, scaleZ]}>
      {/* Top terrace surface */}
      <mesh position={[0, -0.09, 0]} receiveShadow={receiveShadow}>
        <cylinderGeometry args={[radius, radius * 1.01, 0.2, 48]} />
        <meshStandardMaterial
          color={topColor}
          map={topTexture ?? undefined}
          roughness={0.88}
          metalness={0.02}
        />
      </mesh>

      {/* Stone border lip */}
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[radius * 1.02, radius * 0.96, 0.14, 48]} />
        <meshStandardMaterial color={rimColor} roughness={0.92} />
      </mesh>

      {/* Sculpted earthen under-crust */}
      <mesh position={[0, -0.24 - thickness * 0.5, 0]}>
        <cylinderGeometry args={[radius * 0.94, radius * 0.54, thickness, 32]} />
        <meshStandardMaterial color={crustColor} roughness={0.96} />
      </mesh>

      {/* Floating ambient shadow disc */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -thickness - 0.52, 0]}
        material={haloMaterial}
      >
        <circleGeometry args={[radius * 1.15, 40]} />
      </mesh>
    </group>
  );
}
