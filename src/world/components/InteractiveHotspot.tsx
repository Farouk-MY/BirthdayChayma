"use client";

import React, { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

interface InteractiveHotspotProps {
  id: string;
  label: string;
  shortHint?: string;
  position: [number, number, number];
  active?: boolean;
  visited?: boolean;
  accentColor?: string;
  darkSurface?: boolean;
  reducedMotion?: boolean;
  onSelect: (id: string) => void;
}

export function InteractiveHotspot({
  id,
  label,
  shortHint,
  position,
  active = false,
  visited = false,
  accentColor = "#d49a45",
  darkSurface = false,
  reducedMotion = false,
  onSelect,
}: InteractiveHotspotProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.14;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (orbRef.current) {
      orbRef.current.position.y = Math.sin(t * 2.1) * 0.06;
    }
  });

  const handleActivate = () => {
    onSelect(id);
  };

  return (
    <group position={position}>
      {/* Ground / surface glowing ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]}>
        <ringGeometry args={[0.16, 0.24, 24]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={active ? 0.95 : hovered ? 0.8 : 0.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating luminous beacon orb */}
      <mesh
        ref={orbRef}
        onClick={(e) => {
          e.stopPropagation();
          handleActivate();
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
        <sphereGeometry args={[active ? 0.13 : 0.1, 16, 16]} />
        <meshStandardMaterial
          color={active ? "#fff3d6" : accentColor}
          emissive={accentColor}
          emissiveIntensity={active ? 1.15 : hovered ? 0.95 : 0.65}
          roughness={0.25}
        />
      </mesh>

      {/* Accessible floating label pill */}
      <Html
        position={[0, 0.34, 0]}
        center
        distanceFactor={9.5}
        zIndexRange={[10, 0]}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleActivate();
          }}
          aria-pressed={active}
          className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-md backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer ${
            active
              ? "border-amber-300 bg-amber-50/95 text-[#2c2623] scale-105"
              : darkSurface
                ? "border-sky-200/35 bg-[#0e1d36]/85 text-[#e6eefb] hover:border-amber-300/70"
                : "border-[#b9aa96]/60 bg-[#fbf6ee]/90 text-[#2c2623] hover:border-[#c86d51]"
          }`}
        >
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: visited && !active ? "#687a58" : accentColor }}
          />
          <span>{label}</span>
          {shortHint && active && (
            <span className="hidden sm:inline text-[10px] opacity-70">
              · {shortHint}
            </span>
          )}
        </button>
      </Html>
    </group>
  );
}
