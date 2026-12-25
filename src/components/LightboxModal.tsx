import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Heart,
  Printer,
  ShieldAlert,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Language, ProjectMeta } from '../types/hub';
import { SHOT_CATEGORY_LABELS, UI_COPY } from '../data/translations';
import { EffectivePhotoReference } from '../utils/catalogueLogic';
import { CompositionFrame } from './CompositionFrame';

interface LightboxModalProps {
  card: EffectivePhotoReference;
  language: Language;
  projects: ProjectMeta[];
  isCovered: boolean;
  isFavorite: boolean;
  checkedKeys: Set<string>;
  canPrev: boolean;
  canNext: boolean;
  canEdit: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleCovered: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleChecklistItem: (key: string) => void;
  onPrintCard: (card: EffectivePhotoReference) => void;
  onEdit: (card: EffectivePhotoReference) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  card,
  language,
  projects,
  isCovered,
  isFavorite,
  checkedKeys,
  canPrev,
  canNext,
  canEdit,
  onClose,
  onPrev,
  onNext,
  onToggleCovered,
  onToggleFavorite,
  onToggleChecklistItem,
  onPrintCard,
  onEdit,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const copy = UI_COPY[language];
  const project = projects.find((item) => item.id === card.projectId) ?? {
    shortName: card.projectId,
  };

  useEffect(() => {
    setZoomed(false);
    setImgFailed(false);
  }, [card.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && canPrev) {
        onPrev();
      } else if (e.key === 'ArrowRight' && canNext) {
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onPrev, onNext, canPrev, canNext]);

  const hasImage = Boolean(card.resolvedImage && !imgFailed);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={card.title[language]}
      className="no-print animate-modal-backdrop fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 lg:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-modal-panel glass-modal rounded-2xl overflow-hidden w-full max-w-6xl max-h-[94vh] flex flex-col lg:flex-row">
        {/* Visual Preview Area (~65-70% desktop width) */}
        <div
          data-protected-image="true"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          className="relative bg-[#101C27] flex-1 min-h-[260px] lg:min-h-[540px] flex items-center justify-center overflow-auto select-none"
        >
          {hasImage ? (
            <div
              onClick={() => setZoomed((z) => !z)}
              onContextMenu={(e) => e.preventDefault()}
              className={`relative flex items-center justify-center ${
                zoomed ? 'w-[150%] cursor-zoom-out' : 'max-w-full max-h-[78vh] cursor-zoom-in'
              }`}
            >
              <img
                src={card.resolvedImage}
                alt={card.title[language]}
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`transition-transform duration-200 select-none ${
                  zoomed ? 'w-full h-auto' : 'max-w-full max-h-[78vh] object-contain'
                }`}
              />
              {/* Transparent shield intercepts right-click / drag / mobile long-press */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-[1]"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              />
            </div>
          ) : (
            <div className="w-full h-full max-w-3xl aspect-[4/3] p-4 sm:p-8 flex items-center justify-center">
              <CompositionFrame
                projectId={card.projectId}
                motif={card.motif}
                orientation={card.orientation}
                shotCategory={card.shotCategory}
                order={card.order}
                variant={card.variant}
                className="rounded-lg shadow-lg"
              />
            </div>
          )}

          {/* Subtle source disclosure label */}
          <div className="absolute top-4 left-4 text-xs font-medium text-white bg-[#102B3F]/65 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-lg shadow-sm">
            {hasImage
              ? card.imageSource === 'uploaded'
                ? copy.uploadedPhotoBadge
                : copy.referencePhotoBadge
              : copy.blueprintBadge}
          </div>

          {/* Zoom toggle for real images */}
          {hasImage && (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? copy.zoomOut : copy.zoomIn}
              className="absolute bottom-4 right-4 px-3 py-1.5 text-xs font-medium text-white bg-[#102B3F]/70 hover:bg-[#102B3F]/90 backdrop-blur-md border border-white/20 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
            >
              {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              <span>{zoomed ? copy.zoomOut : copy.zoomIn}</span>
            </button>
          )}

          {/* Previous / Next arrows */}
          {canPrev && (
            <button
              type="button"
              onClick={onPrev}
              aria-label={copy.previous}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#102B3F]/65 hover:bg-[#102B3F]/90 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 shadow-md"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {canNext && (
            <button
              type="button"
              onClick={onNext}
              aria-label={copy.next}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#102B3F]/65 hover:bg-[#102B3F]/90 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 shadow-md"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Field Guidance Panel */}
        <div className="w-full lg:w-[390px] xl:w-[420px] flex flex-col min-h-0 max-h-[52vh] lg:max-h-[94vh] bg-white/75 border-t lg:border-t-0 lg:border-l border-[#D4E1E4]">
          {/* Panel header */}
          <div className="shrink-0 px-5 py-4 border-b border-[#D4E1E4] flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-[#536773] font-mono tabular-nums">
                {project.shortName} {String(card.order).padStart(2, '0')} ·{' '}
                {SHOT_CATEGORY_LABELS[card.shotCategory][language]}
              </p>
              <h2 className="font-display text-xl font-semibold text-[#102B3F] leading-snug">
                {card.title[language]}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className="p-2 -mr-2 text-[#536773] hover:text-[#102B3F] hover:bg-[#EAF1F2] rounded-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable guidance body */}
          <div className="px-5 py-4 overflow-y-auto space-y-5 flex-1 text-sm">
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-[#167D91]">{copy.whatToCapture}</h3>
              <p className="text-[#18303D] leading-relaxed">{card.whatToCapture[language]}</p>
            </div>

            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-[#536773]">{copy.whyItMatters}</h3>
              <p className="text-[#536773] leading-relaxed">{card.whyItMatters[language]}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-3 border-y border-[#D4E1E4]">
              <div>
                <p className="text-xs font-semibold text-[#536773]">{copy.cameraAngle}</p>
                <p className="text-xs text-[#18303D] mt-1">{card.cameraAngle[language]}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#536773]">{copy.orientationLabel}</p>
                <p className="text-xs text-[#18303D] mt-1">
                  {card.orientation === 'portrait'
                    ? copy.orientationPortrait
                    : copy.orientationLandscape}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-[#536773]">{copy.practicalTips}</h3>
              <p className="text-[#18303D] leading-relaxed">{card.tips[language]}</p>
            </div>

            {/* Shot Checklist (interactive) */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[#536773]">{copy.shotChecklist}</h3>
              <ul className="space-y-1.5">
                {card.checklist.map((item, idx) => {
                  const key = `${card.id}::${idx}`;
                  const checked = checkedKeys.has(key);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => onToggleChecklistItem(key)}
                        aria-pressed={checked}
                        className="w-full text-left flex items-start gap-2.5 py-1 text-xs text-[#18303D] hover:text-[#167D91] cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#167D91] border-[#167D91] text-white'
                              : 'bg-white border-[#B8CBD0]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <span className={checked ? 'line-through text-[#647782]' : ''}>
                          {item[language]}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Consent guidance */}
            <div className="bg-[#FDF8EC] border border-[#EED7A3] rounded-lg p-3.5 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#E6B85C] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#7D5609]">{copy.consentGuidance}</p>
                <p className="text-xs text-[#5E4514] leading-relaxed">
                  {card.consentGuidance[language]}
                </p>
              </div>
            </div>
          </div>

          {/* Sticky footer actions */}
          <div className="shrink-0 relative z-10 px-5 py-3.5 border-t border-[#D4E1E4] bg-[#F4F7F5]/75 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleCovered(card.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  isCovered
                    ? 'glass-btn-primary bg-[#167D91] text-white hover:bg-[#106374]'
                    : 'glass-btn text-[#102B3F] hover:bg-[#EAF1F2]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isCovered ? copy.covered : copy.markCovered}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(card.id)}
                aria-label={isFavorite ? copy.favorited : copy.favorite}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${
                  isFavorite
                    ? 'bg-[#FDF1EF] border-[#EBC8C2] text-[#A94438]'
                    : 'glass-btn text-[#536773] hover:text-[#102B3F]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPrintCard(card)}
                className="glass-btn px-3 py-2 text-xs font-medium text-[#167D91] bg-[#E6F4F6] border border-[#BFE0E6] rounded-lg hover:bg-[#D8ECEF] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{language === 'km' ? 'បោះពុម្ព' : 'Print'}</span>
              </button>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(card)}
                  className="glass-btn px-3 py-2 text-xs font-medium text-[#102B3F] rounded-lg hover:bg-[#EAF1F2] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{copy.editCard}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
