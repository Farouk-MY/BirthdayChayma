import * as THREE from "three";

export type LivingStageMode =
  | "sky"
  | "daylight"
  | "lanterns"
  | "birthday"
  | "moonlit-sea";

const MODE_INDEX: Record<LivingStageMode, number> = {
  sky: 0,
  daylight: 1,
  lanterns: 2,
  birthday: 3,
  "moonlit-sea": 4,
};

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uMode;
  uniform float uReducedMotion;
  uniform float uIsMobile;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float radialGlow(vec2 uv, vec2 center, float radius) {
    float d = length(uv - center);
    return exp(-(d * d) / (radius * radius));
  }

  void main() {
    vec2 uv = vUv;
    float t = uReducedMotion > 0.5 ? 0.0 : uTime;
    bool mobile = uIsMobile > 0.5;
    vec3 extraLight = vec3(0.0);

    // ------------------------------------------------------------------
    // Mode 0: Hub Twilight Sky & Organic Mediterranean Horizon
    // ------------------------------------------------------------------
    if (uMode < 0.5) {
      float horizonY = mobile ? 0.405 : 0.34;
      float sunCenterX = mobile ? 0.47 : 0.72;
      if (uv.y < horizonY) {
        float depth = smoothstep(horizonY, 0.03, uv.y);
        float waveA = sin(uv.y * 78.0 - t * 1.45 + uv.x * 6.0);
        float waveB = cos(uv.y * 124.0 + t * 1.1 - uv.x * 9.0);
        uv.x += (waveA * 0.65 + waveB * 0.35) * 0.0022 * depth;
        uv.y += sin(uv.x * 26.0 + t * 0.9) * 0.001 * depth;

        float sunBand = exp(-pow((uv.x - sunCenterX) / 0.26, 2.0));
        float horizontalSparkle = pow(max(0.0, sin(uv.y * 135.0 - t * 2.1 + waveA * 1.8)), 14.0);
        extraLight += vec3(1.0, 0.8, 0.56) * sunBand * horizontalSparkle * 0.19 * depth;
      }

      float cloudBreath = 0.5 + 0.5 * sin(t * 0.55 + uv.x * 3.0);
      extraLight += vec3(0.95, 0.65, 0.42) * cloudBreath * 0.028 * smoothstep(horizonY - 0.06, horizonY + 0.2, uv.y) * smoothstep(horizonY + 0.42, horizonY + 0.14, uv.y);

      float starMinY = mobile ? 0.62 : 0.58;
      if (uv.y > starMinY) {
        vec2 starGrid = mobile ? vec2(44.0, 74.0) : vec2(74.0, 42.0);
        vec2 starUv = uv * starGrid;
        vec2 cell = floor(starUv);
        vec2 local = fract(starUv) - 0.5;
        float rnd = hash(cell);
        if (rnd > 0.945) {
          vec2 jitter = vec2(hash(cell + 7.1), hash(cell + 13.7)) - 0.5;
          float d = length(local - jitter * 0.45);
          float pinpoint = smoothstep(0.16, 0.0, d);
          float tw = 0.35 + 0.65 * (0.5 + 0.5 * sin(t * (1.8 + rnd * 3.2) + rnd * 40.0));
          extraLight += vec3(0.94, 0.96, 1.0) * pinpoint * tw * 0.42;
        }
      }
    }

    // ------------------------------------------------------------------
    // Mode 1: Bab Saadoun Golden Afternoon Sunlight & Breeze
    // ------------------------------------------------------------------
    else if (uMode < 1.5) {
      float edgeMask = mobile
        ? smoothstep(0.68, 0.94, uv.y)
        : smoothstep(0.55, 0.92, uv.y) * (smoothstep(0.32, 0.05, uv.x) + smoothstep(0.68, 0.95, uv.x));
      uv.x += sin(t * 1.5 + uv.y * 14.0) * 0.002 * edgeMask;
      uv.y += cos(t * 1.2 + uv.x * 12.0) * 0.0014 * edgeMask;

      float beam1 = exp(-pow((uv.x * 0.72 + uv.y * 0.55 - (mobile ? 0.74 : 0.92) + sin(t * 0.45) * 0.03) / 0.14, 2.0));
      float beam2 = exp(-pow((uv.x * 0.72 + uv.y * 0.55 - (mobile ? 0.56 : 0.72) + cos(t * 0.35) * 0.025) / 0.11, 2.0));
      float beamPulse = 0.78 + 0.22 * sin(t * 0.9);
      extraLight += vec3(1.0, 0.86, 0.58) * (beam1 * 0.11 + beam2 * 0.075) * beamPulse * smoothstep(0.15, 0.88, uv.y);
    }

    // ------------------------------------------------------------------
    // Mode 2: Dar El Anbar Brass Lanterns & Mirror Shimmer
    // ------------------------------------------------------------------
    else if (uMode < 2.5) {
      float flicker1 = 0.78 + 0.22 * sin(t * 2.8 + 0.4);
      float flicker2 = 0.78 + 0.22 * sin(t * 3.4 + 1.9);
      float flicker3 = 0.78 + 0.22 * cos(t * 2.5 + 0.8);

      if (mobile) {
        extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.50, 0.85), 0.13) * 0.17 * flicker1;
        extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.06, 0.94), 0.10) * 0.14 * flicker2;
        extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.67, 0.95), 0.09) * 0.14 * flicker3;

        float mirrorBox = smoothstep(0.15, 0.19, uv.x) * smoothstep(0.42, 0.38, uv.x)
                        * smoothstep(0.44, 0.48, uv.y) * smoothstep(0.68, 0.64, uv.y);
        float sweepPos = fract(t * 0.16) * 1.4 - 0.2;
        float sweep = exp(-pow(((uv.x - uv.y * 0.25) - (0.12 + sweepPos * 0.25)) / 0.03, 2.0));
        extraLight += vec3(1.0, 0.92, 0.74) * mirrorBox * sweep * 0.22;
      } else {
        extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.36, 0.83), 0.12) * 0.16 * flicker1;
        extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.65, 0.66), 0.08) * 0.14 * flicker2;
        extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.93, 0.72), 0.12) * 0.16 * flicker3;

        float mirrorBox = smoothstep(0.71, 0.74, uv.x) * smoothstep(0.89, 0.86, uv.x)
                        * smoothstep(0.41, 0.45, uv.y) * smoothstep(0.86, 0.82, uv.y);
        float sweepPos = fract(t * 0.16) * 1.4 - 0.2;
        float sweep = exp(-pow(((uv.x - uv.y * 0.28) - (0.62 + sweepPos * 0.25)) / 0.03, 2.0));
        extraLight += vec3(1.0, 0.92, 0.74) * mirrorBox * sweep * 0.22;
      }
    }

    // ------------------------------------------------------------------
    // Mode 3: Birthday Table Candlelight & String Lights
    // ------------------------------------------------------------------
    else if (uMode < 3.5) {
      float candleFlicker = 0.76 + 0.15 * sin(t * 6.5) + 0.09 * cos(t * 10.8);
      vec2 candleCenter = mobile ? vec2(0.505, 0.305) : vec2(0.51, 0.26);
      extraLight += vec3(1.0, 0.75, 0.34) * radialGlow(uv, candleCenter, 0.14) * 0.22 * candleFlicker;

      float bulbPulse1 = 0.62 + 0.38 * sin(t * 2.0 + 0.5);
      float bulbPulse2 = 0.62 + 0.38 * cos(t * 2.4 + 1.6);
      if (mobile) {
        extraLight += vec3(1.0, 0.83, 0.52) * radialGlow(uv, vec2(0.28, 0.85), 0.06) * 0.16 * bulbPulse1;
        extraLight += vec3(1.0, 0.83, 0.52) * radialGlow(uv, vec2(0.70, 0.85), 0.06) * 0.16 * bulbPulse2;
      } else {
        extraLight += vec3(1.0, 0.83, 0.52) * radialGlow(uv, vec2(0.11, 0.72), 0.05) * 0.16 * bulbPulse1;
        extraLight += vec3(1.0, 0.83, 0.52) * radialGlow(uv, vec2(0.91, 0.76), 0.06) * 0.16 * bulbPulse2;

        float balloonBand = smoothstep(0.48, 0.54, uv.y) * smoothstep(0.96, 0.9, uv.y);
        float foilSweep = exp(-pow((uv.x - fract(t * 0.14) * 1.4 + 0.2) / 0.06, 2.0));
        extraLight += vec3(0.9, 0.95, 1.0) * balloonBand * foilSweep * 0.11;
      }
    }

    // ------------------------------------------------------------------
    // Mode 4: Casino Sfax Corniche Moonlit Sea & Palm Breeze
    // ------------------------------------------------------------------
    else {
      float palmMask = mobile
        ? smoothstep(0.34, 0.02, uv.x) * smoothstep(0.54, 0.78, uv.y)
        : smoothstep(0.38, 0.04, uv.x) * smoothstep(0.52, 0.88, uv.y);
      uv.x += sin(t * 1.35 + uv.y * 12.0) * 0.0024 * palmMask;

      float seaMask = mobile
        ? smoothstep(0.35, 0.52, uv.x) * smoothstep(0.47, 0.39, uv.y) * smoothstep(0.24, 0.32, uv.y)
        : smoothstep(0.32, 0.48, uv.x) * smoothstep(0.56, 0.46, uv.y) * smoothstep(0.02, 0.14, uv.y);
      uv.x += sin(uv.y * 86.0 - t * 1.8) * 0.0026 * seaMask;
      uv.y += cos(uv.x * 48.0 + t * 1.3) * 0.0012 * seaMask;

      float moonColX = mobile ? 0.67 : 0.63;
      float moonColumn = exp(-pow((uv.x - moonColX) / 0.1, 2.0));
      float waveGlint = pow(max(0.0, sin(uv.y * 130.0 - t * 2.4 + uv.x * 14.0)), 10.0);
      extraLight += vec3(0.84, 0.91, 1.0) * seaMask * moonColumn * waveGlint * 0.26;

      float moonPulse = 0.85 + 0.15 * sin(t * 0.85);
      vec2 moonCenter = mobile ? vec2(0.70, 0.74) : vec2(0.65, 0.81);
      vec2 lampCenter = mobile ? vec2(0.04, 0.56) : vec2(0.2, 0.75);
      extraLight += vec3(0.85, 0.92, 1.0) * radialGlow(uv, moonCenter, 0.11) * 0.15 * moonPulse;
      extraLight += vec3(1.0, 0.78, 0.42) * radialGlow(uv, lampCenter, 0.08) * 0.15 * (0.82 + 0.18 * sin(t * 3.1));
    }

    vec4 texColor = texture2D(uTexture, clamp(uv, 0.001, 0.999));
    gl_FragColor = vec4(texColor.rgb + extraLight, texColor.a);
  }
`;

export function createLivingStageMaterial(
  texture: THREE.Texture,
  mode: LivingStageMode,
  reducedMotion: boolean,
  isMobile = false
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uTime: { value: 0 },
      uMode: { value: MODE_INDEX[mode] },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
      uIsMobile: { value: isMobile ? 1.0 : 0.0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    toneMapped: false,
  });
}

export function getLivingModeIndex(mode: LivingStageMode): number {
  return MODE_INDEX[mode];
}
