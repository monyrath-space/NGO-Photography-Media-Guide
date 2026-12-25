import type { LivingSkyConfig } from '../utils/livingSky';

/**
 * Developer configuration for LIVING SKY — From Sunrise to Starlight.
 * Adjust these defaults directly in code, or override them live in the
 * discreet Owner Account -> "Living Sky" menu (or Alt+Shift+L).
 */
export const DEFAULT_LIVING_SKY_CONFIG: LivingSkyConfig = {
  /** Master switch to enable or disable the animated Living Sky backdrop. */
  enabled: true,
  /** Full dawn-to-starlight time-lapse cycle duration in seconds (default: 120s). */
  cycleDurationSec: 120,
  /** Visual vibrancy & atmospheric presence (0.2 = ultra-subtle, 1.0 = full cinematic depth). */
  intensity: 0.9,
  /** Cloud drift speed multiplier (0.2 = slow drift, 2.0 = brisk wind). */
  cloudSpeed: 1,
  /** Nighttime star & twinkle visibility multiplier (0 = hidden, 1 = full starfield). */
  starVisibility: 1,
  /** Cambodian countryside horizon silhouette & water-sheen visibility (0 = sky only, 1 = full). */
  landscapeVisibility: 1,
  /** 'timelapse' for continuous animated day-night cycle, or 'realtime' synced to local clock. */
  mode: 'timelapse',
};
