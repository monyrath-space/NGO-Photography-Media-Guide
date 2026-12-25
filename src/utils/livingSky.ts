import type { ThemeMode } from './theme';

export type LivingSkyStage = 'dawn' | 'sunrise' | 'day' | 'golden' | 'sunset' | 'night';
export type LivingSkyMode = 'timelapse' | 'realtime';

export interface LivingSkyConfig {
  enabled: boolean;
  cycleDurationSec: number;
  intensity: number;
  cloudSpeed: number;
  starVisibility: number;
  landscapeVisibility: number;
  mode: LivingSkyMode;
}

export interface LivingSkyFrame {
  progress: number;
  stage: LivingSkyStage;
  zenithColor: string;
  upperColor: string;
  midColor: string;
  horizonColor: string;
  sunX: number;
  sunY: number;
  sunOpacity: number;
  sunScale: number;
  sunColor: string;
  sunGlowColor: string;
  raysOpacity: number;
  moonX: number;
  moonY: number;
  moonOpacity: number;
  starsOpacity: number;
  cloudOpacity: number;
  cloudLightColor: string;
  cloudShadowColor: string;
  mistOpacity: number;
  mistColor: string;
  farRidgeColor: string;
  midFieldColor: string;
  nearPalmColor: string;
  reflectionOpacity: number;
  reflectionColor: string;
  scrimTop: string;
  scrimMid: string;
  scrimBottom: string;
}

export const LIVING_SKY_STORAGE_KEY = 'ngo-photo-guide-living-sky-v1';

export const STAGE_PROGRESS_PRESETS: Record<LivingSkyStage, number> = {
  dawn: 0.08,
  sunrise: 0.21,
  day: 0.41,
  golden: 0.62,
  sunset: 0.76,
  night: 0.9,
};

interface SkyKeyframe {
  p: number;
  zenith: [number, number, number];
  upper: [number, number, number];
  mid: [number, number, number];
  horizon: [number, number, number];
  sunX: number;
  sunY: number;
  sunOpacity: number;
  sunScale: number;
  sunColor: [number, number, number];
  sunGlowColor: [number, number, number];
  raysOpacity: number;
  moonX: number;
  moonY: number;
  moonOpacity: number;
  starsOpacity: number;
  cloudOpacity: number;
  cloudLight: [number, number, number];
  cloudShadow: [number, number, number];
  mistOpacity: number;
  mistColor: [number, number, number];
  farRidge: [number, number, number];
  midField: [number, number, number];
  nearPalm: [number, number, number];
  reflectionOpacity: number;
  reflectionColor: [number, number, number];
  lightScrimAlpha: number;
  darkScrimAlpha: number;
}

/**
 * Seamless 24h atmospheric timeline where p = 0 and p = 1 match identically
 * so wrapping from starry night into early dawn produces zero sudden color jumps.
 */
const SKY_KEYFRAMES: readonly SkyKeyframe[] = [
  // p = 0.00 (Pre-dawn transition out of starry night)
  {
    p: 0.0,
    zenith: [11, 20, 44],
    upper: [22, 34, 68],
    mid: [42, 46, 86],
    horizon: [86, 62, 92],
    sunX: 8,
    sunY: 106,
    sunOpacity: 0,
    sunScale: 0.9,
    sunColor: [255, 178, 122],
    sunGlowColor: [242, 134, 96],
    raysOpacity: 0,
    moonX: 93,
    moonY: 22,
    moonOpacity: 0.32,
    starsOpacity: 0.45,
    cloudOpacity: 0.34,
    cloudLight: [108, 98, 138],
    cloudShadow: [38, 42, 74],
    mistOpacity: 0.34,
    mistColor: [116, 108, 152],
    farRidge: [38, 40, 68],
    midField: [24, 28, 46],
    nearPalm: [13, 17, 29],
    reflectionOpacity: 0.28,
    reflectionColor: [122, 92, 132],
    lightScrimAlpha: 0.42,
    darkScrimAlpha: 0.14,
  },
  // p = 0.08 — STAGE 1: Early Dawn
  {
    p: 0.08,
    zenith: [22, 38, 78],
    upper: [54, 61, 114],
    mid: [132, 92, 124],
    horizon: [232, 142, 120],
    sunX: 9,
    sunY: 88,
    sunOpacity: 0.3,
    sunScale: 1.02,
    sunColor: [255, 186, 130],
    sunGlowColor: [244, 132, 102],
    raysOpacity: 0.24,
    moonX: 95,
    moonY: 34,
    moonOpacity: 0.04,
    starsOpacity: 0.12,
    cloudOpacity: 0.48,
    cloudLight: [238, 172, 162],
    cloudShadow: [88, 76, 116],
    mistOpacity: 0.56,
    mistColor: [224, 184, 180],
    farRidge: [68, 60, 92],
    midField: [42, 43, 66],
    nearPalm: [22, 26, 39],
    reflectionOpacity: 0.48,
    reflectionColor: [230, 152, 128],
    lightScrimAlpha: 0.34,
    darkScrimAlpha: 0.16,
  },
  // p = 0.21 — STAGE 2: Golden Sunrise
  {
    p: 0.21,
    zenith: [46, 105, 162],
    upper: [96, 152, 194],
    mid: [192, 184, 166],
    horizon: [248, 200, 124],
    sunX: 11,
    sunY: 56,
    sunOpacity: 0.96,
    sunScale: 1.06,
    sunColor: [255, 238, 188],
    sunGlowColor: [252, 188, 96],
    raysOpacity: 0.78,
    moonX: 97,
    moonY: 56,
    moonOpacity: 0,
    starsOpacity: 0,
    cloudOpacity: 0.72,
    cloudLight: [255, 236, 206],
    cloudShadow: [164, 160, 174],
    mistOpacity: 0.38,
    mistColor: [252, 230, 192],
    farRidge: [88, 108, 120],
    midField: [58, 78, 76],
    nearPalm: [29, 44, 42],
    reflectionOpacity: 0.72,
    reflectionColor: [252, 204, 126],
    lightScrimAlpha: 0.16,
    darkScrimAlpha: 0.34,
  },
  // p = 0.41 — STAGE 3: Bright Daytime
  {
    p: 0.41,
    zenith: [44, 124, 196],
    upper: [96, 166, 224],
    mid: [162, 208, 238],
    horizon: [218, 236, 246],
    sunX: 50,
    sunY: 12,
    sunOpacity: 0.92,
    sunScale: 0.86,
    sunColor: [255, 252, 236],
    sunGlowColor: [255, 244, 200],
    raysOpacity: 0.24,
    moonX: 8,
    moonY: 78,
    moonOpacity: 0,
    starsOpacity: 0,
    cloudOpacity: 0.88,
    cloudLight: [255, 255, 255],
    cloudShadow: [194, 214, 232],
    mistOpacity: 0.14,
    mistColor: [232, 242, 248],
    farRidge: [96, 134, 152],
    midField: [64, 104, 86],
    nearPalm: [31, 58, 44],
    reflectionOpacity: 0.36,
    reflectionColor: [228, 242, 250],
    lightScrimAlpha: 0.12,
    darkScrimAlpha: 0.48,
  },
  // p = 0.62 — STAGE 4: Golden Hour
  {
    p: 0.62,
    zenith: [58, 100, 146],
    upper: [132, 138, 154],
    mid: [218, 156, 102],
    horizon: [248, 178, 92],
    sunX: 90,
    sunY: 54,
    sunOpacity: 0.98,
    sunScale: 1.12,
    sunColor: [255, 224, 156],
    sunGlowColor: [246, 152, 68],
    raysOpacity: 0.86,
    moonX: 10,
    moonY: 62,
    moonOpacity: 0,
    starsOpacity: 0,
    cloudOpacity: 0.78,
    cloudLight: [255, 220, 170],
    cloudShadow: [158, 118, 112],
    mistOpacity: 0.28,
    mistColor: [246, 198, 136],
    farRidge: [108, 86, 84],
    midField: [66, 62, 52],
    nearPalm: [32, 31, 27],
    reflectionOpacity: 0.82,
    reflectionColor: [250, 182, 92],
    lightScrimAlpha: 0.18,
    darkScrimAlpha: 0.32,
  },
  // p = 0.76 — STAGE 5: Sunset & Twilight
  {
    p: 0.76,
    zenith: [26, 40, 86],
    upper: [76, 56, 108],
    mid: [174, 86, 104],
    horizon: [238, 118, 88],
    sunX: 91,
    sunY: 82,
    sunOpacity: 0.44,
    sunScale: 1.08,
    sunColor: [255, 158, 104],
    sunGlowColor: [238, 94, 78],
    raysOpacity: 0.34,
    moonX: 50,
    moonY: 16,
    moonOpacity: 0.2,
    starsOpacity: 0.22,
    cloudOpacity: 0.64,
    cloudLight: [244, 152, 126],
    cloudShadow: [78, 56, 94],
    mistOpacity: 0.36,
    mistColor: [188, 120, 128],
    farRidge: [58, 46, 74],
    midField: [34, 33, 50],
    nearPalm: [18, 19, 28],
    reflectionOpacity: 0.66,
    reflectionColor: [236, 126, 98],
    lightScrimAlpha: 0.34,
    darkScrimAlpha: 0.16,
  },
  // p = 0.90 — STAGE 6: Starry Night
  {
    p: 0.9,
    zenith: [7, 15, 34],
    upper: [13, 25, 56],
    mid: [20, 38, 78],
    horizon: [30, 52, 92],
    sunX: 94,
    sunY: 112,
    sunOpacity: 0,
    sunScale: 0.85,
    sunColor: [255, 160, 100],
    sunGlowColor: [220, 90, 70],
    raysOpacity: 0,
    moonX: 91,
    moonY: 13,
    moonOpacity: 0.96,
    starsOpacity: 0.96,
    cloudOpacity: 0.28,
    cloudLight: [82, 106, 148],
    cloudShadow: [22, 34, 64],
    mistOpacity: 0.24,
    mistColor: [64, 88, 132],
    farRidge: [22, 34, 58],
    midField: [14, 24, 42],
    nearPalm: [7, 13, 24],
    reflectionOpacity: 0.38,
    reflectionColor: [164, 196, 236],
    lightScrimAlpha: 0.46,
    darkScrimAlpha: 0.1,
  },
  // p = 1.00 (Wraparound back to p = 0.00)
  {
    p: 1.0,
    zenith: [11, 20, 44],
    upper: [22, 34, 68],
    mid: [42, 46, 86],
    horizon: [86, 62, 92],
    sunX: 8,
    sunY: 106,
    sunOpacity: 0,
    sunScale: 0.9,
    sunColor: [255, 178, 122],
    sunGlowColor: [242, 134, 96],
    raysOpacity: 0,
    moonX: 93,
    moonY: 22,
    moonOpacity: 0.32,
    starsOpacity: 0.45,
    cloudOpacity: 0.34,
    cloudLight: [108, 98, 138],
    cloudShadow: [38, 42, 74],
    mistOpacity: 0.34,
    mistColor: [116, 108, 152],
    farRidge: [38, 40, 68],
    midField: [24, 28, 46],
    nearPalm: [13, 17, 29],
    reflectionOpacity: 0.28,
    reflectionColor: [122, 92, 132],
    lightScrimAlpha: 0.42,
    darkScrimAlpha: 0.14,
  },
];

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function normalizeProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  const wrapped = progress % 1;
  return wrapped < 0 ? wrapped + 1 : wrapped;
}

export function sanitizeLivingSkyConfig(
  raw: Partial<LivingSkyConfig> | null | undefined,
  fallback: LivingSkyConfig
): LivingSkyConfig {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : fallback.enabled,
    cycleDurationSec:
      typeof raw.cycleDurationSec === 'number'
        ? Math.round(clamp(raw.cycleDurationSec, 20, 600))
        : fallback.cycleDurationSec,
    intensity:
      typeof raw.intensity === 'number'
        ? Number(clamp(raw.intensity, 0.2, 1).toFixed(2))
        : fallback.intensity,
    cloudSpeed:
      typeof raw.cloudSpeed === 'number'
        ? Number(clamp(raw.cloudSpeed, 0.2, 2.5).toFixed(2))
        : fallback.cloudSpeed,
    starVisibility:
      typeof raw.starVisibility === 'number'
        ? Number(clamp(raw.starVisibility, 0, 1).toFixed(2))
        : fallback.starVisibility,
    landscapeVisibility:
      typeof raw.landscapeVisibility === 'number'
        ? Number(clamp(raw.landscapeVisibility, 0, 1).toFixed(2))
        : fallback.landscapeVisibility,
    mode: raw.mode === 'realtime' || raw.mode === 'timelapse' ? raw.mode : fallback.mode,
  };
}

export function loadLivingSkyConfig(fallback: LivingSkyConfig): LivingSkyConfig {
  try {
    const raw = window.localStorage.getItem(LIVING_SKY_STORAGE_KEY);
    if (!raw) return { ...fallback };
    return sanitizeLivingSkyConfig(JSON.parse(raw) as Partial<LivingSkyConfig>, fallback);
  } catch {
    return { ...fallback };
  }
}

export function saveLivingSkyConfig(config: LivingSkyConfig): void {
  try {
    window.localStorage.setItem(LIVING_SKY_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

/**
 * Maps local wall-clock time (00:00..24:00) into the 0..1 Living Sky timeline
 * so 05:00 = Early Dawn, 06:30 = Golden Sunrise, 12:00 = Bright Day,
 * 17:30 = Golden Hour, 18:45 = Sunset/Twilight, 22:00..04:00 = Starry Night.
 */
export function getLocalTimeProgress(date: Date = new Date()): number {
  const hours =
    date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  // Offset by -4 hours so 04:00 maps to p=0 (pre-dawn), 06:00 -> 0.083 (dawn),
  // 09:00 -> 0.21 (sunrise), 13:50 -> 0.41 (day), 18:50 -> 0.62 (golden),
  // 22:15 -> 0.76 (sunset), 01:30 -> 0.90 (night).
  // Use piecewise mapping for natural daylight alignment around real local hours:
  const anchors: Array<[number, number]> = [
    [0, 0.9], // Midnight -> Starry night
    [4.2, 0.0], // Pre-dawn
    [5.8, 0.08], // Dawn
    [7.2, 0.21], // Sunrise
    [12.0, 0.41], // Midday
    [17.0, 0.62], // Golden Hour
    [18.6, 0.76], // Sunset & Twilight
    [20.5, 0.9], // Night begins
    [24.0, 0.9], // Wrap at midnight
  ];
  for (let i = 0; i < anchors.length - 1; i += 1) {
    const [h0, p0] = anchors[i];
    const [h1, p1] = anchors[i + 1];
    if (hours >= h0 && hours <= h1) {
      const t = h1 === h0 ? 0 : (hours - h0) / (h1 - h0);
      if (p0 > p1) {
        // Wrap around 1.0 between 0.90 and 0.00
        return normalizeProgress(p0 + t * (1 - p0 + p1));
      }
      return normalizeProgress(p0 + t * (p1 - p0));
    }
  }
  return 0.41;
}

export function getStageAtProgress(progress: number): LivingSkyStage {
  const p = normalizeProgress(progress);
  if (p < 0.14) return 'dawn';
  if (p < 0.28) return 'sunrise';
  if (p < 0.54) return 'day';
  if (p < 0.7) return 'golden';
  if (p < 0.84) return 'sunset';
  return 'night';
}

export function parseStageQueryOverride(search: string): {
  lockedProgress: number | null;
  openControls: boolean;
} {
  if (!search) return { lockedProgress: null, openControls: false };
  const params = new URLSearchParams(search);
  const openControls = params.get('skyControls') === '1';

  const stageParam = params.get('skyStage');
  if (stageParam && stageParam in STAGE_PROGRESS_PRESETS) {
    return {
      lockedProgress: STAGE_PROGRESS_PRESETS[stageParam as LivingSkyStage],
      openControls,
    };
  }

  const progressParam = params.get('skyProgress');
  if (progressParam !== null && progressParam.trim() !== '') {
    const parsed = Number(progressParam);
    if (Number.isFinite(parsed)) {
      return { lockedProgress: normalizeProgress(parsed), openControls };
    }
  }

  return { lockedProgress: null, openControls };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function blendRgb(
  color: [number, number, number],
  target: [number, number, number],
  amount: number
): [number, number, number] {
  return lerpRgb(color, target, clamp(amount, 0, 1));
}

function rgbStr(rgb: [number, number, number], alpha = 1): string {
  if (alpha >= 0.999) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Number(alpha.toFixed(3))})`;
}

export function computeLivingSkyFrame(
  rawProgress: number,
  config: LivingSkyConfig,
  theme: ThemeMode
): LivingSkyFrame {
  const progress = normalizeProgress(rawProgress);
  const stage = getStageAtProgress(progress);

  let k0 = SKY_KEYFRAMES[0];
  let k1 = SKY_KEYFRAMES[SKY_KEYFRAMES.length - 1];
  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i += 1) {
    if (progress >= SKY_KEYFRAMES[i].p && progress <= SKY_KEYFRAMES[i + 1].p) {
      k0 = SKY_KEYFRAMES[i];
      k1 = SKY_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = k1.p - k0.p;
  const rawT = span > 0 ? (progress - k0.p) / span : 0;
  const t = smoothstep(clamp(rawT, 0, 1));

  const intensity = clamp(config.intensity, 0.2, 1);
  const isDark = theme === 'dark';

  // Neutral canvas tint when intensity is reduced below 1.0 (#F4F7F5 Soft White / #101C27 Deep Night)
  const themeNeutral: [number, number, number] = isDark ? [16, 28, 39] : [244, 247, 245];
  const colorKeep = 0.25 + 0.75 * intensity;

  // In Dark mode, slightly deepen midday luminance so atmospheric layers harmonize cleanly with #101C27 / #192B39
  const darkTint: [number, number, number] = [16, 28, 39];
  const harmonize = (rgb: [number, number, number]): [number, number, number] => {
    const softened = blendRgb(themeNeutral, rgb, colorKeep);
    return isDark ? blendRgb(softened, darkTint, 0.24) : softened;
  };

  const zenith = harmonize(lerpRgb(k0.zenith, k1.zenith, t));
  const upper = harmonize(lerpRgb(k0.upper, k1.upper, t));
  const mid = harmonize(lerpRgb(k0.mid, k1.mid, t));
  const horizon = harmonize(lerpRgb(k0.horizon, k1.horizon, t));

  const sunColor = lerpRgb(k0.sunColor, k1.sunColor, t);
  const sunGlowColor = lerpRgb(k0.sunGlowColor, k1.sunGlowColor, t);
  const cloudLight = harmonize(lerpRgb(k0.cloudLight, k1.cloudLight, t));
  const cloudShadow = harmonize(lerpRgb(k0.cloudShadow, k1.cloudShadow, t));
  const mistColor = harmonize(lerpRgb(k0.mistColor, k1.mistColor, t));
  const farRidge = harmonize(lerpRgb(k0.farRidge, k1.farRidge, t));
  const midField = harmonize(lerpRgb(k0.midField, k1.midField, t));
  const nearPalm = harmonize(lerpRgb(k0.nearPalm, k1.nearPalm, t));
  const reflectionColor = lerpRgb(k0.reflectionColor, k1.reflectionColor, t);

  const starVis = clamp(config.starVisibility, 0, 1);
  const landscapeVis = clamp(config.landscapeVisibility, 0, 1);

  const baseScrimAlpha = isDark
    ? lerp(k0.darkScrimAlpha, k1.darkScrimAlpha, t)
    : lerp(k0.lightScrimAlpha, k1.lightScrimAlpha, t);
  const scaledScrimTop = clamp(baseScrimAlpha * (0.55 + 0.45 * intensity), 0.06, 0.58);
  const scrimRgb = isDark ? '16, 28, 39' : '244, 247, 245';

  return {
    progress,
    stage,
    zenithColor: rgbStr(zenith),
    upperColor: rgbStr(upper),
    midColor: rgbStr(mid),
    horizonColor: rgbStr(horizon),
    sunX: Number(lerp(k0.sunX, k1.sunX, t).toFixed(2)),
    sunY: Number(lerp(k0.sunY, k1.sunY, t).toFixed(2)),
    sunOpacity: Number((lerp(k0.sunOpacity, k1.sunOpacity, t) * intensity).toFixed(3)),
    sunScale: Number(lerp(k0.sunScale, k1.sunScale, t).toFixed(3)),
    sunColor: rgbStr(sunColor),
    sunGlowColor: rgbStr(sunGlowColor, 0.65),
    raysOpacity: Number((lerp(k0.raysOpacity, k1.raysOpacity, t) * intensity).toFixed(3)),
    moonX: Number(lerp(k0.moonX, k1.moonX, t).toFixed(2)),
    moonY: Number(lerp(k0.moonY, k1.moonY, t).toFixed(2)),
    moonOpacity: Number((lerp(k0.moonOpacity, k1.moonOpacity, t) * intensity).toFixed(3)),
    starsOpacity: Number(
      (lerp(k0.starsOpacity, k1.starsOpacity, t) * starVis * (0.4 + 0.6 * intensity)).toFixed(3)
    ),
    cloudOpacity: Number((lerp(k0.cloudOpacity, k1.cloudOpacity, t) * (0.35 + 0.65 * intensity)).toFixed(3)),
    cloudLightColor: rgbStr(cloudLight, 0.94),
    cloudShadowColor: rgbStr(cloudShadow, 0.58),
    mistOpacity: Number((lerp(k0.mistOpacity, k1.mistOpacity, t) * landscapeVis * intensity).toFixed(3)),
    mistColor: rgbStr(mistColor, 0.72),
    farRidgeColor: rgbStr(farRidge, Number((0.76 * landscapeVis).toFixed(3))),
    midFieldColor: rgbStr(midField, Number((0.88 * landscapeVis).toFixed(3))),
    nearPalmColor: rgbStr(nearPalm, Number((0.94 * landscapeVis).toFixed(3))),
    reflectionOpacity: Number(
      (lerp(k0.reflectionOpacity, k1.reflectionOpacity, t) * landscapeVis * intensity).toFixed(3)
    ),
    reflectionColor: rgbStr(reflectionColor, 0.78),
    scrimTop: `rgba(${scrimRgb}, ${scaledScrimTop.toFixed(3)})`,
    scrimMid: `rgba(${scrimRgb}, ${(scaledScrimTop * 0.78).toFixed(3)})`,
    scrimBottom: `rgba(${scrimRgb}, ${(scaledScrimTop * 0.35).toFixed(3)})`,
  };
}
