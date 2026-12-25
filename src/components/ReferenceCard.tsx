import React, { useState } from 'react';
import { Check, Heart, Maximize2, Printer } from 'lucide-react';
import { Language } from '../types/hub';
import { SHOT_CATEGORY_LABELS, UI_COPY } from '../data/translations';
import { EffectivePhotoReference } from '../utils/catalogueLogic';
import { CompositionFrame } from './CompositionFrame';

interface ReferenceCardProps {
  card: EffectivePhotoReference;
  language: Language;
  isCovered: boolean;
  isFavorite: boolean;
  onOpen: (card: EffectivePhotoReference) => void;
  onToggleCovered: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onPrint?: (card: EffectivePhotoReference) => void;
}

export const ReferenceCard: React.FC<ReferenceCardProps> = ({
  card,
  language,
  isCovered,
  isFavorite,
  onOpen,
  onToggleCovered,
  onToggleFavorite,
  onPrint,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const copy = UI_COPY[language];
  const hasRealImage = Boolean(card.resolvedImage && !imgFailed);
  const orientationText =
    card.orientation === 'portrait' ? copy.orientationPortrait : copy.orientationLandscape;
  const visualAspectRatio = card.projectId === 'THC' ? 'aspect-[3/4]' : 'aspect-[4/3]';

  return (
    <article className="group glass-card rounded-2xl overflow-hidden flex flex-col">
      {/* ~80% Visual Frame — clickable for full-screen high-res preview */}
      <button
        type="button"
        onClick={() => onOpen(card)}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        data-protected-image="true"
        aria-label={`${copy.viewFull}: ${card.title[language]}`}
        className={`relative ${visualAspectRatio} w-full overflow-hidden bg-[#F2F1EC] border-b border-[#E4E2DC] cursor-pointer block text-left select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px]`}
      >
        {hasRealImage ? (
          <>
            <img
              src={card.resolvedImage}
              alt={card.title[language]}
              loading="lazy"
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div aria-hidden="true" className="absolute inset-0 z-[1]" />
            <div className="absolute inset-x-0 bottom-0 z-[2] h-14 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
            <span className="absolute bottom-2.5 left-3 z-[2] text-[11px] font-medium text-white/95">
              {card.imageSource === 'uploaded'
                ? copy.uploadedPhotoBadge
                : copy.referencePhotoBadge}
            </span>
          </>
        ) : (
          <CompositionFrame
            projectId={card.projectId}
            motif={card.motif}
            orientation={card.orientation}
            shotCategory={card.shotCategory}
            order={card.order}
            variant={card.variant}
          />
        )}

        {/* Quiet expand affordance on hover */}
        <span className="absolute bottom-2.5 right-2.5 z-[2] w-7 h-7 rounded-lg bg-black/55 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Maximize2 className="w-3.5 h-3.5" />
        </span>
      </button>

      {/* ~20% Clean unboxed written guidance */}
      <div className="p-3.5 flex flex-col gap-2.5 flex-1">
        <div className="space-y-1 flex-1">
          <button
            type="button"
            onClick={() => onOpen(card)}
            className="text-left text-sm font-semibold text-[#141413] leading-snug line-clamp-2 group-hover:text-[#0F5C5C] transition-colors cursor-pointer"
          >
            {card.title[language]}
          </button>

          {/* Zero-pill metadata line with typographic separators */}
          <p className="text-xs text-[#5A5851] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className="font-mono tabular-nums">{card.projectId}</span>
            <span aria-hidden="true">·</span>
            <span>{SHOT_CATEGORY_LABELS[card.shotCategory][language]}</span>
            <span aria-hidden="true">·</span>
            <span>{orientationText}</span>
            {card.fepLessonNumber && !card.lessonConfigured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#9C5918]">{copy.configurableBadge}</span>
              </>
            )}
          </p>
        </div>

        {/* Bottom action row: Covered checkbox + Favorite heart */}
        <div className="pt-2 border-t border-[#F2F1EC] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleCovered(card.id)}
            aria-pressed={isCovered}
            aria-label={`${isCovered ? copy.covered : copy.markCovered}: ${card.title[language]}`}
            className={`inline-flex items-center gap-1.5 text-xs font-medium py-1 px-1.5 -ml-1.5 rounded transition-colors cursor-pointer ${
              isCovered
                ? 'text-[#0F5C5C]'
                : 'text-[#5A5851] hover:text-[#141413]'
            }`}
          >
            <span
              className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                isCovered
                  ? 'bg-[#0F5C5C] border-[#0F5C5C] text-white'
                  : 'bg-white border-[#C8C5BC]'
              }`}
            >
              {isCovered && <Check className="w-3 h-3 stroke-[2.5]" />}
            </span>
            <span>{isCovered ? copy.covered : copy.markCovered}</span>
          </button>

          <div className="flex items-center gap-1">
            {onPrint && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPrint(card);
                }}
                aria-label={`${language === 'km' ? 'បោះពុម្ព' : 'Print'}: ${card.title[language]}`}
                title={language === 'km' ? 'បោះពុម្ពរូបភាព HD មួយសន្លឹក' : 'Print this HD reference photo'}
                className="p-1.5 rounded-md text-[#5A5851] hover:text-[#0F5C5C] hover:bg-[#EEF5F5] transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleFavorite(card.id)}
              aria-pressed={isFavorite}
              aria-label={`${isFavorite ? copy.favorited : copy.favorite}: ${card.title[language]}`}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                isFavorite
                  ? 'text-[#9A4A2E] bg-[#F7EFEA]'
                  : 'text-[#5A5851] hover:text-[#141413] hover:bg-[#F2F1EC]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
