"use client";

import React, { useMemo } from "react";
import * as THREE from "three";

interface PathProps {
  points: [number, number, number][];
  stepCount?: number;
  litCount?: number;
  stoneColor?: string;
  litColor?: string;
}

export function Path({
  points,
  stepCount = 26,
  litCount = 0,
  stoneColor = "#d2c1a8",
  litColor = "#e7b96a",
}: PathProps) {
  const { steps, tubeGeometry } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
    );

    const sampled: Array<{
      pos: [number, number, number];
      yaw: number;
      index: number;
    }> = [];

    for (let i = 0; i < stepCount; i++) {
      const t = i / Math.max(1, stepCount - 1);
      const pt = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const yaw = Math.atan2(tangent.x, tangent.z);
      sampled.push({ pos: [pt.x, pt.y + 0.02, pt.z], yaw, index: i });
    }

    const tube = new THREE.TubeGeometry(curve, 48, 0.075, 8, false);
    return { steps: sampled, tubeGeometry: tube };
  }, [points, stepCount]);

  return (
    <group>
      {/* Subtle recessed path ribbon */}
      <mesh geometry={tubeGeometry} position={[0, -0.025, 0]}>
        <meshStandardMaterial color="#c4b299" roughness={0.95} />
      </mesh>

      {/* Stepping stones */}
      {steps.map((step) => {
        const isLit = step.index < litCount;
        return (
          <mesh
            key={step.index}
            position={step.pos}
            rotation={[0, step.yaw, 0]}
            receiveShadow
          >
            <cylinderGeometry args={[0.17, 0.19, 0.045, 10]} />
            <meshStandardMaterial
              color={isLit ? litColor : stoneColor}
              emissive={isLit ? litColor : "#000000"}
              emissiveIntensity={isLit ? 0.25 : 0}
              roughness={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
}
