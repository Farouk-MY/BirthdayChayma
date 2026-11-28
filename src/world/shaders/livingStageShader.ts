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
    vec3 extraLight = vec3(0.0);

    // ------------------------------------------------------------------
    // Mode 0: Hub Twilight Sky & Sea Horizon
    // ------------------------------------------------------------------
    if (uMode < 0.5) {
      // Gentle water ripples across bottom ~34%
      if (uv.y < 0.34) {
        float depth = smoothstep(0.34, 0.02, uv.y);
        uv.x += sin(uv.y * 95.0 - t * 2.1) * 0.0028 * depth;
        uv.y += cos(uv.x * 48.0 + t * 1.4) * 0.0014 * depth;

        float glint = pow(max(0.0, sin(uv.x * 110.0 + t * 2.4 + sin(uv.y * 80.0) * 2.0)), 10.0);
        extraLight += vec3(1.0, 0.82, 0.62) * glint * 0.22 * depth;
      }

      // Soft breathing golden clouds mid-sky
      float cloudBreath = 0.5 + 0.5 * sin(t * 0.6 + uv.x * 3.5);
      extraLight += vec3(0.95, 0.65, 0.42) * cloudBreath * 0.035 * smoothstep(0.25, 0.55, uv.y) * smoothstep(0.8, 0.48, uv.y);

      // Subtle twinkling upper-sky stars
      if (uv.y > 0.58) {
        vec2 grid = floor(uv * vec2(80.0, 45.0));
        float rnd = hash(grid);
        if (rnd > 0.965) {
          float tw = 0.5 + 0.5 * sin(t * (2.5 + rnd * 4.0) + rnd * 40.0);
          extraLight += vec3(0.92, 0.95, 1.0) * tw * 0.22;
        }
      }
    }

    // ------------------------------------------------------------------
    // Mode 1: Bab Saadoun Golden Afternoon Sunlight & Breeze
    // ------------------------------------------------------------------
    else if (uMode < 1.5) {
      // Soft olive-tree foliage breeze sway at upper edges
      float edgeMask = smoothstep(0.55, 0.92, uv.y) * (smoothstep(0.32, 0.05, uv.x) + smoothstep(0.68, 0.95, uv.x));
      uv.x += sin(t * 1.5 + uv.y * 14.0) * 0.0022 * edgeMask;
      uv.y += cos(t * 1.2 + uv.x * 12.0) * 0.0015 * edgeMask;

      // Sweeping diagonal golden sunbeams from top right
      float beam1 = exp(-pow((uv.x * 0.72 + uv.y * 0.55 - 0.92 + sin(t * 0.45) * 0.03) / 0.14, 2.0));
      float beam2 = exp(-pow((uv.x * 0.72 + uv.y * 0.55 - 0.72 + cos(t * 0.35) * 0.025) / 0.11, 2.0));
      float beamPulse = 0.78 + 0.22 * sin(t * 0.9);
      extraLight += vec3(1.0, 0.86, 0.58) * (beam1 * 0.12 + beam2 * 0.08) * beamPulse * smoothstep(0.05, 0.85, uv.y);
    }

    // ------------------------------------------------------------------
    // Mode 2: Dar El Anbar Brass Lanterns & Mirror Shimmer
    // ------------------------------------------------------------------
    else if (uMode < 2.5) {
      float flicker1 = 0.75 + 0.25 * sin(t * 3.1 + 0.4);
      float flicker2 = 0.75 + 0.25 * sin(t * 3.8 + 1.9);
      float flicker3 = 0.75 + 0.25 * cos(t * 2.7 + 0.8);

      // Warm amber halos on hanging lanterns & sconces
      extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.36, 0.83), 0.12) * 0.18 * flicker1;
      extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.65, 0.66), 0.08) * 0.16 * flicker2;
      extraLight += vec3(1.0, 0.76, 0.38) * radialGlow(uv, vec2(0.93, 0.72), 0.12) * 0.18 * flicker3;

      // Delicate diagonal light shimmer gliding across the arched mirror
      float mirrorBox = smoothstep(0.71, 0.74, uv.x) * smoothstep(0.89, 0.86, uv.x)
                      * smoothstep(0.41, 0.45, uv.y) * smoothstep(0.86, 0.82, uv.y);
      float sweepPos = fract(t * 0.16) * 1.4 - 0.2;
      float sweep = exp(-pow(((uv.x - uv.y * 0.28) - (0.62 + sweepPos * 0.25)) / 0.03, 2.0));
      extraLight += vec3(1.0, 0.92, 0.74) * mirrorBox * sweep * 0.24;
    }

    // ------------------------------------------------------------------
    // Mode 3: Birthday Table Candlelight & String Lights
    // ------------------------------------------------------------------
    else if (uMode < 3.5) {
      // Live flickering candle warmth over the cake
      float candleFlicker = 0.75 + 0.16 * sin(t * 6.8) + 0.09 * cos(t * 11.4);
      extraLight += vec3(1.0, 0.75, 0.34) * radialGlow(uv, vec2(0.51, 0.26), 0.14) * 0.24 * candleFlicker;

      // Twinkling terrace string light bulbs outside the timber windows
      float bulbPulse1 = 0.6 + 0.4 * sin(t * 2.1 + 0.5);
      float bulbPulse2 = 0.6 + 0.4 * cos(t * 2.5 + 1.6);
      extraLight += vec3(1.0, 0.83, 0.52) * radialGlow(uv, vec2(0.11, 0.72), 0.05) * 0.18 * bulbPulse1;
      extraLight += vec3(1.0, 0.83, 0.52) * radialGlow(uv, vec2(0.91, 0.76), 0.06) * 0.18 * bulbPulse2;

      // Soft silver shimmer on the HAPPY BIRTHDAY foil balloons
      float balloonBand = smoothstep(0.48, 0.54, uv.y) * smoothstep(0.96, 0.9, uv.y);
      float foilSweep = exp(-pow((uv.x - fract(t * 0.14) * 1.4 + 0.2) / 0.06, 2.0));
      extraLight += vec3(0.9, 0.95, 1.0) * balloonBand * foilSweep * 0.12;
    }

    // ------------------------------------------------------------------
    // Mode 4: Casino Sfax Corniche Moonlit Sea & Palm Breeze
    // ------------------------------------------------------------------
    else {
      // Gentle coastal palm frond breeze sway on upper-left
      float palmMask = smoothstep(0.38, 0.04, uv.x) * smoothstep(0.52, 0.88, uv.y);
      uv.x += sin(t * 1.4 + uv.y * 12.0) * 0.0026 * palmMask;

      // Flowing night Mediterranean waves & shimmering silver moon reflection
      float seaMask = smoothstep(0.32, 0.48, uv.x) * smoothstep(0.56, 0.46, uv.y) * smoothstep(0.02, 0.14, uv.y);
      uv.x += sin(uv.y * 92.0 - t * 2.0) * 0.0032 * seaMask;
      uv.y += cos(uv.x * 54.0 + t * 1.5) * 0.0014 * seaMask;

      float moonColumn = exp(-pow((uv.x - 0.63) / 0.09, 2.0));
      float waveGlint = pow(max(0.0, sin(uv.y * 120.0 - t * 2.8 + sin(uv.x * 45.0) * 2.0)), 6.0);
      extraLight += vec3(0.84, 0.91, 1.0) * seaMask * moonColumn * waveGlint * 0.28;

      // Soft breathing halo around full moon & streetlamps
      float moonPulse = 0.85 + 0.15 * sin(t * 0.9);
      extraLight += vec3(0.85, 0.92, 1.0) * radialGlow(uv, vec2(0.65, 0.81), 0.11) * 0.16 * moonPulse;
      extraLight += vec3(1.0, 0.78, 0.42) * radialGlow(uv, vec2(0.2, 0.75), 0.08) * 0.16 * (0.82 + 0.18 * sin(t * 3.4));
    }

    vec4 texColor = texture2D(uTexture, clamp(uv, 0.001, 0.999));
    gl_FragColor = vec4(texColor.rgb + extraLight, texColor.a);
  }
`;

export function createLivingStageMaterial(
  texture: THREE.Texture,
  mode: LivingStageMode,
  reducedMotion: boolean
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uTime: { value: 0 },
      uMode: { value: MODE_INDEX[mode] },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    toneMapped: false,
  });
}

export function getLivingModeIndex(mode: LivingStageMode): number {
  return MODE_INDEX[mode];
}
