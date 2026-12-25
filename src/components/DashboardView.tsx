import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Language, ProjectId, ProjectMeta } from '../types/hub';
import { UI_COPY } from '../data/translations';
import { EffectivePhotoReference, calculateProgress } from '../utils/catalogueLogic';

interface DashboardViewProps {
  language: Language;
  projects: ProjectMeta[];
  catalogue: EffectivePhotoReference[];
  coveredIds: Set<string>;
  onOpenProject: (projectId: ProjectId | 'ALL') => void;
  onOpenGuide: () => void;
  onOpenEthics: () => void;
}

function resolveProjectImageUrl(imageUrl: string): string {
  if (!imageUrl.startsWith('/')) return imageUrl;
  return `${import.meta.env.BASE_URL}${imageUrl.slice(1)}`;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  language,
  projects,
  catalogue,
  coveredIds,
  onOpenProject,
  onOpenGuide,
  onOpenEthics,
}) => {
  const copy = UI_COPY[language];
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const overall = calculateProgress(catalogue, coveredIds);

  const heroProject = projects[0];
  const heroImage = heroProject?.coverImage ? resolveProjectImageUrl(heroProject.coverImage) : '';

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-10 sm:py-14 space-y-16">
      {/* Split-Screen Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <p className="text-xs font-medium tracking-wide text-[#0F5C5C]">
            {copy.heroKicker}
          </p>

          {language === 'km' ? (
            <div className="relative overflow-hidden rounded-r-2xl border-y border-r border-[#CFE0E0] border-l-4 border-l-[#0F5C5C] bg-[#EEF5F5] px-5 py-5 sm:px-6 sm:py-6 shadow-[0_8px_24px_rgba(15,92,92,0.08)]">
              <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#0F5C5C]/10" aria-hidden="true" />
              <p className="relative mb-3 text-[11px] font-semibold tracking-[0.16em] text-[#0F5C5C]">
                រឿងរ៉ាវនៃការផ្លាស់ប្តូរ
              </p>
              <h1 className="font-khmer-moul text-2xl sm:text-3xl lg:text-[2.45rem] tracking-tight text-[#141413]">
                {copy.heroTitle}
              </h1>
            </div>
          ) : (
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.12] tracking-tight text-[#141413]">
              {copy.heroTitle}
            </h1>
          )}

          <p className="text-base text-[#5A5851] leading-relaxed max-w-xl">
            {copy.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onOpenProject('ALL')}
              className="px-6 py-3 text-sm font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>{copy.heroPrimaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="px-5 py-3 text-sm font-medium text-[#141413] border border-[#E4E2DC] bg-white rounded-md hover:bg-[#F2F1EC] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copy.heroSecondaryCta}
            </button>
          </div>
        </div>

        {/* Hero Visual Anchor (matching height) */}
        <div
          data-protected-image="true"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          className="lg:col-span-6 relative rounded-xl overflow-hidden bg-[#E7E4DC] min-h-[300px] lg:min-h-[420px] select-none"
        >
          {heroImage && !heroImgFailed ? (
            <img
              src={heroImage}
              alt={heroProject.coverAlt[language]}
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full lg:h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center text-[#5A5851] bg-[#EDF4F7]">
              <span className="font-display text-lg">{heroProject?.name[language]}</span>
            </div>
          )}
          <div aria-hidden="true" className="absolute inset-0 z-[1]" />
          <div className="absolute inset-x-0 bottom-0 z-[2] h-28 bg-gradient-to-t from-black/75 via-black/35 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
            <div>
              <p className="text-xs font-medium text-white/90">
                {copy.referencePhotoBadge} · WAP 23
              </p>
              <p className="text-sm font-medium">
                {language === 'en'
                  ? 'Families accessing clean water'
                  : 'គ្រួសារកំពុងដងទឹកស្អាត'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column unboxed stat strip */}
      <section
        className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-7 border-y border-[#E4E2DC]"
        aria-label="Library summary"
      >
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#141413]">
            {projects.length}
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">{copy.statProjects}</p>
        </div>
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#141413]">
            {catalogue.length}
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">{copy.statReferences}</p>
        </div>
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#141413]">
            12
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">{copy.statFepLessons}</p>
        </div>
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#0F5C5C]">
            {overall.covered} / {overall.total}
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">
            {language === 'en' ? 'Field shots covered' : 'រូបភាពដែលបានថត'}
          </p>
        </div>
      </section>

      {/* Six Project Galleries — 80% Photography focus */}
      <section className="space-y-8" aria-labelledby="projects-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2
              id="projects-heading"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]"
            >
              {copy.projectsHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#5A5851]">{copy.projectsSubheading}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenProject('ALL')}
            className="text-sm font-medium text-[#0F5C5C] hover:text-[#0A4646] inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <span>{copy.allProjects}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-6">
          {projects.map((project) => {
            const prog = calculateProgress(catalogue, coveredIds, project.id);
            const isFailed = failedCovers[project.id];

            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project.id)}
                className="group text-left bg-white border border-[#E4E2DC] rounded-xl overflow-hidden hover:border-[#0F5C5C]/60 transition-colors flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {/* Media frame (~78% visual weight) */}
                <div
                  data-protected-image="true"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#E7E4DC] select-none"
                >
                  {project.coverImage && !isFailed ? (
                    <img
                      src={resolveProjectImageUrl(project.coverImage)}
                      alt={project.coverAlt[language]}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedCovers((prev) => ({ ...prev, [project.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center p-6 text-center"
                      style={{ backgroundColor: project.mutedBgHex }}
                    >
                      <span
                        className="font-display text-lg font-semibold"
                        style={{ color: project.accentHex }}
                      >
                        {project.name[language]}
                      </span>
                    </div>
                  )}
                  <div aria-hidden="true" className="absolute inset-0 z-[1]" />
                  <div className="absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                    <span className="font-mono text-xs tabular-nums text-white/90">
                      {project.shortName} · {prog.total} {copy.resultsCount}
                    </span>
                    <span className="text-xs font-medium text-white/95 inline-flex items-center gap-1">
                      {copy.openGallery}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>

                {/* Minimal 20% written guidance */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#141413] leading-snug group-hover:text-[#0F5C5C] transition-colors">
                      {project.name[language]}
                    </h3>
                    <p className="text-xs text-[#5A5851] mt-1 line-clamp-2 leading-relaxed">
                      {project.summary[language]}
                    </p>
                  </div>

                  {/* Subtle progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-[#5A5851] tabular-nums">
                      <span>
                        {prog.covered} / {prog.total} {copy.coveredLabel}
                      </span>
                      <span className="font-mono">{prog.percent}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#F2F1EC] rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${prog.percent}%`,
                          backgroundColor: project.accentHex,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiet Safeguarding & Reference Notice (no thick left border) */}
      <section className="bg-[#F2F1EC] border border-[#E4E2DC] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-3xl">
          <ShieldCheck className="w-5 h-5 text-[#9C5918] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#141413]">
              {copy.disclaimerTitle}
            </h2>
            <p className="text-sm text-[#5A5851] leading-relaxed">
              {copy.disclaimerBody}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenEthics}
          className="px-4 py-2 text-xs font-medium text-[#141413] bg-white border border-[#E4E2DC] rounded-md hover:bg-[#FAFAF8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copy.navEthics}
        </button>
      </section>
    </div>
  );
};
