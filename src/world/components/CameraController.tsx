"use client";

import React, { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { CameraPose } from "@/src/types";

interface CameraControllerProps {
  pose: CameraPose;
  reducedMotion?: boolean;
  isMobile?: boolean;
  isHub?: boolean;
  calmMode?: boolean;
  minDistance?: number;
  maxDistance?: number;
}

export function CameraController({
  pose,
  reducedMotion = false,
  isMobile = false,
  isHub = false,
  calmMode = false,
  minDistance = 2.8,
  maxDistance = 14,
}: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { size } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...pose.position));
  const desiredTarget = useRef(new THREE.Vector3(...pose.target));
  const desiredFov = useRef<number>(pose.fov ?? 42);
  const needsSnap = useRef(false);
  const isTransitioning = useRef(true);
  const userInteracting = useRef(false);

  useEffect(() => {
    const targetVec = new THREE.Vector3(...pose.target);
    const basePosVec = new THREE.Vector3(...pose.position);

    // On narrow portrait desktop/tablet resize (non-mobile-carousel / non-mobile-pan),
    // gently pull back slightly; on true mobile (< 768px) keep the tight immersive mobileCamera framing!
    const aspect = size.width / Math.max(1, size.height);
    if (!isMobile && aspect < 0.95) {
      const pullBack = aspect < 0.55 ? 1.55 : aspect < 0.75 ? 1.38 : 1.22;
      const offset = basePosVec.clone().sub(targetVec).multiplyScalar(pullBack);
      basePosVec.copy(targetVec).add(offset);
    }

    desiredPos.current.copy(basePosVec);
    desiredTarget.current.copy(targetVec);
    desiredFov.current = pose.fov ?? 42;
    isTransitioning.current = true;
    needsSnap.current = reducedMotion;
  }, [isMobile, pose, reducedMotion, size.height, size.width]);

  useFrame((state, delta) => {
    const cam = state.camera;

    if (
      cam instanceof THREE.PerspectiveCamera &&
      Math.abs(cam.fov - desiredFov.current) > 0.05
    ) {
      cam.fov = desiredFov.current;
      cam.updateProjectionMatrix();
    }

    if (needsSnap.current) {
      cam.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      needsSnap.current = false;
      isTransitioning.current = false;
      return;
    }

    if (reducedMotion || userInteracting.current) {
      return;
    }

    const t = state.clock.elapsedTime;
    const breathPos = desiredPos.current.clone();
    const swayRate = calmMode ? 0.28 : 0.42;
    breathPos.x += Math.sin(t * swayRate) * (isMobile ? 0.08 : 0.14);
    breathPos.y += Math.cos(t * (swayRate + 0.12)) * (isMobile ? 0.04 : 0.06);

    if (isTransitioning.current) {
      const speed = calmMode ? 2.6 : 3.8;
      const step = 1 - Math.exp(-speed * Math.min(delta, 0.1));
      cam.position.lerp(breathPos, step);

      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget.current, step);
        controlsRef.current.update();

        const posDist = cam.position.distanceTo(breathPos);
        const tgtDist = controlsRef.current.target.distanceTo(
          desiredTarget.current
        );
        if (posDist < 0.03 && tgtDist < 0.03) {
          isTransitioning.current = false;
        }
      }
    } else {
      const breathStep = 1 - Math.exp(-1.5 * Math.min(delta, 0.1));
      cam.position.lerp(breathPos, breathStep);
      if (controlsRef.current) {
        controlsRef.current.update();
      }
    }
  });

  // On mobile Hub, disable OrbitControls rotation so horizontal touch swipes spin the 3D carousel cleanly.
  // On mobile chapters, expand horizontal azimuth (-0.68..+0.68) so 1-finger drag pans across the living scene!
  const enableRotate = !(isMobile && isHub);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableRotate={enableRotate}
      enableZoom={!isMobile || !isHub}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      minDistance={isMobile && !isHub ? 6.2 : minDistance}
      maxDistance={isMobile && !isHub ? 9.4 : maxDistance}
      minAzimuthAngle={isHub ? -0.45 : isMobile ? -0.22 : -0.38}
      maxAzimuthAngle={isHub ? 0.45 : isMobile ? 0.22 : 0.38}
      minPolarAngle={isMobile && !isHub ? Math.PI / 2 - 0.12 : Math.PI / 2 - 0.32}
      maxPolarAngle={isMobile && !isHub ? Math.PI / 2 + 0.12 : Math.PI / 2 + 0.18}
      onStart={() => {
        userInteracting.current = true;
        isTransitioning.current = false;
      }}
      onEnd={() => {
        userInteracting.current = false;
      }}
    />
  );
}
