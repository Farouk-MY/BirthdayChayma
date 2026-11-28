"use client";

import React, { Component, Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { seededRandom } from "@/src/world/utils/proceduralTextures";

/* -------------------------------------------------------------------------- */
/*  Optional External GLB Loader with Graceful Fallback                       */
/* -------------------------------------------------------------------------- */

interface GlbErrorBoundaryState {
  hasError: boolean;
}

class GlbErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  GlbErrorBoundaryState
> {
  state: GlbErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): GlbErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function GlbMesh({ path }: { path: string }) {
  const gltf = useGLTF(path);
  return <primitive object={gltf.scene} />;
}

export function OptionalGlbModel({
  glbPath,
  fallback,
}: {
  glbPath: string | null;
  fallback: React.ReactNode;
}) {
  if (!glbPath) {
    return <>{fallback}</>;
  }
  return (
    <GlbErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GlbMesh path={glbPath} />
      </Suspense>
    </GlbErrorBoundary>
  );
}

/* -------------------------------------------------------------------------- */
/*  Mediterranean Flora                                                       */
/* -------------------------------------------------------------------------- */

export function OliveTree({
  position = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.095, 0.7, 7]} />
        <meshStandardMaterial color="#735b46" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <dodecahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color="#687a58" roughness={0.86} />
      </mesh>
      <mesh position={[0.2, 0.72, 0.12]} castShadow>
        <dodecahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial color="#768964" roughness={0.88} />
      </mesh>
      <mesh position={[-0.18, 0.76, -0.1]} castShadow>
        <dodecahedronGeometry args={[0.22, 1]} />
        <meshStandardMaterial color="#5d6f4e" roughness={0.88} />
      </mesh>
    </group>
  );
}

export function CypressTree({
  position = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.5, 6]} />
        <meshStandardMaterial color="#6a523e" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow>
        <coneGeometry args={[0.22, 1.32, 8]} />
        <meshStandardMaterial color="#4e6246" roughness={0.88} />
      </mesh>
    </group>
  );
}

export function CoastalPalm({
  position = [0, 0, 0],
  scale = 1,
  phase = 0,
  reducedMotion = false,
}: {
  position?: [number, number, number];
  scale?: number;
  phase?: number;
  reducedMotion?: boolean;
}) {
  const crownRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion || !crownRef.current) return;
    const t = state.clock.elapsedTime + phase;
    crownRef.current.rotation.z = Math.sin(t * 0.9) * 0.05;
    crownRef.current.rotation.x = Math.cos(t * 0.7) * 0.04;
  });

  const frondAngles = [0, 1.05, 2.1, 3.14, 4.19, 5.24];

  return (
    <group position={position} scale={scale}>
      {/* Slightly curved segmented trunk */}
      <mesh position={[0, 0.45, 0]} rotation={[0.04, 0, 0.03]}>
        <cylinderGeometry args={[0.075, 0.11, 0.95, 7]} />
        <meshStandardMaterial color="#6e5745" roughness={0.95} />
      </mesh>
      <mesh position={[0.03, 1.25, 0.03]} rotation={[0.08, 0, -0.04]}>
        <cylinderGeometry args={[0.055, 0.075, 0.8, 7]} />
        <meshStandardMaterial color="#7a624f" roughness={0.95} />
      </mesh>

      <group ref={crownRef} position={[0.04, 1.66, 0.04]}>
        {frondAngles.map((angle, idx) => (
          <group key={idx} rotation={[0, angle, 0]}>
            <mesh position={[0.32, -0.02, 0]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.68, 0.035, 0.16]} />
              <meshStandardMaterial color="#48664e" roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tunisian Architectural & Street Details                                   */
/* -------------------------------------------------------------------------- */

export function LouageVan({
  position = [0, 0, 0],
  rotationY = 0,
  stripeColor = "#c63f38",
  scale = 1,
}: {
  position?: [number, number, number];
  rotationY?: number;
  stripeColor?: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Fake contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[1.05, 2.05]} />
        <meshBasicMaterial color="#3c332b" transparent opacity={0.22} />
      </mesh>

      {/* Main white minibus body */}
      <mesh position={[0, 0.44, 0]} castShadow>
        <boxGeometry args={[0.84, 0.58, 1.78]} />
        <meshStandardMaterial color="#f4f0e8" roughness={0.45} />
      </mesh>

      {/* Tapered cab nose */}
      <mesh position={[0, 0.36, 0.94]} castShadow>
        <boxGeometry args={[0.8, 0.42, 0.24]} />
        <meshStandardMaterial color="#f4f0e8" roughness={0.45} />
      </mesh>

      {/* Tunisian louage regional stripe (red or blue) */}
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[0.855, 0.09, 1.8]} />
        <meshStandardMaterial color={stripeColor} roughness={0.5} />
      </mesh>

      {/* Tinted side & front glass */}
      <mesh position={[0, 0.52, 0.04]}>
        <boxGeometry args={[0.85, 0.22, 1.48]} />
        <meshStandardMaterial color="#2c4156" roughness={0.22} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.51, 0.91]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[0.74, 0.22, 0.06]} />
        <meshStandardMaterial color="#2c4156" roughness={0.22} metalness={0.2} />
      </mesh>

      {/* Roof luggage rack */}
      <mesh position={[0, 0.76, -0.12]}>
        <boxGeometry args={[0.68, 0.05, 1.25]} />
        <meshStandardMaterial color="#7f7b74" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Wheels */}
      {[
        [-0.41, 0.14, 0.56],
        [0.41, 0.14, 0.56],
        [-0.41, 0.14, -0.56],
        [0.41, 0.14, -0.56],
      ].map((wheelPos, i) => (
        <mesh
          key={i}
          position={wheelPos as [number, number, number]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.14, 0.14, 0.1, 12]} />
          <meshStandardMaterial color="#262423" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

export function StoneBench({
  position = [0, 0, 0],
  rotationY = 0,
  color = "#dfd3c1",
}: {
  position?: [number, number, number];
  rotationY?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[1.05, 0.08, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      <mesh position={[-0.38, 0.12, 0]}>
        <boxGeometry args={[0.14, 0.22, 0.36]} />
        <meshStandardMaterial color="#c4b59f" roughness={0.9} />
      </mesh>
      <mesh position={[0.38, 0.12, 0]}>
        <boxGeometry args={[0.14, 0.22, 0.36]} />
        <meshStandardMaterial color="#c4b59f" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function BistroTable({
  position = [0, 0, 0],
  topColor = "#245c8a",
}: {
  position?: [number, number, number];
  topColor?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.05, 20]} />
        <meshStandardMaterial color="#f2eadc" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.488, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.01, 20]} />
        <meshStandardMaterial color={topColor} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.46, 10]} />
        <meshStandardMaterial color="#3c342e" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.04, 14]} />
        <meshStandardMaterial color="#3c342e" roughness={0.7} metalness={0.3} />
      </mesh>
      {/* Two tiny white espresso cups */}
      <mesh position={[-0.1, 0.53, 0.07]}>
        <cylinderGeometry args={[0.036, 0.026, 0.06, 10]} />
        <meshStandardMaterial color="#faf7f2" roughness={0.25} />
      </mesh>
      <mesh position={[0.1, 0.53, -0.06]}>
        <cylinderGeometry args={[0.036, 0.026, 0.06, 10]} />
        <meshStandardMaterial color="#faf7f2" roughness={0.25} />
      </mesh>
    </group>
  );
}

export function BrassLantern({
  position = [0, 0, 0],
  lightColor = "#ffcf85",
}: {
  position?: [number, number, number];
  lightColor?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.5, 6]} />
        <meshStandardMaterial color="#6e5434" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <octahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial
          color={lightColor}
          emissive={lightColor}
          emissiveIntensity={1.1}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export function StreetLamp({
  position = [0, 0, 0],
  height = 1.9,
}: {
  position?: [number, number, number];
  height?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.028, 0.048, height, 8]} />
        <meshStandardMaterial color="#1f2d42" roughness={0.65} metalness={0.35} />
      </mesh>
      <mesh position={[0, height + 0.06, 0]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial
          color="#ffe3a8"
          emissive="#f5b45e"
          emissiveIntensity={1.3}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Lightweight Deterministic Atmospheric Particles                           */
/* -------------------------------------------------------------------------- */

export function AtmosphericParticles({
  count = 36,
  spread = [10, 4, 10],
  center = [0, 2.2, 0],
  color = "#ffe6ba",
  size = 0.055,
  opacity = 0.65,
  seed = 101,
  particleScale = 1,
  reducedMotion = false,
}: {
  count?: number;
  spread?: [number, number, number];
  center?: [number, number, number];
  color?: string;
  size?: number;
  opacity?: number;
  seed?: number;
  particleScale?: number;
  reducedMotion?: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const actualCount = Math.max(0, Math.round(count * particleScale));

  const positions = useMemo(() => {
    const arr = new Float32Array(actualCount * 3);
    const rand = seededRandom(seed);
    for (let i = 0; i < actualCount; i++) {
      arr[i * 3] = center[0] + (rand() - 0.5) * spread[0];
      arr[i * 3 + 1] = center[1] + (rand() - 0.5) * spread[1];
      arr[i * 3 + 2] = center[2] + (rand() - 0.5) * spread[2];
    }
    return arr;
  }, [actualCount, center, seed, spread]);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.035;
  });

  if (actualCount === 0) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={opacity}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
