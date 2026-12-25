import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThemeMode } from '../utils/theme';
import {
  LivingSkyConfig,
  LivingSkyFrame,
  STAGE_PROGRESS_PRESETS,
  computeLivingSkyFrame,
  getLocalTimeProgress,
  normalizeProgress,
  parseStageQueryOverride,
} from '../utils/livingSky';

interface LivingSkyBackgroundProps {
  config: LivingSkyConfig;
  theme: ThemeMode;
}

interface StarPoint {
  id: number;
  x: number;
  y: number;
  r: number;
  duration: number;
  delay: number;
  minOpacity: number;
  sparkle: boolean;
  desktopOnly: boolean;
}

function createStarfield(): StarPoint[] {
  const stars: StarPoint[] = [];
  for (let i = 0; i < 42; i += 1) {
    // Independent 2D R2 low-discrepancy sequence (plastic constant) for organic scatter
    const gx = ((i * 0.7548776662466927 + 0.17) % 1) * 94 + 3;
    const gy = Math.pow((i * 0.5698402909980532 + 0.31) % 1, 1.25) * 56 + 3;
    const sparkle = i % 11 === 2;
    stars.push({
      id: i,
      x: Number(gx.toFixed(2)),
      y: Number(gy.toFixed(2)),
      r: sparkle ? 1.85 : i % 3 === 0 ? 1.35 : 0.9,
      duration: Number((3.8 + (i % 7) * 0.65).toFixed(2)),
      delay: Number((-(i * 0.87) % 6).toFixed(2)),
      minOpacity: Number((0.22 + (i % 4) * 0.1).toFixed(2)),
      sparkle,
      desktopOnly: i % 2 === 1 && i > 16,
    });
  }
  return stars;
}

function applyFrameCssVars(el: HTMLDivElement, frame: LivingSkyFrame): void {
  const s = el.style;
  s.setProperty('--sky-zenith', frame.zenithColor);
  s.setProperty('--sky-upper', frame.upperColor);
  s.setProperty('--sky-mid', frame.midColor);
  s.setProperty('--sky-horizon', frame.horizonColor);
  s.setProperty('--sky-sun-x', String(frame.sunX));
  s.setProperty('--sky-sun-y', String(frame.sunY));
  s.setProperty('--sky-sun-opacity', String(frame.sunOpacity));
  s.setProperty('--sky-sun-scale', String(frame.sunScale));
  s.setProperty('--sky-sun-color', frame.sunColor);
  s.setProperty('--sky-sun-glow', frame.sunGlowColor);
  s.setProperty('--sky-rays-opacity', String(frame.raysOpacity));
  s.setProperty('--sky-moon-x', String(frame.moonX));
  s.setProperty('--sky-moon-y', String(frame.moonY));
  s.setProperty('--sky-moon-opacity', String(frame.moonOpacity));
  s.setProperty('--sky-stars-opacity', String(frame.starsOpacity));
  s.setProperty('--sky-cloud-opacity', String(frame.cloudOpacity));
  s.setProperty('--sky-cloud-light', frame.cloudLightColor);
  s.setProperty('--sky-cloud-shadow', frame.cloudShadowColor);
  s.setProperty('--sky-mist-opacity', String(frame.mistOpacity));
  s.setProperty('--sky-mist-color', frame.mistColor);
  s.setProperty('--sky-far-ridge', frame.farRidgeColor);
  s.setProperty('--sky-mid-field', frame.midFieldColor);
  s.setProperty('--sky-near-palm', frame.nearPalmColor);
  s.setProperty('--sky-reflection-opacity', String(frame.reflectionOpacity));
  s.setProperty('--sky-reflection-color', frame.reflectionColor);
  s.setProperty('--sky-scrim-top', frame.scrimTop);
  s.setProperty('--sky-scrim-mid', frame.scrimMid);
  s.setProperty('--sky-scrim-bottom', frame.scrimBottom);

  el.dataset.skyStage = frame.stage;
  el.dataset.skyProgress = frame.progress.toFixed(3);
}

/**
 * LIVING SKY — From Sunrise to Starlight.
 * Pure CSS gradient + multi-layer SVG atmosphere at z-0 (`pointer-events-none`),
 * updating smoothly via CSS variables with zero React re-renders per frame.
 */
export const LivingSkyBackground: React.FC<LivingSkyBackgroundProps> = ({
  config,
  theme,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef(config);
  const themeRef = useRef(theme);
  const progressRef = useRef<number>(STAGE_PROGRESS_PRESETS.sunrise);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  configRef.current = config;
  themeRef.current = theme;

  const stars = useMemo(() => createStarfield(), []);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.visibilityState === 'hidden');
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const queryOverride = parseStageQueryOverride(window.location.search);

    const resolveCurrentProgress = (nowMs: number, startMs: number): number => {
      if (queryOverride.lockedProgress !== null) {
        return queryOverride.lockedProgress;
      }
      if (!configRef.current.enabled || prefersReducedMotion) {
        // Serene soft golden-morning backdrop when reduced motion or disabled
        return configRef.current.mode === 'realtime'
          ? getLocalTimeProgress(new Date())
          : STAGE_PROGRESS_PRESETS.sunrise;
      }
      if (configRef.current.mode === 'realtime') {
        return getLocalTimeProgress(new Date());
      }
      const durationMs = Math.max(20, configRef.current.cycleDurationSec) * 1000;
      const startOffset = STAGE_PROGRESS_PRESETS.sunrise * durationMs;
      return normalizeProgress(((nowMs - startMs) + startOffset) / durationMs);
    };

    const startTimeMs = performance.now();
    let rafId = 0;
    let lastStepMs = startTimeMs;

    const renderFrame = (nowMs: number) => {
      const target = containerRef.current;
      if (!target) return;
      const activeConfig = configRef.current;

      if (
        queryOverride.lockedProgress === null &&
        activeConfig.enabled &&
        !prefersReducedMotion &&
        !isTabHidden
      ) {
        if (activeConfig.mode === 'realtime') {
          progressRef.current = getLocalTimeProgress(new Date());
        } else {
          const dt = Math.min(250, Math.max(0, nowMs - lastStepMs));
          const durationMs = Math.max(20, activeConfig.cycleDurationSec) * 1000;
          progressRef.current = normalizeProgress(progressRef.current + dt / durationMs);
        }
      } else {
        progressRef.current = resolveCurrentProgress(nowMs, startTimeMs);
      }

      lastStepMs = nowMs;
      const frame = computeLivingSkyFrame(progressRef.current, activeConfig, themeRef.current);
      applyFrameCssVars(target, frame);

      if (
        queryOverride.lockedProgress === null &&
        activeConfig.enabled &&
        !prefersReducedMotion &&
        !isTabHidden
      ) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    // Initial synchronous paint
    if (queryOverride.lockedProgress !== null) {
      progressRef.current = queryOverride.lockedProgress;
    } else if (configRef.current.mode === 'realtime') {
      progressRef.current = getLocalTimeProgress(new Date());
    } else if (!prefersReducedMotion && configRef.current.enabled) {
      // Keep continuity on config edits (cycle duration / intensity) instead of resetting sky
      progressRef.current = normalizeProgress(progressRef.current);
    } else {
      progressRef.current = STAGE_PROGRESS_PRESETS.sunrise;
    }

    applyFrameCssVars(
      el,
      computeLivingSkyFrame(progressRef.current, configRef.current, themeRef.current)
    );

    if (
      queryOverride.lockedProgress === null &&
      config.enabled &&
      !prefersReducedMotion &&
      !isTabHidden
    ) {
      lastStepMs = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    }

    // Expose lightweight debug inspector without adding any visible page text
    (window as unknown as Record<string, unknown>).__livingSky = {
      setProgress: (p: number) => {
        progressRef.current = normalizeProgress(p);
        if (containerRef.current) {
          applyFrameCssVars(
            containerRef.current,
            computeLivingSkyFrame(progressRef.current, configRef.current, themeRef.current)
          );
        }
      },
      getStage: () => containerRef.current?.dataset.skyStage ?? 'sunrise',
      getProgress: () => Number(containerRef.current?.dataset.skyProgress ?? 0),
    };

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [config, theme, prefersReducedMotion, isTabHidden]);

  const queryLocked =
    typeof window !== 'undefined' &&
    parseStageQueryOverride(window.location.search).lockedProgress !== null;
  const animationsPaused =
    !config.enabled || prefersReducedMotion || isTabHidden || queryLocked;

  if (!config.enabled) {
    return (
      <div
        ref={containerRef}
        data-testid="living-sky"
        data-sky-enabled="false"
        aria-hidden="true"
        className="no-print fixed inset-0 z-0 pointer-events-none select-none ambient-canvas transition-colors duration-300"
      />
    );
  }

  const speedScale = Math.max(0.2, config.cloudSpeed);
  const farCloudDuration = `${Math.round(165 / speedScale)}s`;
  const midCloudDuration = `${Math.round(108 / speedScale)}s`;
  const nearCloudDuration = `${Math.round(72 / speedScale)}s`;

  return (
    <div
      ref={containerRef}
      data-testid="living-sky"
      data-sky-enabled="true"
      aria-hidden="true"
      className={`no-print fixed inset-0 z-0 pointer-events-none overflow-hidden select-none ${
        animationsPaused ? 'living-sky-paused' : ''
      }`}
      style={{
        background:
          'linear-gradient(180deg, var(--sky-zenith) 0%, var(--sky-upper) 32%, var(--sky-mid) 68%, var(--sky-horizon) 100%)',
      }}
    >
      {/* Layer 1: Starry Night Canopy */}
      <div
        className="absolute inset-x-0 top-0 h-[66%] transition-opacity duration-300"
        style={{ opacity: 'var(--sky-stars-opacity, 0)' }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 42% at 62% 24%, rgba(165, 198, 245, 0.14), transparent 72%)',
          }}
        />
        <svg
          className="w-full h-full"
          viewBox="0 0 1000 500"
          preserveAspectRatio="xMidYMin slice"
        >
          {stars.map((star) => (
            <g
              key={star.id}
              className={`sky-star-twinkle ${star.desktopOnly ? 'hidden sm:inline' : ''}`}
              style={
                {
                  transformOrigin: `${star.x * 10}px ${star.y * 5}px`,
                  '--twinkle-duration': `${star.duration}s`,
                  '--twinkle-delay': `${star.delay}s`,
                  '--star-min-opacity': star.minOpacity,
                } as React.CSSProperties
              }
            >
              <circle
                cx={star.x * 10}
                cy={star.y * 5}
                r={star.r}
                fill="#F7FAFF"
              />
              {star.sparkle && (
                <path
                  d={`M ${star.x * 10 - 6} ${star.y * 5} L ${star.x * 10 + 6} ${star.y * 5} M ${star.x * 10} ${star.y * 5 - 6} L ${star.x * 10} ${star.y * 5 + 6}`}
                  stroke="#E8F1FF"
                  strokeWidth="0.7"
                  strokeOpacity="0.65"
                />
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Layer 2: Luminous Night Moon */}
      <div
        className="absolute w-28 h-28 sm:w-36 sm:h-36 -translate-x-1/2 -translate-y-1/2"
        style={{
          left: 'calc(var(--sky-moon-x, 68) * 1%)',
          top: 'calc(var(--sky-moon-y, 22) * 1%)',
          opacity: 'var(--sky-moon-opacity, 0)',
        }}
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(226, 238, 255, 0.34) 0%, rgba(190, 214, 248, 0.1) 46%, transparent 72%)',
          }}
        />
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <mask id="living-sky-crescent-mask">
              <rect width="100" height="100" fill="black" />
              <circle cx="50" cy="50" r="16" fill="white" />
              <circle cx="57" cy="45" r="13.5" fill="black" />
            </mask>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="16"
            fill="#F6F9FF"
            mask="url(#living-sky-crescent-mask)"
          />
        </svg>
      </div>

      {/* Layer 3: Solar Corona & Volumetric Horizon Light Rays */}
      <div
        className="sky-rays-breathe absolute -translate-x-1/2 -translate-y-1/2 w-[110vmax] h-[110vmax]"
        style={{
          left: 'calc(var(--sky-sun-x, 25) * 1%)',
          top: 'calc(var(--sky-sun-y, 66) * 1%)',
          opacity: 'var(--sky-rays-opacity, 0)',
          background:
            'conic-gradient(from 195deg at 50% 50%, transparent 0deg, rgba(255, 232, 180, 0.22) 12deg, transparent 28deg, rgba(255, 224, 165, 0.16) 44deg, transparent 62deg, rgba(255, 232, 188, 0.18) 88deg, transparent 114deg, rgba(255, 220, 156, 0.14) 142deg, transparent 175deg, transparent 360deg)',
          filter: 'blur(20px)',
        }}
      />

      <div
        className="absolute w-[54vmax] h-[54vmax]"
        style={{
          left: 'calc(var(--sky-sun-x, 25) * 1%)',
          top: 'calc(var(--sky-sun-y, 66) * 1%)',
          opacity: 'var(--sky-sun-opacity, 0)',
          transform: 'translate3d(-50%, -50%, 0) scale(var(--sky-sun-scale, 1))',
        }}
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle, var(--sky-sun-glow) 0%, transparent 66%)',
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-28 sm:h-28 rounded-full"
          style={{
            background:
              'radial-gradient(circle, #FFFFFF 0%, var(--sky-sun-color) 42%, transparent 74%)',
            filter: 'blur(2px)',
          }}
        />
      </div>

      {/* Layer 4: Multi-Plane Parallax Clouds */}
      <div
        className="absolute inset-x-0 top-0 h-[62%]"
        style={{ opacity: 'var(--sky-cloud-opacity, 0.6)' }}
      >
        {/* Far high cirrus plane */}
        <div
          className="sky-cloud-track absolute top-[8%] left-0 w-[200%] h-[28%] opacity-55"
          style={{ '--cloud-duration': farCloudDuration } as React.CSSProperties}
        >
          <CloudBandSvg idSuffix="far" variant="cirrus" />
        </div>

        {/* Mid cumulus plane */}
        <div
          className="sky-cloud-track absolute top-[20%] left-0 w-[200%] h-[34%] opacity-78"
          style={{ '--cloud-duration': midCloudDuration } as React.CSSProperties}
        >
          <CloudBandSvg idSuffix="mid" variant="cumulus" />
        </div>

        {/* Near soft drifting clouds */}
        <div
          className="sky-cloud-track absolute top-[34%] left-0 w-[200%] h-[32%] opacity-65 hidden sm:block"
          style={{ '--cloud-duration': nearCloudDuration } as React.CSSProperties}
        >
          <CloudBandSvg idSuffix="near" variant="soft" />
        </div>
      </div>

      {/* Layer 5: Early Dawn & Sunrise Morning Mist */}
      <div
        className="sky-mist-sway absolute inset-x-[-6%] bottom-[12%] h-[26%]"
        style={{
          opacity: 'var(--sky-mist-opacity, 0)',
          background:
            'radial-gradient(ellipse 64% 55% at 24% 68%, var(--sky-mist-color), transparent 72%), radial-gradient(ellipse 68% 58% at 74% 60%, var(--sky-mist-color), transparent 74%)',
          filter: 'blur(14px)',
        }}
      />

      {/* Layer 6: Understated Cambodian Countryside Horizon Silhouette & Rice-Field Reflection */}
      <div
        className="absolute inset-x-0 bottom-0 h-[28%] sm:h-[30%]"
        style={{ opacity: config.landscapeVisibility }}
      >
        {/* Soft water-reflection sheen across rice-field plain */}
        <div
          className="sky-water-shimmer absolute inset-x-[10%] bottom-[2%] h-[26%] rounded-full"
          style={{
            opacity: 'var(--sky-reflection-opacity, 0.4)',
            background:
              'radial-gradient(ellipse 52% 48% at 50% 62%, var(--sky-reflection-color), transparent 74%)',
            filter: 'blur(10px)',
          }}
        />

        <svg
          viewBox="0 0 1600 420"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full block"
        >
          {/* Distant Kulen / Cardamom mountain ridge */}
          <path
            d="M0 315 Q160 278 320 296 T680 282 Q860 264 1040 288 T1390 274 Q1510 268 1600 286 L1600 420 L0 420 Z"
            fill="var(--sky-far-ridge)"
          />

          {/* Soft low valley treeline & distant horizon */}
          <path
            d="M0 338 Q240 326 480 335 T960 330 T1440 332 L1600 328 L1600 420 L0 420 Z"
            fill="var(--sky-mid-field)"
          />

          {/* Open rice-field dikes & tranquil floodwater sheen strips */}
          <path
            d="M0 370 Q420 364 840 371 T1600 366 L1600 420 L0 420 Z"
            fill="var(--sky-near-palm)"
            fillOpacity="0.46"
          />
          <ellipse
            cx="520"
            cy="376"
            rx="190"
            ry="5.5"
            fill="var(--sky-reflection-color)"
            fillOpacity="var(--sky-reflection-opacity)"
          />
          <ellipse
            cx="1090"
            cy="384"
            rx="215"
            ry="6"
            fill="var(--sky-reflection-color)"
            fillOpacity="var(--sky-reflection-opacity)"
          />

          {/* Subtle Cambodian sugar palms (Borassus) framing outer horizon edges */}
          <SugarPalm x={118} baseY={344} scale={0.92} lean={-5} />
          <SugarPalm x={176} baseY={348} scale={0.72} lean={4} />
          <SugarPalm x={1418} baseY={345} scale={0.88} lean={6} />
          <SugarPalm x={1476} baseY={350} scale={0.68} lean={-4} />
        </svg>
      </div>

      {/* Layer 7: Theme-Harmonized Readability Veil (ensures WCAG AA text contrast across all 6 stages) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, var(--sky-scrim-top) 0%, var(--sky-scrim-mid) 56%, var(--sky-scrim-bottom) 100%)',
        }}
      />
    </div>
  );
};

interface SugarPalmProps {
  x: number;
  baseY: number;
  scale: number;
  lean: number;
}

const SugarPalm: React.FC<SugarPalmProps> = ({ x, baseY, scale, lean }) => {
  const topX = x + lean;
  const topY = baseY - 118 * scale;
  const midX = x + lean * 0.45;
  const midY = baseY - 58 * scale;

  return (
    <g fill="var(--sky-near-palm)" stroke="var(--sky-near-palm)" strokeLinecap="round">
      {/* Slender curved trunk */}
      <path
        d={`M ${x} ${baseY} Q ${midX} ${midY} ${topX} ${topY}`}
        fill="none"
        strokeWidth={3.6 * scale}
      />
      {/* Fan-shaped Borassus palm fronds */}
      <g transform={`translate(${topX}, ${topY}) scale(${scale})`}>
        <path d="M0 0 C-14 -8 -26 -4 -31 4 C-20 1 -10 1 0 2 Z" stroke="none" />
        <path d="M0 0 C-12 -18 -20 -24 -25 -21 C-16 -14 -8 -7 0 0 Z" stroke="none" />
        <path d="M0 0 C-3 -22 3 -29 7 -27 C5 -17 3 -9 0 0 Z" stroke="none" />
        <path d="M0 0 C13 -17 24 -19 29 -13 C18 -11 9 -6 0 0 Z" stroke="none" />
        <path d="M0 0 C15 -5 25 3 28 12 C18 6 9 3 0 2 Z" stroke="none" />
        <path d="M0 2 C-10 4 -17 12 -19 19 C-12 13 -5 7 0 2 Z" stroke="none" />
        <circle cx="0" cy="1" r="2.6" stroke="none" />
      </g>
    </g>
  );
};

interface CloudBandSvgProps {
  idSuffix: string;
  variant: 'cirrus' | 'cumulus' | 'soft';
}

const CloudBandSvg: React.FC<CloudBandSvgProps> = ({ idSuffix, variant }) => {
  const gradId = `cloud-grad-${idSuffix}`;
  const blurId = `cloud-blur-${idSuffix}`;

  const renderClusters = (offsetX: number) => {
    if (variant === 'cirrus') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <ellipse cx="180" cy="52" rx="145" ry="18" fill={`url(#${gradId})`} />
          <ellipse cx="520" cy="36" rx="170" ry="15" fill={`url(#${gradId})`} />
          <ellipse cx="900" cy="64" rx="150" ry="20" fill={`url(#${gradId})`} />
        </g>
      );
    }
    if (variant === 'cumulus') {
      return (
        <g transform={`translate(${offsetX}, 0)`}>
          <g transform="translate(80, 32)">
            <ellipse cx="95" cy="52" rx="92" ry="26" fill={`url(#${gradId})`} />
            <ellipse cx="68" cy="38" rx="48" ry="24" fill={`url(#${gradId})`} />
            <ellipse cx="116" cy="34" rx="54" ry="28" fill={`url(#${gradId})`} />
          </g>
          <g transform="translate(460, 18)">
            <ellipse cx="115" cy="56" rx="112" ry="28" fill={`url(#${gradId})`} />
            <ellipse cx="82" cy="38" rx="58" ry="28" fill={`url(#${gradId})`} />
            <ellipse cx="144" cy="40" rx="56" ry="25" fill={`url(#${gradId})`} />
          </g>
          <g transform="translate(820, 44)">
            <ellipse cx="88" cy="44" rx="84" ry="22" fill={`url(#${gradId})`} />
            <ellipse cx="74" cy="30" rx="44" ry="22" fill={`url(#${gradId})`} />
          </g>
        </g>
      );
    }
    return (
      <g transform={`translate(${offsetX}, 0)`}>
        <g transform="translate(170, 24)">
          <ellipse cx="100" cy="46" rx="98" ry="24" fill={`url(#${gradId})`} />
          <ellipse cx="86" cy="32" rx="50" ry="22" fill={`url(#${gradId})`} />
        </g>
        <g transform="translate(650, 38)">
          <ellipse cx="120" cy="44" rx="118" ry="22" fill={`url(#${gradId})`} />
          <ellipse cx="104" cy="28" rx="54" ry="20" fill={`url(#${gradId})`} />
        </g>
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 2200 160"
      preserveAspectRatio="none"
      className="w-full h-full block"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--sky-cloud-light)" />
          <stop offset="100%" stopColor="var(--sky-cloud-shadow)" />
        </linearGradient>
        <filter id={blurId} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={variant === 'cirrus' ? 9 : 6} />
        </filter>
      </defs>
      <g filter={`url(#${blurId})`}>
        {renderClusters(0)}
        {renderClusters(1100)}
      </g>
    </svg>
  );
};
