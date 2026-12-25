import React from 'react';
import { BilingualText, Language, ProjectId, ProjectMeta } from '../types/hub';
import { SHOT_CATEGORY_LABELS, UI_COPY } from '../data/translations';
import { EffectivePhotoReference } from '../utils/catalogueLogic';
import { resolvePrintMode } from '../utils/imageProtection';
import { CompositionFrame } from './CompositionFrame';

export interface PrintableGuideExample {
  title: BilingualText;
  description: BilingualText;
  imageUrl: string;
}

interface PrintableGuideProps {
  language: Language;
  projects: ProjectMeta[];
  selectedProject: ProjectId | 'ALL';
  catalogue: EffectivePhotoReference[];
  coveredIds: Set<string>;
  canEdit: boolean;
  singleCard?: EffectivePhotoReference | null;
  singleGuideExample?: PrintableGuideExample | null;
}

export const PrintableGuide: React.FC<PrintableGuideProps> = ({
  language,
  projects,
  selectedProject,
  catalogue,
  coveredIds,
  canEdit,
  singleCard = null,
  singleGuideExample = null,
}) => {
  const copy = UI_COPY[language];
  const isKm = language === 'km';
  const mode = resolvePrintMode({
    canEdit,
    hasSingleItem: Boolean(singleCard || singleGuideExample),
  });

  // Strict single-photo mode for shared users (and when clicking Print on any individual photo)
  if (mode === 'single' && singleCard) {
    const project = projects.find((item) => item.id === singleCard.projectId) ?? {
      shortName: singleCard.projectId,
      name: { en: singleCard.projectId, km: singleCard.projectId },
    };
    const orientationLabel =
      singleCard.orientation === 'portrait'
        ? copy.orientationPortrait
        : copy.orientationLandscape;

    return (
      <div className="hidden print-only p-2 text-black" data-testid="single-print-sheet">
        <div className="border-b-2 border-[#102B3F] pb-3 mb-4 flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#536773]">
              {copy.printHeaderOrg} · {project.shortName} {String(singleCard.order).padStart(2, '0')}
            </p>
            <h1 className="text-2xl font-bold leading-tight text-[#102B3F]">
              {singleCard.title[language]}
            </h1>
          </div>
          <div className="text-right text-xs text-[#536773] shrink-0">
            <p className="font-medium text-[#102B3F]">
              {SHOT_CATEGORY_LABELS[singleCard.shotCategory][language]}
            </p>
            <p>{orientationLabel}</p>
          </div>
        </div>

        {/* Full-resolution HD AI reference photo with zero cropping or dark overlays */}
        <figure className="mb-5 print-break-avoid">
          <div className="w-full rounded-lg border border-[#D4E1E4] bg-[#F4F7F5] p-2 flex items-center justify-center">
            {singleCard.resolvedImage ? (
              <img
                src={singleCard.resolvedImage}
                alt={singleCard.title[language]}
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                data-print-hd-img="true"
                className="print-hd-image w-full max-h-[155mm] object-contain rounded"
              />
            ) : (
              <div className="w-full max-w-[140mm] aspect-[4/3]">
                <CompositionFrame
                  projectId={singleCard.projectId}
                  motif={singleCard.motif}
                  orientation={singleCard.orientation}
                  shotCategory={singleCard.shotCategory}
                  order={singleCard.order}
                  variant={singleCard.variant}
                />
              </div>
            )}
          </div>
          <figcaption className="mt-1.5 flex items-center justify-between text-[11px] text-[#536773]">
            <span>
              {singleCard.resolvedImage
                ? singleCard.imageSource === 'uploaded'
                  ? copy.uploadedPhotoBadge
                  : copy.referencePhotoBadge
                : copy.blueprintBadge}
            </span>
            <span>{project.name[language]}</span>
          </figcaption>
        </figure>

        {/* Description & field guidance */}
        <div className="space-y-3.5 text-sm print-break-avoid">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#167D91] mb-1">
              {copy.whatToCapture}
            </h2>
            <p className="text-[#18303D] leading-relaxed">
              {singleCard.whatToCapture[language]}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#536773] mb-1">
              {copy.whyItMatters}
            </h2>
            <p className="text-[#536773] leading-relaxed">
              {singleCard.whyItMatters[language]}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-2.5 border-y border-[#D4E1E4] text-xs">
            <div>
              <p className="font-semibold text-[#536773]">{copy.cameraAngle}</p>
              <p className="text-[#18303D] mt-0.5">{singleCard.cameraAngle[language]}</p>
            </div>
            <div>
              <p className="font-semibold text-[#536773]">{copy.orientationLabel}</p>
              <p className="text-[#18303D] mt-0.5">{orientationLabel}</p>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#536773] mb-1">
              {copy.practicalTips}
            </h2>
            <p className="text-[#18303D] leading-relaxed text-xs">
              {singleCard.tips[language]}
            </p>
          </div>

          <div className="rounded-lg border border-[#EED7A3] bg-[#FDF8EC] px-3.5 py-2.5 text-xs">
            <p className="font-semibold text-[#7D5609]">{copy.consentGuidance}</p>
            <p className="text-[#5E4514] mt-0.5 leading-relaxed">
              {singleCard.consentGuidance[language]}
            </p>
          </div>
        </div>

        <p className="mt-5 pt-2.5 border-t border-[#D4E1E4] text-[10px] text-[#536773]">
          {isKm
            ? 'ឯកសារយោងបោះពុម្ពមួយសន្លឹកកម្រិត HD សម្រាប់ការណែនាំផ្ទៃក្នុងតែប៉ុណ្ណោះ — សូមកុំទាញយក ឬចែកចាយបន្តដោយគ្មានការអនុញ្ញាត។'
            : 'Single-photo HD reference sheet for internal guidance only — do not download or redistribute.'}
        </p>
      </div>
    );
  }

  if (mode === 'single' && singleGuideExample) {
    return (
      <div className="hidden print-only p-2 text-black" data-testid="single-guide-print-sheet">
        <div className="border-b-2 border-[#102B3F] pb-3 mb-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#536773]">
            {copy.printHeaderOrg} · {isKm ? 'រូបភាពគំរូ AI' : 'AI reference photo'}
          </p>
          <h1 className="text-2xl font-bold leading-tight text-[#102B3F] mt-1">
            {singleGuideExample.title[language]}
          </h1>
        </div>

        <figure className="mb-5 print-break-avoid">
          <div className="w-full rounded-lg border border-[#D4E1E4] bg-[#F4F7F5] p-2 flex items-center justify-center">
            <img
              src={singleGuideExample.imageUrl}
              alt={singleGuideExample.title[language]}
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              data-print-hd-img="true"
              className="print-hd-image w-full max-h-[180mm] object-contain rounded"
            />
          </div>
          <figcaption className="mt-1.5 text-[11px] text-[#536773]">
            {isKm ? 'រូបភាពគំរូ AI (កម្រិត HD)' : 'AI reference photo (HD)'}
          </figcaption>
        </figure>

        <div className="space-y-1.5 text-sm print-break-avoid">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#167D91]">
            {isKm ? 'ការពិពណ៌នា' : 'Description'}
          </h2>
          <p className="text-[#18303D] leading-relaxed">
            {singleGuideExample.description[language]}
          </p>
        </div>

        <p className="mt-5 pt-2.5 border-t border-[#D4E1E4] text-[10px] text-[#536773]">
          {isKm
            ? 'ឯកសារយោងបោះពុម្ពមួយសន្លឹកកម្រិត HD សម្រាប់ការណែនាំផ្ទៃក្នុងតែប៉ុណ្ណោះ — សូមកុំទាញយក ឬចែកចាយបន្តដោយគ្មានការអនុញ្ញាត។'
            : 'Single-photo HD reference sheet for internal guidance only — do not download or redistribute.'}
        </p>
      </div>
    );
  }

  // Shared users cannot print the full gallery at once (even via browser File -> Print)
  if (mode === 'blocked') {
    return (
      <div className="hidden print-only p-10 text-center text-black" data-testid="bulk-print-blocked">
        <p className="text-xs font-mono uppercase tracking-wider text-[#536773]">
          {copy.printHeaderOrg}
        </p>
        <h1 className="text-xl font-bold mt-3 text-[#102B3F]">
          {isKm
            ? 'អនុញ្ញាតឱ្យបោះពុម្ពរូបភាពម្ដងមួយសន្លឹកប៉ុណ្ណោះ'
            : 'Single-photo printing only'}
        </h1>
        <p className="text-sm text-[#536773] mt-2 max-w-md mx-auto leading-relaxed">
          {isKm
            ? 'សូមបើករូបភាពគំរូមួយសន្លឹក ហើយចុចប៊ូតុង “បោះពុម្ព” ដើម្បីបោះពុម្ពរូបភាពកម្រិត HD ជាមួយការពិពណ៌នា។'
            : 'Open one reference photo and click Print to print it in HD along with its description.'}
        </p>
      </div>
    );
  }

  // Owner-only bulk project checklist print
  const cards =
    selectedProject === 'ALL'
      ? catalogue
      : catalogue.filter((c) => c.projectId === selectedProject);
  const projectLabel =
    selectedProject === 'ALL'
      ? copy.allProjects
      : projects.find((project) => project.id === selectedProject)?.name[language] ?? selectedProject;

  return (
    <div className="hidden print-only p-4 text-black" data-testid="owner-bulk-print-guide">
      <div className="border-b-2 border-black pb-3 mb-5">
        <p className="text-xs font-mono uppercase tracking-wider">{copy.printHeaderOrg}</p>
        <h1 className="text-2xl font-bold mt-1">{projectLabel}</h1>
        <p className="text-xs mt-1 text-neutral-700">{copy.printFooterNote}</p>
      </div>

      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-black">
            <th className="py-1.5 pr-2 w-8">Done</th>
            <th className="py-1.5 pr-2 w-16">Code</th>
            <th className="py-1.5 pr-2">Activity & What to Capture</th>
            <th className="py-1.5 pr-2 w-24">Category</th>
            <th className="py-1.5 pr-2 w-24">Orientation</th>
            <th className="py-1.5 w-36">Consent</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((card) => (
            <tr key={card.id} className="border-b border-neutral-300 print-break-avoid align-top">
              <td className="py-2 pr-2 font-mono">{coveredIds.has(card.id) ? '[X]' : '[ ]'}</td>
              <td className="py-2 pr-2 font-mono">
                {card.projectId} {String(card.order).padStart(2, '0')}
              </td>
              <td className="py-2 pr-2">
                <p className="font-semibold">{card.title[language]}</p>
                <p className="text-[11px] text-neutral-700 mt-0.5">
                  {card.whatToCapture[language]}
                </p>
              </td>
              <td className="py-2 pr-2">{SHOT_CATEGORY_LABELS[card.shotCategory][language]}</td>
              <td className="py-2 pr-2">
                {card.orientation === 'portrait'
                  ? copy.orientationPortrait
                  : copy.orientationLandscape}
              </td>
              <td className="py-2 text-[10px] text-neutral-700">
                {card.consentGuidance[language]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
