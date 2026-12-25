import React, { useEffect, useState } from 'react';
import { Check, Maximize2, Printer, X } from 'lucide-react';
import { CompositionGuideItem, GoodPoorComparison, Language } from '../types/hub';
import {
  COMPOSITION_GUIDE_ITEMS,
  COMPOSITION_REFERENCE_EXAMPLES,
  GOOD_POOR_COMPARISONS,
} from '../data/guides';
import { UI_COPY } from '../data/translations';
import type { PrintableGuideExample } from './PrintableGuide';

interface CompositionGuideViewProps {
  language: Language;
  onPrintExample?: (example: PrintableGuideExample) => void;
}

function resolveReferenceImageUrl(imageUrl: string): string {
  return imageUrl.startsWith('/')
    ? `${import.meta.env.BASE_URL}${imageUrl.slice(1)}`
    : imageUrl;
}

function GuideReferenceModal({
  item,
  language,
  onClose,
  onPrintExample,
}: {
  item: CompositionGuideItem;
  language: Language;
  onClose: () => void;
  onPrintExample?: (example: PrintableGuideExample) => void;
}) {
  const examples = COMPOSITION_REFERENCE_EXAMPLES[item.id] ?? [];
  const isKm = language === 'km';

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title[language]}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="no-print fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-6xl max-h-[94vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
        <div className="sticky top-0 z-10 bg-white border-b border-[#E4E2DC] px-5 py-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0F5C5C]">
              {isKm ? 'រូបភាពគំរូ AI' : 'AI reference photo'}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#141413] mt-1">
              {item.title[language]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isKm ? 'បិទ' : 'Close'}
            className="p-2 -mr-2 text-[#5A5851] hover:text-[#141413] hover:bg-[#F2F1EC] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`grid gap-4 p-4 sm:p-6 ${examples.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {examples.map((example) => (
            <figure key={example.image} className="min-w-0">
              <div
                data-protected-image="true"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                className="relative bg-[#141413] rounded-lg overflow-hidden min-h-64 flex items-center justify-center select-none"
              >
                <img
                  src={resolveReferenceImageUrl(example.image)}
                  alt={example.title[language]}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[68vh] object-contain"
                />
                <div aria-hidden="true" className="absolute inset-0 z-[1]" />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-[#141413]">
                  {example.title[language]}
                </span>
                {onPrintExample && (
                  <button
                    type="button"
                    onClick={() =>
                      onPrintExample({
                        title: example.title,
                        description: item.description,
                        imageUrl: resolveReferenceImageUrl(example.image),
                      })
                    }
                    className="px-3 py-1.5 text-xs font-medium text-[#0F5C5C] bg-[#EEF5F5] border border-[#CFE0E0] rounded-md hover:bg-[#E1EFEF] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{isKm ? 'បោះពុម្ព' : 'Print'}</span>
                  </button>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}

function FrameDiagram({ kind }: { kind: CompositionGuideItem['frameKind'] }) {
  const accent = '#0F5C5C';
  const ink = '#242320';
  const soft = '#E7E4DC';

  return (
    <svg viewBox="0 0 360 220" className="w-full h-full block bg-[#F2F1EC]" aria-hidden="true">
      <g stroke={ink} strokeOpacity="0.1" strokeWidth="1">
        <line x1="120" y1="0" x2="120" y2="220" />
        <line x1="240" y1="0" x2="240" y2="220" />
        <line x1="0" y1="73" x2="360" y2="73" />
        <line x1="0" y1="146" x2="360" y2="146" />
      </g>

      {kind === 'wide' && (
        <g>
          <path d="M0 148 Q120 132 240 145 T360 140 L360 220 L0 220 Z" fill={soft} />
          <rect x="64" y="106" width="66" height="44" fill="#fff" stroke={ink} strokeWidth="1.8" />
          <polygon points="56,108 97,86 138,108" fill={accent} opacity="0.85" />
          <circle cx="240" cy="126" r="7" fill={ink} opacity="0.8" />
          <rect x="234" y="134" width="12" height="24" rx="2" fill={accent} />
          <line x1="18" y1="18" x2="342" y2="18" stroke={accent} strokeOpacity="0.35" strokeDasharray="4 4" />
        </g>
      )}

      {kind === 'medium' && (
        <g>
          <circle cx="132" cy="76" r="22" fill={ink} opacity="0.82" />
          <path d="M98 180 Q100 106 132 106 Q164 106 166 180 Z" fill={accent} opacity="0.82" />
          <rect x="210" y="92" width="68" height="82" rx="4" fill="#fff" stroke={ink} strokeWidth="2" />
          <line x1="224" y1="120" x2="264" y2="120" stroke={accent} strokeWidth="2.5" />
        </g>
      )}

      {kind === 'closeup' && (
        <g>
          <circle cx="180" cy="110" r="56" fill={accent} opacity="0.16" stroke={accent} strokeWidth="2" />
          <rect x="136" y="76" width="88" height="68" rx="6" fill="#fff" stroke={ink} strokeWidth="2.2" />
          <path d="M150 116 Q178 96 206 116" stroke={accent} strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="180" cy="94" r="6" fill={accent} />
        </g>
      )}

      {kind === 'env_portrait' && (
        <g>
          <rect x="114" y="18" width="132" height="184" rx="6" fill="#fff" stroke={ink} strokeWidth="2" />
          <rect x="128" y="34" width="104" height="152" rx="3" fill={soft} />
          <circle cx="164" cy="84" r="18" fill={accent} opacity="0.88" />
          <path d="M140 164 Q142 108 164 108 Q186 108 188 164 Z" fill={ink} opacity="0.2" stroke={ink} strokeWidth="1.8" />
          <rect x="196" y="64" width="24" height="62" fill="#fff" stroke={accent} strokeWidth="1.5" opacity="0.8" />
        </g>
      )}

      {kind === 'candid' && (
        <g>
          <circle cx="122" cy="96" r="16" fill={ink} opacity="0.82" />
          <circle cx="208" cy="100" r="16" fill={accent} opacity="0.85" />
          <path d="M98 176 Q100 122 122 122 Q144 122 146 176 Z" fill="#fff" stroke={ink} strokeWidth="1.8" />
          <path d="M184 176 Q186 126 208 126 Q230 126 232 176 Z" fill={soft} stroke={ink} strokeWidth="1.8" />
          <path d="M144 96 L186 96" stroke={accent} strokeWidth="2" strokeDasharray="3 4" />
        </g>
      )}

      {kind === 'ots' && (
        <g>
          {/* Blurred foreground shoulder */}
          <circle cx="88" cy="104" r="34" fill={ink} opacity="0.25" />
          <path d="M24 220 Q28 142 96 142 Q144 142 148 220 Z" fill={ink} opacity="0.22" />
          {/* Sharp subject & notebook ahead */}
          <circle cx="242" cy="92" r="20" fill={accent} opacity="0.92" />
          <rect x="196" y="130" width="90" height="58" rx="3" fill="#fff" stroke={ink} strokeWidth="2.2" />
          <line x1="214" y1="152" x2="270" y2="152" stroke={accent} strokeWidth="2.5" />
        </g>
      )}

      {kind === 'eye_level' && (
        <g>
          <line x1="24" y1="108" x2="336" y2="108" stroke={accent} strokeWidth="2" strokeDasharray="6 4" />
          <circle cx="110" cy="108" r="14" fill={ink} opacity="0.84" />
          <path d="M88 188 Q90 128 110 128 Q130 128 132 188 Z" fill={soft} stroke={ink} strokeWidth="1.8" />
          <rect x="218" y="96" width="44" height="24" rx="4" fill={accent} />
          <circle cx="240" cy="108" r="7" fill="#fff" />
        </g>
      )}

      {kind === 'group' && (
        <g>
          {[82, 130, 180, 230, 278].map((x, idx) => (
            <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 104 : 92})`}>
              <circle cx="0" cy="0" r="14" fill={idx === 2 ? accent : ink} opacity="0.84" />
              <path d="M-16 18 L16 18 L18 76 L-18 76 Z" fill={idx % 2 === 0 ? '#fff' : soft} stroke={ink} strokeWidth="1.8" />
            </g>
          ))}
        </g>
      )}

      {kind === 'action' && (
        <g>
          <line x1="68" y1="168" x2="292" y2="168" stroke={ink} strokeWidth="1.5" opacity="0.3" />
          <circle cx="160" cy="88" r="16" fill={ink} opacity="0.85" />
          <path d="M138 114 L182 114 L196 168 L128 168 Z" fill={accent} opacity="0.82" />
          <path d="M180 122 Q232 96 244 156" stroke={accent} strokeWidth="4" fill="none" strokeDasharray="6 4" />
          <circle cx="244" cy="156" r="10" fill={accent} opacity="0.3" />
        </g>
      )}

      {kind === 'before_after' && (
        <g>
          <rect x="26" y="42" width="140" height="136" rx="4" fill={soft} stroke={ink} strokeWidth="1.8" />
          <rect x="194" y="42" width="140" height="136" rx="4" fill="#fff" stroke={accent} strokeWidth="2.2" />
          <circle cx="96" cy="110" r="24" fill={ink} opacity="0.18" />
          <circle cx="264" cy="110" r="26" fill={accent} opacity="0.72" />
          <text x="96" y="164" textAnchor="middle" fontSize="11" fill={ink} fontFamily="IBM Plex Mono, monospace">
            BEFORE
          </text>
          <text x="264" y="164" textAnchor="middle" fontSize="11" fill={accent} fontFamily="IBM Plex Mono, monospace">
            AFTER
          </text>
        </g>
      )}

      {kind === 'impact' && (
        <g>
          <rect x="52" y="48" width="110" height="126" rx="6" fill={accent} opacity="0.18" stroke={accent} strokeWidth="2" />
          <path d="M107 78 L107 148 M84 108 L132 108" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <circle cx="236" cy="86" r="20" fill={ink} opacity="0.86" />
          <path d="M204 176 Q208 112 236 112 Q264 112 268 176 Z" fill="#fff" stroke={ink} strokeWidth="2" />
          <path d="M164 112 L202 112" stroke={accent} strokeWidth="2" strokeDasharray="4 3" />
        </g>
      )}

      {kind === 'orientations' && (
        <g>
          <rect x="34" y="54" width="166" height="110" rx="4" fill="#fff" stroke={ink} strokeWidth="2" />
          <rect x="52" y="72" width="130" height="74" rx="2" fill={accent} opacity="0.16" />
          <text x="117" y="182" textAnchor="middle" fontSize="10" fill={ink} fontFamily="IBM Plex Mono, monospace">
            3:2 HORIZONTAL
          </text>
          <rect x="228" y="34" width="96" height="128" rx="4" fill="#fff" stroke={accent} strokeWidth="2.2" />
          <rect x="242" y="48" width="68" height="100" rx="2" fill={accent} opacity="0.24" />
          <text x="276" y="182" textAnchor="middle" fontSize="10" fill={accent} fontFamily="IBM Plex Mono, monospace">
            3:4 VERTICAL
          </text>
        </g>
      )}
    </svg>
  );
}

function ComparisonDiagram({
  kind,
  mode,
}: {
  kind: GoodPoorComparison['kind'];
  mode: 'good' | 'poor';
}) {
  const accent = mode === 'good' ? '#0F5C5C' : '#9A4A2E';
  const bg = mode === 'good' ? '#EEF5F4' : '#F8EFEA';

  return (
    <svg viewBox="0 0 280 180" className="w-full h-full block" style={{ backgroundColor: bg }} aria-hidden="true">
      {kind === 'framing' && (
        mode === 'good' ? (
          <g>
            <circle cx="140" cy="68" r="20" fill="#242320" opacity="0.86" />
            <path d="M108 158 Q112 96 140 96 Q168 96 172 158 Z" fill={accent} opacity="0.85" />
            <rect x="20" y="16" width="240" height="148" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="5 4" />
          </g>
        ) : (
          <g>
            {/* Head awkwardly cropped at top */}
            <circle cx="140" cy="14" r="28" fill="#242320" opacity="0.82" />
            <path d="M98 180 Q102 48 140 48 Q178 48 182 180 Z" fill={accent} opacity="0.72" />
          </g>
        )
      )}

      {kind === 'lighting' && (
        mode === 'good' ? (
          <g>
            <circle cx="48" cy="48" r="18" fill="#E6B668" opacity="0.75" />
            <path d="M72 60 L114 78" stroke="#E6B668" strokeWidth="2.5" strokeDasharray="4 4" />
            <circle cx="152" cy="82" r="22" fill="#FFFFFF" stroke="#242320" strokeWidth="2.2" />
            <path d="M120 162 Q124 112 152 112 Q180 112 184 162 Z" fill={accent} opacity="0.85" />
          </g>
        ) : (
          <g>
            {/* Harsh backlight silhouette */}
            <circle cx="140" cy="72" r="52" fill="#FFFFFF" />
            <circle cx="140" cy="84" r="22" fill="#181817" />
            <path d="M108 164 Q112 112 140 112 Q168 112 172 164 Z" fill="#181817" />
          </g>
        )
      )}

      {kind === 'background' && (
        mode === 'good' ? (
          <g>
            <path d="M0 132 Q140 118 280 130 L280 180 L0 180 Z" fill="#DDEBE8" />
            <circle cx="140" cy="76" r="20" fill="#242320" opacity="0.86" />
            <path d="M110 162 Q114 102 140 102 Q166 102 170 162 Z" fill={accent} opacity="0.85" />
          </g>
        ) : (
          <g>
            {/* Pole sticking straight out of head + clutter */}
            <line x1="140" y1="0" x2="140" y2="180" stroke="#4D4A44" strokeWidth="8" />
            <line x1="90" y1="22" x2="190" y2="22" stroke="#4D4A44" strokeWidth="5" />
            <rect x="200" y="96" width="52" height="68" fill="#B5A69E" opacity="0.7" />
            <rect x="28" y="108" width="46" height="56" fill="#B5A69E" opacity="0.65" />
            <circle cx="140" cy="82" r="20" fill="#242320" opacity="0.88" />
            <path d="M110 162 Q114 108 140 108 Q166 108 170 162 Z" fill={accent} opacity="0.8" />
          </g>
        )
      )}

      {kind === 'focus' && (
        mode === 'good' ? (
          <g>
            <circle cx="140" cy="78" r="22" fill="#242320" opacity="0.9" />
            <path d="M108 162 Q112 106 140 106 Q168 106 172 162 Z" fill={accent} opacity="0.88" />
            <rect x="112" y="50" width="56" height="56" fill="none" stroke={accent} strokeWidth="2.2" />
          </g>
        ) : (
          <g>
            {/* Double-image motion blur */}
            <circle cx="128" cy="78" r="22" fill="#242320" opacity="0.22" />
            <circle cx="140" cy="78" r="22" fill="#242320" opacity="0.28" />
            <circle cx="152" cy="78" r="22" fill="#242320" opacity="0.2" />
            <path d="M102 162 Q106 106 134 106 Q162 106 166 162 Z" fill={accent} opacity="0.25" />
            <path d="M118 162 Q122 106 150 106 Q178 106 182 162 Z" fill={accent} opacity="0.22" />
          </g>
        )
      )}
    </svg>
  );
}

export const CompositionGuideView: React.FC<CompositionGuideViewProps> = ({
  language,
  onPrintExample,
}) => {
  const copy = UI_COPY[language];
  const [activeCompId, setActiveCompId] = useState<string>(GOOD_POOR_COMPARISONS[0].id);
  const [activeGuideItem, setActiveGuideItem] = useState<CompositionGuideItem | null>(null);
  const selectedComparison =
    GOOD_POOR_COMPARISONS.find((c) => c.id === activeCompId) ?? GOOD_POOR_COMPARISONS[0];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-10 sm:py-12 space-y-16">
      {/* Intro */}
      <section className="max-w-3xl space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141413]">
          {copy.guideTitle}
        </h1>
        <p className="text-base text-[#5A5851] leading-relaxed">{copy.guideIntro}</p>
      </section>

      {/* Interactive Good vs Poor Comparison */}
      <section className="space-y-6" aria-labelledby="comparison-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2
              id="comparison-heading"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
            >
              {copy.comparisonHeading}
            </h2>
            <p className="text-sm text-[#5A5851]">{copy.comparisonIntro}</p>
          </div>

          <div
            className="flex w-full flex-wrap items-center gap-1 p-1 bg-[#F2F1EC] rounded-lg self-start sm:inline-flex sm:w-auto"
            role="tablist"
            aria-label="Comparison topics"
          >
            {GOOD_POOR_COMPARISONS.map((cmp) => (
              <button
                key={cmp.id}
                type="button"
                role="tab"
                aria-selected={cmp.id === activeCompId}
                onClick={() => setActiveCompId(cmp.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  cmp.id === activeCompId
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5A5851] hover:text-[#141413]'
                }`}
              >
                {cmp.topic[language]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Good Example */}
          <div className="bg-white border border-[#D4E4E2] rounded-xl overflow-hidden flex flex-col">
            <div className="h-72 sm:h-80 lg:h-96 2xl:h-[25rem] w-full">
              <ComparisonDiagram kind={selectedComparison.kind} mode="good" />
            </div>
            <div className="p-5 space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5C5C]">
                <Check className="w-4 h-4" />
                <span>{copy.goodLabel}</span>
              </p>
              <h3 className="font-display text-lg font-semibold text-[#141413]">
                {selectedComparison.goodTitle[language]}
              </h3>
              <p className="text-sm text-[#5A5851] leading-relaxed">
                {selectedComparison.goodNote[language]}
              </p>
            </div>
          </div>

          {/* Poor Example */}
          <div className="bg-white border border-[#EBD5CC] rounded-xl overflow-hidden flex flex-col">
            <div className="h-72 sm:h-80 lg:h-96 2xl:h-[25rem] w-full">
              <ComparisonDiagram kind={selectedComparison.kind} mode="poor" />
            </div>
            <div className="p-5 space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A4A2E]">
                <X className="w-4 h-4" />
                <span>{copy.poorLabel}</span>
              </p>
              <h3 className="font-display text-lg font-semibold text-[#141413]">
                {selectedComparison.poorTitle[language]}
              </h3>
              <p className="text-sm text-[#5A5851] leading-relaxed">
                {selectedComparison.poorNote[language]}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* All 12 Core Framing Types */}
      <section className="space-y-6" aria-labelledby="shot-types-heading">
        <h2
          id="shot-types-heading"
          className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
        >
          {copy.shotTypesHeading}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-6">
          {COMPOSITION_GUIDE_ITEMS.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E4E2DC] rounded-xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveGuideItem(item)}
                aria-label={
                  language === 'km'
                    ? `មើលរូបភាពគំរូ AI៖ ${item.title[language]}`
                    : `View AI reference photo: ${item.title[language]}`
                }
                className="group relative aspect-[16/10] w-full border-b border-[#E4E2DC] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              >
                <FrameDiagram kind={item.frameKind} />
                <span className="absolute inset-0 bg-[#0F5C5C]/0 group-hover:bg-[#0F5C5C]/20 group-focus-visible:bg-[#0F5C5C]/20 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity inline-flex items-center gap-2 px-3 py-2 rounded-md bg-black/70 text-white text-xs font-medium">
                    <Maximize2 className="w-3.5 h-3.5" />
                    {language === 'km' ? 'មើលរូបភាពគំរូ AI' : 'View AI reference'}
                  </span>
                </span>
              </button>
              <div className="p-5 space-y-3 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#141413]">
                    {item.title[language]}
                  </h3>
                  <span className="text-[11px] font-mono text-[#5A5851] shrink-0">
                    {item.orientation === 'portrait'
                      ? copy.orientationPortrait
                      : copy.orientationLandscape}
                  </span>
                </div>
                <p className="text-sm text-[#5A5851] leading-relaxed">
                  {item.description[language]}
                </p>
                <div className="pt-2 border-t border-[#F2F1EC] space-y-1.5 text-xs">
                  <p className="text-[#141413]">
                    <span className="font-semibold text-[#0F5C5C]">{copy.whenToUse}: </span>
                    {item.whenToUse[language]}
                  </p>
                  <p className="text-[#5A5851]">
                    <span className="font-semibold text-[#141413]">{copy.cameraTip}: </span>
                    {item.cameraTip[language]}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {activeGuideItem && (
        <GuideReferenceModal
          item={activeGuideItem}
          language={language}
          onClose={() => setActiveGuideItem(null)}
          onPrintExample={onPrintExample}
        />
      )}
    </div>
  );
};
