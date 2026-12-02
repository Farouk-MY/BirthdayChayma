import * as THREE from "three";

/**
 * Deterministic mulberry32 PRNG so 3D scenes never call Math.random() during render.
 */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  return { canvas, ctx };
}

/**
 * Tunisian geometric zellige tile border texture inspired by Dar El Anbar.
 */
export function createTunisianTileTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 64);
  if (ctx) {
    ctx.fillStyle = "#f4efe6";
    ctx.fillRect(0, 0, 256, 64);

    const tileColors = ["#1c4e80", "#2292a4", "#d98236", "#1f3a52"];
    for (let i = 0; i < 4; i++) {
      const x = i * 64;
      ctx.strokeStyle = "#b8a996";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, 2, 60, 60);

      // Outer diamond
      ctx.fillStyle = tileColors[i % tileColors.length];
      ctx.beginPath();
      ctx.moveTo(x + 32, 8);
      ctx.lineTo(x + 56, 32);
      ctx.lineTo(x + 32, 56);
      ctx.lineTo(x + 8, 32);
      ctx.closePath();
      ctx.fill();

      // Inner star
      ctx.fillStyle = "#f4efe6";
      ctx.beginPath();
      ctx.arc(x + 32, 32, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = tileColors[(i + 1) % tileColors.length];
      ctx.beginPath();
      for (let p = 0; p < 8; p++) {
        const angle = (p * Math.PI) / 4;
        const r = p % 2 === 0 ? 10 : 4;
        const px = x + 32 + Math.cos(angle) * r;
        const py = 32 + Math.sin(angle) * r;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Painted terracotta Tunisian medina ramparts & arch mural inspired by Dar El Anbar's mirror wall.
 */
export function createMedinaMuralTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  if (ctx) {
    // Soft painted Mediterranean sky
    const sky = ctx.createLinearGradient(0, 0, 0, 290);
    sky.addColorStop(0, "#75a6be");
    sky.addColorStop(1, "#c8d9dc");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);

    // Soft clouds
    ctx.fillStyle = "rgba(248, 244, 236, 0.72)";
    for (const [cx, cy, rx, ry] of [
      [110, 95, 68, 18],
      [250, 72, 82, 20],
      [395, 110, 64, 16],
    ]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm ground courtyard
    ctx.fillStyle = "#b87e5c";
    ctx.fillRect(0, 385, 512, 127);

    // Terracotta medina rampart wall
    ctx.fillStyle = "#c97b58";
    ctx.fillRect(28, 215, 456, 175);

    // Battlements / merlons along top
    for (let x = 36; x < 470; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 215);
      ctx.lineTo(x + 12, 182);
      ctx.lineTo(x + 24, 215);
      ctx.closePath();
      ctx.fill();
    }

    // Small left dome
    ctx.fillStyle = "#b96a48";
    ctx.beginPath();
    ctx.arc(92, 215, 34, Math.PI, 0);
    ctx.fill();

    // Two arched doorways
    for (const [ax, aw, ah] of [
      [120, 74, 112],
      [338, 108, 145],
    ]) {
      ctx.fillStyle = "#9b563b";
      ctx.beginPath();
      ctx.arc(ax, 385 - ah + aw / 2, aw / 2, Math.PI, 0);
      ctx.lineTo(ax + aw / 2, 385);
      ctx.lineTo(ax - aw / 2, 385);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#3c2720";
      ctx.beginPath();
      ctx.arc(ax, 385 - ah + aw / 2 + 6, aw / 2 - 12, Math.PI, 0);
      ctx.lineTo(ax + aw / 2 - 12, 385);
      ctx.lineTo(ax - aw / 2 + 12, 385);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle stone joint lines
    ctx.strokeStyle = "rgba(120, 62, 42, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 220, 448, 165);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Subtle warm limestone flagstone texture for Tunisian station & hub plazas.
 */
export function createLimestonePavingTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  if (ctx) {
    ctx.fillStyle = "#dfd3c1";
    ctx.fillRect(0, 0, 256, 256);

    const rand = seededRandom(42);
    const rows = 8;
    const cols = 4;
    const cellW = 256 / cols;
    const cellH = 256 / rows;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cellW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = Math.floor((rand() - 0.5) * 14);
        ctx.fillStyle = `rgb(${220 + shade}, ${208 + shade}, ${189 + shade})`;
        ctx.fillRect(
          c * cellW + offset + 2,
          r * cellH + 2,
          cellW - 4,
          cellH - 4
        );
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Crisp Tunisian signage texture for Bab Saadoun louage station & routes.
 */
export function createSignboardTexture(
  title: string,
  subtitle: string,
  bg = "#f5efe6",
  border = "#245c8a",
  fg = "#1d2a3a"
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 160);
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 140);

    ctx.fillStyle = fg;
    ctx.font = "bold 44px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 256, 62);

    ctx.fillStyle = border;
    ctx.font = "600 24px sans-serif";
    ctx.fillText(subtitle, 256, 114);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * 64x64 soft radial bokeh glow sprite so WebGL Points never render as hard squares.
 */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(64, 64);
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(255, 246, 224, 0.78)");
    grad.addColorStop(0.65, "rgba(255, 228, 175, 0.22)");
    grad.addColorStop(1, "rgba(255, 228, 175, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Etched velvet-and-gold nameplate rendered beneath each 3D Hub memory medallion.
 */
export function createMedallionPlaqueTexture(
  chapterNumber: string,
  label: string,
  visited: boolean,
  chapterPrefix = "CHAPTER",
  isRtl = false
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 128);
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);

    // Rounded velvet pill background
    const x = 10;
    const y = 12;
    const w = 492;
    const h = 104;
    const r = 52;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    const bg = ctx.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, "rgba(18, 28, 48, 0.94)");
    bg.addColorStop(1, "rgba(8, 14, 28, 0.96)");
    ctx.fillStyle = bg;
    ctx.fill();

    ctx.strokeStyle = visited
      ? "rgba(245, 208, 122, 0.9)"
      : "rgba(218, 174, 102, 0.55)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Chapter numeral
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillStyle = "#e6b86a";
    ctx.font = "600 22px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const eyebrow = visited
      ? `${chapterPrefix} ${chapterNumber} · ✓`
      : `${chapterPrefix} ${chapterNumber}`;
    ctx.fillText(eyebrow, 256, 41);

    // Destination title
    ctx.fillStyle = "#fbf6ec";
    ctx.font = isRtl ? "600 32px sans-serif" : "600 34px Georgia, serif";
    ctx.fillText(label, 256, 82);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
