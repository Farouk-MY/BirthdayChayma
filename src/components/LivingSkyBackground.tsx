"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { useDeviceQuality } from "@/src/hooks/useDeviceQuality";
import { seededRandom } from "@/src/world/utils/proceduralTextures";

interface LivingSkyBackgroundProps {
  imageOpacity?: number;
  vignetteStrength?: "clear" | "soft" | "medium" | "deep";
}

export function LivingSkyBackground({
  imageOpacity = 0.6,
  vignetteStrength = "medium",
}: LivingSkyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion, isMobile } = useDeviceQuality();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rand = seededRandom(20031206);
    const starCount = isMobile ? 34 : 58;
    const moteCount = isMobile ? 22 : 38;
    const glintCount = isMobile ? 24 : 42;

    const stars = Array.from({ length: starCount }, () => ({
      x: rand(),
      y: rand() * 0.48,
      r: 0.7 + rand() * 1.4,
      speed: 1.2 + rand() * 2.4,
      phase: rand() * Math.PI * 2,
    }));

    const motes = Array.from({ length: moteCount }, () => ({
      x: rand(),
      y: rand(),
      r: 1.0 + rand() * 2.1,
      vy: 0.008 + rand() * 0.015,
      vx: (rand() - 0.5) * 0.006,
      phase: rand() * Math.PI * 2,
    }));

    const glints = Array.from({ length: glintCount }, () => ({
      x: rand(),
      y: 0.69 + rand() * 0.28,
      w: 10 + rand() * 28,
      speed: 1.5 + rand() * 2.8,
      phase: rand() * Math.PI * 2,
    }));

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) * 0.001;
      ctx.clearRect(0, 0, width, height);

      // 1. Twinkling zenith stars
      for (const s of stars) {
        const alpha = reducedMotion
          ? 0.45
          : 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 246, 224, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Occasional shooting star across upper sky
      if (!reducedMotion) {
        const cycle = t % 9.5;
        if (cycle < 1.15) {
          const p = cycle / 1.15;
          const sx = width * (0.18 + p * 0.42);
          const sy = height * (0.1 + p * 0.17);
          const tailX = sx - 58;
          const tailY = sy - 23;
          const fade = Math.sin(p * Math.PI);
          const grad = ctx.createLinearGradient(tailX, tailY, sx, sy);
          grad.addColorStop(0, "rgba(255, 240, 200, 0)");
          grad.addColorStop(1, `rgba(255, 244, 214, ${(0.85 * fade).toFixed(3)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
      }

      // 3. Flowing sea shimmer glints along bottom horizon (~68%–98% height)
      for (const g of glints) {
        const shimmer = reducedMotion
          ? 0.22
          : Math.max(0, Math.sin(t * g.speed + g.phase));
        const gx = ((g.x + (reducedMotion ? 0 : t * 0.012)) % 1) * width;
        const gy = g.y * height;
        const alpha = 0.08 + shimmer * 0.28;
        ctx.fillStyle = `rgba(255, 214, 155, ${alpha.toFixed(3)})`;
        ctx.fillRect(gx - g.w * 0.5, gy, g.w, 1.5);
      }

      // 4. Gently rising golden dust motes
      for (const m of motes) {
        const my = reducedMotion
          ? m.y
          : ((m.y - t * m.vy) % 1 + 1) % 1;
        const mx = reducedMotion
          ? m.x
          : ((m.x + Math.sin(t * 0.6 + m.phase) * 0.012 + t * m.vx) % 1 + 1) % 1;
        const pulse = reducedMotion
          ? 0.45
          : 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.phase));
        ctx.fillStyle = `rgba(255, 224, 158, ${pulse.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx * width, my * height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [isMobile, reducedMotion]);

  const vignetteClass =
    vignetteStrength === "clear"
      ? "bg-gradient-to-b from-[#050914]/42 via-transparent to-[#050914]/52"
      : vignetteStrength === "deep"
        ? "bg-[radial-gradient(circle_at_50%_38%,rgba(11,18,34,0.35)_0%,rgba(5,9,18,0.88)_100%)]"
        : vignetteStrength === "soft"
          ? "bg-[radial-gradient(circle_at_50%_38%,rgba(11,18,34,0.2)_0%,rgba(6,10,20,0.75)_100%)]"
          : "bg-[radial-gradient(circle_at_50%_38%,rgba(11,18,34,0.28)_0%,rgba(6,10,20,0.84)_100%)]";

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Slow Ken Burns breathing sky artwork */}
      <motion.div
        className="absolute inset-0"
        animate={
          reducedMotion
            ? undefined
            : {
                scale: [1.02, 1.09, 1.02],
                x: ["-1.2%", "1.2%", "-1.2%"],
                y: ["-0.8%", "0.8%", "-0.8%"],
              }
        }
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            isMobile
              ? "/assets/derived/scenes/mobile/hub-sky.webp"
              : "/assets/derived/scenes/hub-sky.webp"
          }
          alt=""
          className="h-full w-full object-cover"
          style={{ opacity: imageOpacity }}
        />
      </motion.div>

      {/* Live 60fps atmospheric stars, sea glints & motes */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Depth vignette */}
      <div className={`absolute inset-0 ${vignetteClass}`} />
    </div>
  );
}
