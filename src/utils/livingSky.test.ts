import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LIVING_SKY_CONFIG } from '../config/livingSkyConfig';
import {
  STAGE_PROGRESS_PRESETS,
  computeLivingSkyFrame,
  getLocalTimeProgress,
  getStageAtProgress,
  normalizeProgress,
  parseStageQueryOverride,
  sanitizeLivingSkyConfig,
} from './livingSky';

test('getStageAtProgress resolves all 6 atmospheric stages across the cycle', () => {
  assert.equal(getStageAtProgress(0.05), 'dawn');
  assert.equal(getStageAtProgress(0.2), 'sunrise');
  assert.equal(getStageAtProgress(0.4), 'day');
  assert.equal(getStageAtProgress(0.62), 'golden');
  assert.equal(getStageAtProgress(0.76), 'sunset');
  assert.equal(getStageAtProgress(0.92), 'night');
  // Wraparound normalization
  assert.ok(Math.abs(normalizeProgress(1.4) - 0.4) < 1e-9);
  assert.equal(getStageAtProgress(-0.08), 'night');
});

test('cycle wraps seamlessly between progress 0 and 1 with identical visual frame', () => {
  const start = computeLivingSkyFrame(0, DEFAULT_LIVING_SKY_CONFIG, 'light');
  const end = computeLivingSkyFrame(1, DEFAULT_LIVING_SKY_CONFIG, 'light');
  assert.equal(start.zenithColor, end.zenithColor);
  assert.equal(start.horizonColor, end.horizonColor);
  assert.equal(start.starsOpacity, end.starsOpacity);
  assert.equal(start.moonOpacity, end.moonOpacity);
});

test('stage celestial properties match expected dawn/day/night visibility', () => {
  const sunrise = computeLivingSkyFrame(
    STAGE_PROGRESS_PRESETS.sunrise,
    DEFAULT_LIVING_SKY_CONFIG,
    'light'
  );
  const day = computeLivingSkyFrame(
    STAGE_PROGRESS_PRESETS.day,
    DEFAULT_LIVING_SKY_CONFIG,
    'light'
  );
  const night = computeLivingSkyFrame(
    STAGE_PROGRESS_PRESETS.night,
    DEFAULT_LIVING_SKY_CONFIG,
    'dark'
  );

  assert.ok(sunrise.raysOpacity > 0.5, 'Sunrise should emit soft atmospheric rays');
  assert.ok(sunrise.sunOpacity > 0.7, 'Sunrise should show the rising sun');
  assert.equal(day.starsOpacity, 0, 'Daytime hides stars');
  assert.equal(day.moonOpacity, 0, 'Daytime hides the moon');
  assert.ok(night.starsOpacity > 0.8, 'Starry night reveals stars');
  assert.ok(night.moonOpacity > 0.8, 'Starry night reveals the moon');
});

test('readability scrim protects contrast in light mode at night and dark mode at midday', () => {
  const lightNight = computeLivingSkyFrame(
    STAGE_PROGRESS_PRESETS.night,
    DEFAULT_LIVING_SKY_CONFIG,
    'light'
  );
  const darkDay = computeLivingSkyFrame(
    STAGE_PROGRESS_PRESETS.day,
    DEFAULT_LIVING_SKY_CONFIG,
    'dark'
  );

  assert.ok(lightNight.scrimTop.startsWith('rgba(244, 247, 245,'));
  assert.ok(darkDay.scrimTop.startsWith('rgba(16, 28, 39,'));
});

test('getLocalTimeProgress maps morning, noon, sunset, and midnight to right stages', () => {
  const makeDate = (h: number, m = 0) => new Date(2026, 5, 1, h, m, 0);
  assert.equal(getStageAtProgress(getLocalTimeProgress(makeDate(5, 45))), 'dawn');
  assert.equal(getStageAtProgress(getLocalTimeProgress(makeDate(7, 15))), 'sunrise');
  assert.equal(getStageAtProgress(getLocalTimeProgress(makeDate(12, 0))), 'day');
  assert.equal(getStageAtProgress(getLocalTimeProgress(makeDate(17, 0))), 'golden');
  assert.equal(getStageAtProgress(getLocalTimeProgress(makeDate(18, 35))), 'sunset');
  assert.equal(getStageAtProgress(getLocalTimeProgress(makeDate(22, 30))), 'night');
});

test('sanitizeLivingSkyConfig clamps out-of-range values safely', () => {
  const sanitized = sanitizeLivingSkyConfig(
    {
      enabled: false,
      cycleDurationSec: 5,
      intensity: 99,
      cloudSpeed: 0,
      starVisibility: -2,
      landscapeVisibility: 4,
      mode: 'realtime',
    },
    DEFAULT_LIVING_SKY_CONFIG
  );
  assert.equal(sanitized.enabled, false);
  assert.equal(sanitized.cycleDurationSec, 20);
  assert.equal(sanitized.intensity, 1);
  assert.equal(sanitized.cloudSpeed, 0.2);
  assert.equal(sanitized.starVisibility, 0);
  assert.equal(sanitized.landscapeVisibility, 1);
  assert.equal(sanitized.mode, 'realtime');
});

test('parseStageQueryOverride handles stage names, numeric progress, and controls flag', () => {
  assert.deepEqual(parseStageQueryOverride('?skyStage=golden&skyControls=1'), {
    lockedProgress: STAGE_PROGRESS_PRESETS.golden,
    openControls: true,
  });
  assert.deepEqual(parseStageQueryOverride('?skyProgress=0.76'), {
    lockedProgress: 0.76,
    openControls: false,
  });
  assert.deepEqual(parseStageQueryOverride(''), {
    lockedProgress: null,
    openControls: false,
  });
});
