import React from 'react';
import { Language, ProjectId, ProjectMeta } from '../types/hub';
import { SHOT_CATEGORY_LABELS, UI_COPY } from '../data/translations';
import { EffectivePhotoReference } from '../utils/catalogueLogic';

interface PrintableGuideProps {
  language: Language;
  projects: ProjectMeta[];
  selectedProject: ProjectId | 'ALL';
  catalogue: EffectivePhotoReference[];
  coveredIds: Set<string>;
}

export const PrintableGuide: React.FC<PrintableGuideProps> = ({
  language,
  projects,
  selectedProject,
  catalogue,
  coveredIds,
}) => {
  const copy = UI_COPY[language];
  const cards =
    selectedProject === 'ALL'
      ? catalogue
      : catalogue.filter((c) => c.projectId === selectedProject);
  const projectLabel =
    selectedProject === 'ALL'
      ? copy.allProjects
      : projects.find((project) => project.id === selectedProject)?.name[language] ?? selectedProject;

  return (
    <div className="hidden print-only p-4 text-black">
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
