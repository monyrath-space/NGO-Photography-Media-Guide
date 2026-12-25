import React, { useEffect } from 'react';
import { Clock, RotateCcw, Sparkles, SunMedium, X } from 'lucide-react';
import { Language } from '../types/hub';
import { DEFAULT_LIVING_SKY_CONFIG } from '../config/livingSkyConfig';
import {
  LivingSkyConfig,
  LivingSkyStage,
  STAGE_PROGRESS_PRESETS,
} from '../utils/livingSky';

interface LivingSkySettingsModalProps {
  language: Language;
  config: LivingSkyConfig;
  onChange: (next: LivingSkyConfig) => void;
  onClose: () => void;
}

const STAGE_BUTTONS: Array<{
  id: LivingSkyStage;
  en: string;
  km: string;
}> = [
  { id: 'dawn', en: 'Dawn', km: 'ព្រលឹម' },
  { id: 'sunrise', en: 'Sunrise', km: 'ថ្ងៃរះ' },
  { id: 'day', en: 'Day', km: 'ថ្ងៃត្រង់' },
  { id: 'golden', en: 'Golden', km: 'រសៀល' },
  { id: 'sunset', en: 'Sunset', km: 'ថ្ងៃលិច' },
  { id: 'night', en: 'Night', km: 'រាត្រី' },
];

export const LivingSkySettingsModal: React.FC<LivingSkySettingsModalProps> = ({
  language,
  config,
  onChange,
  onClose,
}) => {
  const isKm = language === 'km';

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const previewStage = (stage: LivingSkyStage) => {
    const api = (window as unknown as Record<string, { setProgress?: (p: number) => void }>)
      .__livingSky;
    api?.setProgress?.(STAGE_PROGRESS_PRESETS[stage]);
  };

  return (
    <div
      className="no-print animate-modal-backdrop fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="living-sky-settings-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-panel glass-modal w-full max-w-lg rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#D4E1E4] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#E6F4F6] text-[#167D91] flex items-center justify-center shrink-0">
              <SunMedium className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="living-sky-settings-title"
                className="font-display text-base font-semibold text-[#102B3F] truncate"
              >
                {isKm ? 'ផ្ទៃមេឃរស់រវើក (Living Sky)' : 'Living Sky Atmosphere'}
              </h2>
              <p className="text-[11px] text-[#536773] truncate">
                {isKm
                  ? 'ការកំណត់ផ្ទៃខាងក្រោយពីថ្ងៃរះដល់រាត្រីមានផ្កាយ'
                  : 'Sunrise-to-starlight backdrop controls'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isKm ? 'បិទ' : 'Close'}
            className="p-2 rounded-lg text-[#536773] hover:text-[#102B3F] hover:bg-[#EAF1F2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Enable / Disable switch */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#D4E1E4] bg-[#F4F7F5]/65 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-[#102B3F]">
                {isKm ? 'បើកផ្ទៃមេឃរស់រវើក' : 'Enable Living Sky'}
              </p>
              <p className="text-[11px] text-[#536773]">
                {isKm
                  ? 'បង្ហាញការផ្លាស់ប្ដូរពេលវេលានៃផ្ទៃមេឃដោយស្វ័យប្រវត្តិ'
                  : 'Animated time-lapse sky & horizon silhouette'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.enabled}
              aria-label={isKm ? 'បើក ឬបិទផ្ទៃមេឃរស់រវើក' : 'Toggle Living Sky'}
              onClick={() => onChange({ ...config, enabled: !config.enabled })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                config.enabled ? 'bg-[#167D91]' : 'bg-[#B8CBD0]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  config.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Mode selector */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#102B3F]">
              {isKm ? 'របៀបពេលវេលា' : 'Sky Timing Mode'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...config, mode: 'timelapse' })}
                aria-pressed={config.mode === 'timelapse'}
                className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  config.mode === 'timelapse'
                    ? 'bg-[#E6F4F6] border-[#167D91] text-[#167D91]'
                    : 'glass-btn text-[#536773]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{isKm ? 'Time-Lapse បន្ត' : 'Continuous Time-Lapse'}</span>
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...config, mode: 'realtime' })}
                aria-pressed={config.mode === 'realtime'}
                className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  config.mode === 'realtime'
                    ? 'bg-[#E6F4F6] border-[#167D91] text-[#167D91]'
                    : 'glass-btn text-[#536773]'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{isKm ? 'ម៉ោងពិតក្នុងតំបន់' : 'Real Local Time'}</span>
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            {config.mode === 'timelapse' && (
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#18303D]">
                    {isKm ? 'រយៈពេលជុំពេញ (វិនាទី)' : 'Cycle Duration'}
                  </span>
                  <span className="font-mono text-[#167D91] tabular-nums">
                    {config.cycleDurationSec}s
                  </span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={300}
                  step={10}
                  value={config.cycleDurationSec}
                  onChange={(e) =>
                    onChange({ ...config, cycleDurationSec: Number(e.target.value) })
                  }
                  className="w-full accent-[#167D91] cursor-pointer"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#18303D]">
                  {isKm ? 'កម្រិតពណ៌បរិយាកាស' : 'Atmospheric Intensity'}
                </span>
                <span className="font-mono text-[#167D91] tabular-nums">
                  {Math.round(config.intensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={config.intensity}
                onChange={(e) =>
                  onChange({ ...config, intensity: Number(e.target.value) })
                }
                className="w-full accent-[#167D91] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#18303D]">
                  {isKm ? 'ល្បឿនពពក' : 'Cloud Drift Speed'}
                </span>
                <span className="font-mono text-[#167D91] tabular-nums">
                  {config.cloudSpeed.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2.4}
                step={0.1}
                value={config.cloudSpeed}
                onChange={(e) =>
                  onChange({ ...config, cloudSpeed: Number(e.target.value) })
                }
                className="w-full accent-[#167D91] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#18303D]">
                  {isKm ? 'ភាពភ្លឺនៃផ្កាយ' : 'Star Visibility'}
                </span>
                <span className="font-mono text-[#167D91] tabular-nums">
                  {Math.round(config.starVisibility * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.starVisibility}
                onChange={(e) =>
                  onChange({ ...config, starVisibility: Number(e.target.value) })
                }
                className="w-full accent-[#167D91] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#18303D]">
                  {isKm ? 'ទេសភាពជនបទកម្ពុជា' : 'Landscape Silhouette'}
                </span>
                <span className="font-mono text-[#167D91] tabular-nums">
                  {Math.round(config.landscapeVisibility * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.landscapeVisibility}
                onChange={(e) =>
                  onChange({ ...config, landscapeVisibility: Number(e.target.value) })
                }
                className="w-full accent-[#167D91] cursor-pointer"
              />
            </label>
          </div>

          {/* Instant stage preview jump buttons */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-semibold text-[#102B3F]">
              {isKm ? 'មើលដំណាក់កាលភ្លាមៗ' : 'Jump Preview Stage'}
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {STAGE_BUTTONS.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => previewStage(stage.id)}
                  className="glass-btn px-2 py-1.5 rounded-lg text-[11px] font-medium text-[#18303D] whitespace-nowrap cursor-pointer"
                >
                  {isKm ? stage.km : stage.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[#D4E1E4] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_LIVING_SKY_CONFIG })}
            className="glass-btn px-3 py-2 rounded-lg text-xs font-medium text-[#536773] hover:text-[#102B3F] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isKm ? 'កំណត់ដូចដើម' : 'Reset defaults'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="glass-btn-primary px-4 py-2 rounded-lg bg-[#167D91] text-white text-xs font-medium hover:bg-[#106374] cursor-pointer"
          >
            {isKm ? 'រួចរាល់' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
