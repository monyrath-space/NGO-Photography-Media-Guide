import React, { useEffect, useState } from 'react';
import { FolderSync, Lock, Printer, RotateCcw, Search, SlidersHorizontal, Wrench } from 'lucide-react';
import {
  Language,
  Orientation,
  ProjectId,
  ProjectMeta,
  ShotCategory,
  StatusFilter,
} from '../types/hub';
import { SHOT_CATEGORY_LABELS, UI_COPY } from '../data/translations';
import {
  EffectivePhotoReference,
  calculateProgress,
  filterCatalogue,
} from '../utils/catalogueLogic';
import { ReferenceCard } from './ReferenceCard';

interface GalleryViewProps {
  language: Language;
  projects: ProjectMeta[];
  catalogue: EffectivePhotoReference[];
  selectedProject: ProjectId | 'ALL';
  searchQuery: string;
  categoryFilter: ShotCategory | 'ALL';
  orientationFilter: Orientation | 'ALL';
  statusFilter: StatusFilter;
  coveredIds: Set<string>;
  favoriteIds: Set<string>;
  canEdit: boolean;
  onSelectProject: (p: ProjectId | 'ALL') => void;
  onSearchChange: (q: string) => void;
  onCategoryChange: (c: ShotCategory | 'ALL') => void;
  onOrientationChange: (o: Orientation | 'ALL') => void;
  onStatusChange: (s: StatusFilter) => void;
  onResetFilters: () => void;
  onResetChecklist: () => void;
  onOpenCard: (card: EffectivePhotoReference) => void;
  onToggleCovered: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onPrintGuide: () => void;
  onOpenAdmin: (tab?: 'edit' | 'lessons' | 'add' | 'backup') => void;
  onOpenDrive: () => void;
}

const CATEGORIES: ShotCategory[] = [
  'Context',
  'Activity',
  'Action',
  'Participation',
  'Detail',
  'Result',
  'Impact',
  'Portrait',
];

const CARDS_PER_PAGE = 24;

export const GalleryView: React.FC<GalleryViewProps> = ({
  language,
  projects,
  catalogue,
  selectedProject,
  searchQuery,
  categoryFilter,
  orientationFilter,
  statusFilter,
  coveredIds,
  favoriteIds,
  canEdit,
  onSelectProject,
  onSearchChange,
  onCategoryChange,
  onOrientationChange,
  onStatusChange,
  onResetFilters,
  onResetChecklist,
  onOpenCard,
  onToggleCovered,
  onToggleFavorite,
  onPrintGuide,
  onOpenAdmin,
  onOpenDrive,
}) => {
  const copy = UI_COPY[language];
  const [visibleCardCount, setVisibleCardCount] = useState(CARDS_PER_PAGE);
  const filtered = filterCatalogue(catalogue, {
    projectId: selectedProject,
    query: searchQuery,
    category: categoryFilter,
    orientation: orientationFilter,
    status: statusFilter,
    coveredIds,
    favoriteIds,
  });

  const activeMeta = selectedProject !== 'ALL' ? projects.find((project) => project.id === selectedProject) ?? null : null;
  const progress = calculateProgress(
    catalogue,
    coveredIds,
    selectedProject === 'ALL' ? undefined : selectedProject
  );
  const scopeCards =
    selectedProject === 'ALL'
      ? catalogue
      : catalogue.filter((c) => c.projectId === selectedProject);
  const photoCount = scopeCards.filter((c) => c.imageSource !== 'blueprint').length;

  const hasFilters =
    Boolean(searchQuery.trim()) ||
    categoryFilter !== 'ALL' ||
    orientationFilter !== 'ALL' ||
    statusFilter !== 'all';

  // Keep the first render light on every device; cards and images are added only as needed.
  useEffect(() => {
    setVisibleCardCount(CARDS_PER_PAGE);
  }, [selectedProject, searchQuery, categoryFilter, orientationFilter, statusFilter]);

  const visibleCards = filtered.slice(0, visibleCardCount);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-8 sm:py-10 space-y-6">
      {/* Header + Workspace Action Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E4E2DC]">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]">
            {activeMeta ? activeMeta.name[language] : copy.allProjects}
          </h1>
          <p className="text-sm text-[#5A5851] max-w-2xl">
            {activeMeta ? activeMeta.summary[language] : copy.projectsSubheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canEdit ? (
            <>
              <button
                type="button"
                onClick={onPrintGuide}
                className="px-4 py-2 text-xs font-medium text-[#141413] bg-white border border-[#E4E2DC] rounded-md hover:bg-[#F2F1EC] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{copy.printGuide}</span>
              </button>

              <button
                type="button"
                onClick={onOpenDrive}
                className="px-4 py-2 text-xs font-medium text-[#0F5C5C] bg-[#EEF5F5] border border-[#CFE0E0] rounded-md hover:bg-[#E1EFEF] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <FolderSync className="w-3.5 h-3.5" />
                <span>Google Drive</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAdmin(selectedProject === 'FEP' ? 'lessons' : 'edit')}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0A4646] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>{copy.adminStudio}</span>
              </button>
            </>
          ) : (
            <span className="px-3 py-2 text-xs font-medium text-[#5A5851] bg-[#F2F1EC] border border-[#E4E2DC] rounded-md inline-flex items-center gap-1.5 whitespace-nowrap">
              <Lock className="w-3.5 h-3.5" />
              <span>
                {language === 'km'
                  ? 'មើលតែប៉ុណ្ណោះ · បោះពុម្ពម្ដងមួយ'
                  : 'View only · Print one by one'}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Project filter tabs wrap on small screens and stay compact on wider screens */}
      <div className="pb-1">
        <div
          className="flex w-full flex-wrap items-center gap-1 p-1 bg-[#F2F1EC] rounded-lg sm:inline-flex sm:w-auto"
          role="tablist"
          aria-label="Filter by project"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedProject === 'ALL'}
            onClick={() => onSelectProject('ALL')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedProject === 'ALL'
                ? 'bg-white text-[#141413] shadow-sm'
                : 'text-[#5A5851] hover:text-[#141413]'
            }`}
          >
            {copy.allProjects}
          </button>
          {projects.map((project) => {
            const active = selectedProject === project.id;
            return (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectProject(project.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5A5851] hover:text-[#141413]'
                }`}
              >
                {project.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dedicated configurable FEP 12 Lessons prompt (Owner only) */}
      {selectedProject === 'FEP' && canEdit && (
        <div className="bg-[#EEF4F0] border border-[#D4E2D8] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-sm font-semibold text-[#141413]">{copy.fepBannerTitle}</h2>
            <p className="text-xs sm:text-sm text-[#435648] leading-relaxed">
              {copy.fepBannerBody}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAdmin('lessons')}
            className="px-4 py-2 text-xs font-medium text-white bg-[#3B6348] rounded-md hover:bg-[#2F503A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.configureLessons}
          </button>
        </div>
      )}

      {/* Search + Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="relative sm:col-span-2 lg:col-span-5">
          <Search className="w-4 h-4 text-[#5A5851] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E4E2DC] rounded-md text-[#141413] placeholder:text-[#86837A]"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value as ShotCategory | 'ALL')}
            aria-label={copy.categoryAll}
            className="w-full px-3 py-2.5 text-sm bg-white border border-[#E4E2DC] rounded-md text-[#141413]"
          >
            <option value="ALL">{copy.categoryAll}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {SHOT_CATEGORY_LABELS[cat][language]}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={orientationFilter}
            onChange={(e) => onOrientationChange(e.target.value as Orientation | 'ALL')}
            aria-label={copy.orientationAll}
            className="w-full px-3 py-2.5 text-sm bg-white border border-[#E4E2DC] rounded-md text-[#141413]"
          >
            <option value="ALL">{copy.orientationAll}</option>
            <option value="landscape">{copy.orientationLandscape}</option>
            <option value="portrait">{copy.orientationPortrait}</option>
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
            aria-label={copy.statusAll}
            className="w-full px-3 py-2.5 text-sm bg-white border border-[#E4E2DC] rounded-md text-[#141413]"
          >
            <option value="all">{copy.statusAll}</option>
            <option value="has_photo">{copy.statusHasPhoto}</option>
            <option value="needs_photo">{copy.statusNeedsPhoto}</option>
            <option value="remaining">{copy.statusRemaining}</option>
            <option value="covered">{copy.statusCovered}</option>
            <option value="favorites">{copy.statusFavorites}</option>
          </select>
        </div>
      </div>

      {/* Coverage progress & count row */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-4 text-xs text-[#5A5851] tabular-nums">
          <span>
            <strong className="font-semibold text-[#141413]">{filtered.length}</strong>{' '}
            {copy.resultsCount}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {progress.covered} / {progress.total} {copy.coveredLabel} ({progress.percent}%)
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {photoCount} / {scopeCards.length} {copy.photosLabel}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-medium text-[#0F5C5C] hover:text-[#0A4646] inline-flex items-center gap-1 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{copy.resetFilters}</span>
            </button>
          )}
          {progress.covered > 0 && (
            <button
              type="button"
              onClick={onResetChecklist}
              className="text-xs font-medium text-[#5A5851] hover:text-[#141413] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.resetChecklist}</span>
            </button>
          )}
        </div>
      </div>

      {/* Photo-dominant responsive grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4E2DC] rounded-xl py-16 px-6 text-center space-y-3">
          <p className="font-display text-xl font-semibold text-[#141413]">
            {copy.emptyTitle}
          </p>
          <p className="text-sm text-[#5A5851] max-w-md mx-auto">{copy.emptyBody}</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 px-4 py-2 text-xs font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] transition-colors cursor-pointer"
          >
            {copy.resetFilters}
          </button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-5"
          data-testid="reference-grid"
        >
          {visibleCards.map((card) => (
            <ReferenceCard
              key={card.id}
              card={card}
              language={language}
              isCovered={coveredIds.has(card.id)}
              isFavorite={favoriteIds.has(card.id)}
              onOpen={onOpenCard}
              onToggleCovered={onToggleCovered}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
      {filtered.length > visibleCards.length && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCardCount((count) => count + CARDS_PER_PAGE)}
            className="px-5 py-2.5 text-sm font-medium text-[#0F5C5C] bg-[#EEF5F5] border border-[#CFE0E0] rounded-md hover:bg-[#E1EFEF] transition-colors cursor-pointer"
          >
            {language === 'km'
              ? `បង្ហាញបន្ថែម (${filtered.length - visibleCards.length})`
              : `Show more (${filtered.length - visibleCards.length})`}
          </button>
        </div>
      )}
    </div>
  );
};
