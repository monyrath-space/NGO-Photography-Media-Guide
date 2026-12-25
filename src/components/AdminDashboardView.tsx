import React from 'react';
import {
  ArrowRight,
  FolderSync,
  LayoutGrid,
  ShieldCheck,
  UserRoundCheck,
  Wrench,
} from 'lucide-react';
import { Language, ProjectId, ProjectMeta } from '../types/hub';
import { EffectivePhotoReference, calculateProgress } from '../utils/catalogueLogic';

interface AdminDashboardViewProps {
  language: Language;
  ownerName: string;
  projects: ProjectMeta[];
  catalogue: EffectivePhotoReference[];
  coveredIds: Set<string>;
  onOpenAdminStudio: (tab?: 'edit' | 'lessons' | 'add' | 'backup') => void;
  onOpenAccess: () => void;
  onOpenDrive: () => void;
  onOpenMainGuide: () => void;
  onOpenProject: (projectId: ProjectId) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  language,
  ownerName,
  projects,
  catalogue,
  coveredIds,
  onOpenAdminStudio,
  onOpenAccess,
  onOpenDrive,
  onOpenMainGuide,
  onOpenProject,
}) => {
  const isKm = language === 'km';
  const overall = calculateProgress(catalogue, coveredIds);
  const customCount = catalogue.filter((card) => card.isCustom).length;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-8 sm:py-12 space-y-10">
      {/* Private Owner Welcome */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E4E2DC]">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[#0F5C5C]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{isKm ? 'ផ្ទាំងគ្រប់គ្រងឯកជន' : 'Private Administrator Dashboard'}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#141413]">
            {isKm ? `សូមស្វាគមន៍ត្រឡប់មកវិញ, ${ownerName}` : `Welcome back, ${ownerName}`}
          </h1>
          <p className="text-sm sm:text-base text-[#5A5851] leading-relaxed">
            {isKm
              ? 'គ្រប់គ្រងមាតិកា ការចូលប្រើរបស់អ្នកប្រើ និងការភ្ជាប់ Google Drive ពីកន្លែងតែមួយ។'
              : 'Manage guide content, user access, and Google Drive sharing from one private workspace.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMainGuide}
          className="px-5 py-2.5 text-sm font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] transition-colors inline-flex items-center gap-2 whitespace-nowrap self-start lg:self-auto cursor-pointer"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>{isKm ? 'មើលគេហទំព័រមេ' : 'Open Main Guide'}</span>
        </button>
      </section>

      {/* Local Catalogue Snapshot (zero Firestore reads) */}
      <section
        className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-6 border-b border-[#E4E2DC]"
        aria-label={isKm ? 'សង្ខេបមាតិកា' : 'Content overview'}
      >
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#141413]">
            {projects.length}
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">
            {isKm ? 'វិចិត្រសាលគម្រោង' : 'Project Galleries'}
          </p>
        </div>
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#141413]">
            {catalogue.length}
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">
            {isKm ? 'កាតរូបភាពសរុប' : 'Total Reference Cards'}
          </p>
        </div>
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#141413]">
            {customCount}
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">
            {isKm ? 'កាតបន្ថែមផ្ទាល់ខ្លួន' : 'Custom Cards Added'}
          </p>
        </div>
        <div>
          <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-[#0F5C5C]">
            {overall.percent}%
          </p>
          <p className="text-xs sm:text-sm text-[#5A5851] mt-1">
            {isKm ? 'ភាគរយបានថតរួច' : 'Field Coverage Progress'}
          </p>
        </div>
      </section>

      {/* Primary Management Tools */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onOpenAdminStudio('edit')}
          className="text-left bg-white border border-[#E4E2DC] rounded-xl p-6 hover:border-[#0F5C5C]/60 transition-colors flex flex-col justify-between gap-5 cursor-pointer group"
        >
          <div className="space-y-3">
            <Wrench className="w-5 h-5 text-[#0F5C5C]" />
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-[#141413] group-hover:text-[#0F5C5C] transition-colors">
                {isKm ? 'ស្ទូឌីយោគ្រប់គ្រងមាតិកា' : 'Admin Content Studio'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5851] leading-relaxed">
                {isKm
                  ? 'កែប្រែកាតរូបភាព កំណត់មេរៀន FEP ទាំង ១២ បន្ថែមគម្រោងថ្មី និងបម្រុងទុកទិន្នន័យ។'
                  : 'Edit reference cards, configure the 12 FEP lessons, add projects, and manage JSON backups.'}
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#0F5C5C] inline-flex items-center gap-1.5">
            <span>{isKm ? 'បើកស្ទូឌីយោ' : 'Open studio'}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenAccess}
          className="text-left bg-white border border-[#E4E2DC] rounded-xl p-6 hover:border-[#0F5C5C]/60 transition-colors flex flex-col justify-between gap-5 cursor-pointer group"
        >
          <div className="space-y-3">
            <UserRoundCheck className="w-5 h-5 text-[#0F5C5C]" />
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-[#141413] group-hover:text-[#0F5C5C] transition-colors">
                {isKm ? 'អ្នកប្រើដែលបានចែករំលែក និងសកម្មភាព' : 'Shared Users & Activity'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5851] leading-relaxed">
                {isKm
                  ? 'អនុញ្ញាត ឬដកសិទ្ធិចូលប្រើ និងពិនិត្យសកម្មភាពថ្មីៗដោយប្រើកម្រិតអានទិន្នន័យទាប។'
                  : 'Approve or revoke user access and review recent activity using quota-safe cached sync.'}
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#0F5C5C] inline-flex items-center gap-1.5">
            <span>{isKm ? 'គ្រប់គ្រងការចូលប្រើ' : 'Manage access'}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenDrive}
          className="text-left bg-white border border-[#E4E2DC] rounded-xl p-6 hover:border-[#0F5C5C]/60 transition-colors flex flex-col justify-between gap-5 cursor-pointer group"
        >
          <div className="space-y-3">
            <FolderSync className="w-5 h-5 text-[#0F5C5C]" />
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-[#141413] group-hover:text-[#0F5C5C] transition-colors">
                {isKm ? 'Google Drive និងការចែករំលែក' : 'Google Drive & Sharing'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5851] leading-relaxed">
                {isKm
                  ? 'រក្សាទុករូបភាពគំរូទៅក្នុងថត Google Drive តាមគម្រោង និងចែករំលែកសិទ្ធិមើលតែប៉ុណ្ណោះ។'
                  : 'Organize reference photos into Google Drive folders and share view-only links.'}
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#0F5C5C] inline-flex items-center gap-1.5">
            <span>{isKm ? 'បើក Google Drive' : 'Open Drive sync'}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </button>
      </section>

      {/* Quick Jump into Project Galleries */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            {isKm ? 'ចូលរហ័សទៅកាន់គម្រោង' : 'Quick Access by Project'}
          </h2>
          <button
            type="button"
            onClick={onOpenMainGuide}
            className="text-xs font-medium text-[#0F5C5C] hover:text-[#0A4646] cursor-pointer"
          >
            {isKm ? 'មើលទាំងអស់' : 'View all'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {projects.map((project) => {
            const prog = calculateProgress(catalogue, coveredIds, project.id);
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project.id)}
                className="text-left bg-white border border-[#E4E2DC] rounded-xl px-4 py-3.5 hover:border-[#0F5C5C]/50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#141413] truncate">
                    {project.shortName} · {project.name[language]}
                  </p>
                  <p className="text-xs text-[#5A5851] tabular-nums mt-0.5">
                    {prog.covered} / {prog.total} {isKm ? 'បានថត' : 'covered'} ({prog.percent}%)
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5A5851] shrink-0" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
