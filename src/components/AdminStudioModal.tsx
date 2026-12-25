import React, { useRef, useState } from 'react';
import {
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  FepLessonConfig,
  HubPersistedState,
  Language,
  Orientation,
  PhotoOverride,
  PhotoReference,
  ProjectId,
  ProjectMeta,
  ShotCategory,
} from '../types/hub';
import { SHOT_CATEGORY_LABELS, UI_COPY } from '../data/translations';
import {
  EffectivePhotoReference,
  getNextOrderForProject,
  parseImportedState,
} from '../utils/catalogueLogic';
import { compressImageFile } from '../utils/imageStore';

export type AdminTab = 'edit' | 'lessons' | 'add' | 'projects' | 'backup';

interface AdminStudioModalProps {
  language: Language;
  projects: ProjectMeta[];
  initialTab: AdminTab;
  initialCardId?: string;
  catalogue: EffectivePhotoReference[];
  fepLessons: Record<number, FepLessonConfig>;
  uploadedImages: Record<string, string>;
  fullState: HubPersistedState;
  onClose: () => void;
  onSaveOverride: (cardId: string, override: PhotoOverride) => void;
  onUploadImage: (key: string, dataUrl: string) => Promise<void>;
  onRemoveImage: (key: string, cardId?: string, lessonNumber?: number) => Promise<void>;
  onSaveFepLesson: (lesson: FepLessonConfig) => void;
  onAddCard: (card: PhotoReference) => void;
  onAddProject: (project: ProjectMeta) => void;
  onImportState: (state: HubPersistedState) => void;
  onResetAll: () => Promise<void>;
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

export const AdminStudioModal: React.FC<AdminStudioModalProps> = ({
  language,
  projects,
  initialTab,
  initialCardId,
  catalogue,
  fepLessons,
  uploadedImages,
  fullState,
  onClose,
  onSaveOverride,
  onUploadImage,
  onRemoveImage,
  onSaveFepLesson,
  onAddCard,
  onAddProject,
  onImportState,
  onResetAll,
}) => {
  const copy = UI_COPY[language];
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [selectedId, setSelectedId] = useState<string>(initialCardId ?? catalogue[0]?.id ?? 'wap-01');
  const [feedback, setFeedback] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const importInputRef = useRef<HTMLInputElement>(null);

  const activeCard = catalogue.find((c) => c.id === selectedId) ?? catalogue[0];

  // Controlled edit fields synced when card selection changes
  const [editTitleEn, setEditTitleEn] = useState(activeCard.title.en);
  const [editTitleKm, setEditTitleKm] = useState(activeCard.title.km);
  const [editWhatEn, setEditWhatEn] = useState(activeCard.whatToCapture.en);
  const [editWhatKm, setEditWhatKm] = useState(activeCard.whatToCapture.km);
  const [editWhyEn, setEditWhyEn] = useState(activeCard.whyItMatters.en);
  const [editWhyKm, setEditWhyKm] = useState(activeCard.whyItMatters.km);
  const [editAngleEn, setEditAngleEn] = useState(activeCard.cameraAngle.en);
  const [editAngleKm, setEditAngleKm] = useState(activeCard.cameraAngle.km);
  const [editTipsEn, setEditTipsEn] = useState(activeCard.tips.en);
  const [editTipsKm, setEditTipsKm] = useState(activeCard.tips.km);
  const [editConsentEn, setEditConsentEn] = useState(activeCard.consentGuidance.en);
  const [editConsentKm, setEditConsentKm] = useState(activeCard.consentGuidance.km);
  const [editOrientation, setEditOrientation] = useState<Orientation>(activeCard.orientation);
  const [editCategory, setEditCategory] = useState<ShotCategory>(activeCard.shotCategory);
  const [editChecklistText, setEditChecklistText] = useState(
    activeCard.checklist.map((item) => item.en).join('\n')
  );

  const syncFormToCard = (card: EffectivePhotoReference) => {
    setSelectedId(card.id);
    setEditTitleEn(card.title.en);
    setEditTitleKm(card.title.km);
    setEditWhatEn(card.whatToCapture.en);
    setEditWhatKm(card.whatToCapture.km);
    setEditWhyEn(card.whyItMatters.en);
    setEditWhyKm(card.whyItMatters.km);
    setEditAngleEn(card.cameraAngle.en);
    setEditAngleKm(card.cameraAngle.km);
    setEditTipsEn(card.tips.en);
    setEditTipsKm(card.tips.km);
    setEditConsentEn(card.consentGuidance.en);
    setEditConsentKm(card.consentGuidance.km);
    setEditOrientation(card.orientation);
    setEditCategory(card.shotCategory);
    setEditChecklistText(card.checklist.map((i) => i.en).join('\n'));
    setFeedback('');
    setErrorMsg('');
  };

  // Add new card form state
  const [newProject, setNewProject] = useState<ProjectId>(projects[0]?.id ?? 'WAP');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newTitleKm, setNewTitleKm] = useState('');
  const [newWhatEn, setNewWhatEn] = useState('');
  const [newWhatKm, setNewWhatKm] = useState('');
  const [newCategory, setNewCategory] = useState<ShotCategory>('Activity');
  const [newOrientation, setNewOrientation] = useState<Orientation>('landscape');

  // New project gallery form state
  const [newProjectCode, setNewProjectCode] = useState('');
  const [newProjectNameEn, setNewProjectNameEn] = useState('');
  const [newProjectNameKm, setNewProjectNameKm] = useState('');
  const [newProjectSummaryEn, setNewProjectSummaryEn] = useState('');
  const [newProjectSummaryKm, setNewProjectSummaryKm] = useState('');

  const notify = (msg: string) => {
    setFeedback(msg);
    setErrorMsg('');
    window.setTimeout(() => setFeedback(''), 2600);
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitleEn.trim()) {
      setErrorMsg('Please enter an English activity title.');
      return;
    }
    const existingOv = fullState.overrides[activeCard.id] ?? {};
    const checklistLines = editChecklistText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((enLine, idx) => ({
        en: enLine,
        km: activeCard.checklist[idx]?.km ?? enLine,
      }));

    onSaveOverride(activeCard.id, {
      ...existingOv,
      title: { en: editTitleEn.trim(), km: editTitleKm.trim() || editTitleEn.trim() },
      whatToCapture: { en: editWhatEn.trim(), km: editWhatKm.trim() || editWhatEn.trim() },
      whyItMatters: { en: editWhyEn.trim(), km: editWhyKm.trim() || editWhyEn.trim() },
      cameraAngle: { en: editAngleEn.trim(), km: editAngleKm.trim() || editAngleEn.trim() },
      tips: { en: editTipsEn.trim(), km: editTipsKm.trim() || editTipsEn.trim() },
      consentGuidance: {
        en: editConsentEn.trim(),
        km: editConsentKm.trim() || editConsentEn.trim(),
      },
      orientation: editOrientation,
      shotCategory: editCategory,
      checklist: checklistLines.length > 0 ? checklistLines : activeCard.checklist,
    });
    notify(copy.adminSavedToast);
  };

  const handleCardImageUpload = async (file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      const key = `card-${activeCard.id}`;
      await onUploadImage(key, dataUrl);
      const existingOv = fullState.overrides[activeCard.id] ?? {};
      onSaveOverride(activeCard.id, { ...existingOv, customImageKey: key });
      notify(copy.adminSavedToast);
    } catch {
      setErrorMsg('Could not process image file. Please choose a valid JPG, PNG, or WebP.');
    }
  };

  const handleLessonImageUpload = async (lessonNumber: number, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      const key = `fep-lesson-${lessonNumber}`;
      await onUploadImage(key, dataUrl);
      const existing = fepLessons[lessonNumber];
      onSaveFepLesson({
        lessonNumber,
        title: existing?.title ?? {
          en: `Lesson ${lessonNumber} reference`,
          km: `រូបភាពគំរូមេរៀនទី ${lessonNumber}`,
        },
        focusNote: existing?.focusNote ?? {
          en: '',
          km: '',
        },
        customImageKey: key,
      });
      notify(copy.adminSavedToast);
    } catch {
      setErrorMsg('Could not process image file.');
    }
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitleEn.trim() || !newWhatEn.trim()) {
      setErrorMsg('Please enter both an activity title and what to capture.');
      return;
    }
    const order = getNextOrderForProject(catalogue, newProject);
    const id = `${newProject.toLowerCase()}-custom-${Date.now()}`;
    const card: PhotoReference = {
      id,
      projectId: newProject,
      order,
      title: { en: newTitleEn.trim(), km: newTitleKm.trim() || newTitleEn.trim() },
      whatToCapture: { en: newWhatEn.trim(), km: newWhatKm.trim() || newWhatEn.trim() },
      whyItMatters: {
        en: 'Added by a guide administrator to expand the visual training catalogue.',
        km: 'បន្ថែមដោយអ្នកគ្រប់គ្រងមគ្គុទ្ទេសក៍ ដើម្បីពង្រីកបណ្ណាល័យរូបភាពគំរូ។',
      },
      cameraAngle: { en: 'Eye-level medium shot', km: 'ប្លង់មធ្យមស្មើភ្នែក' },
      orientation: newOrientation,
      shotCategory: newCategory,
      tips: {
        en: 'Use natural daylight and keep framing calm and dignified.',
        km: 'ប្រើពន្លឺធម្មជាតិ និងរក្សាប្លង់ឱ្យថ្លៃថ្នូរ។',
      },
      consentGuidance: {
        en: 'Obtain informed consent before photographing participants.',
        km: 'សុំការយល់ព្រមមុនថតអ្នកចូលរួម។',
      },
      checklist: [
        { en: 'Natural interaction', km: 'ទំនាក់ទំនងធម្មជាតិ' },
        { en: 'Clear subject', km: 'ប្រធានបទច្បាស់' },
        { en: 'Consent obtained', km: 'បានទទួលការយល់ព្រម' },
      ],
      motif: newProject === 'WAP' ? 'water_pump' : newProject === 'ACTS' ? 'classroom_desk' : newProject === 'FEP' ? 'family_circle' : newProject === 'THC' ? 'building_exterior' : newProject === 'CLD' ? 'prayer_circle' : 'team_group',
      variant: order + 5,
      isCustom: true,
    };
    onAddCard(card);
    setNewTitleEn('');
    setNewTitleKm('');
    setNewWhatEn('');
    setNewWhatKm('');
    notify(`Added ${card.title.en}`);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const id = newProjectCode.trim().toUpperCase().replace(/\s+/g, '-');
    const nameEn = newProjectNameEn.trim();
    if (!/^[A-Z0-9-]{2,16}$/.test(id)) {
      setErrorMsg('Use a unique project code with 2–16 letters, numbers, or hyphens.');
      return;
    }
    if (projects.some((project) => project.id.toUpperCase() === id)) {
      setErrorMsg(`The project code ${id} is already in use.`);
      return;
    }
    if (!nameEn) {
      setErrorMsg('Please enter the project name in English.');
      return;
    }

    const palette = [
      ['#167D91', '#EAF1F2'],
      ['#102B3F', '#EAF1F2'],
      ['#2C8C7C', '#EBF7F5'],
      ['#B68324', '#FDF8EC'],
      ['#1E6B8C', '#E6F4F6'],
    ][projects.length % 5];
    const summaryEn = newProjectSummaryEn.trim() || `Reference photography guidance for ${nameEn}.`;
    const summaryKm = newProjectSummaryKm.trim() || summaryEn;
    const project: ProjectMeta = {
      id,
      shortName: id,
      name: { en: nameEn, km: newProjectNameKm.trim() || nameEn },
      summary: { en: summaryEn, km: summaryKm },
      coverAlt: { en: `${nameEn} reference gallery`, km: newProjectNameKm.trim() || nameEn },
      accentHex: palette[0],
      mutedBgHex: palette[1],
      leadReferenceId: '',
    };
    onAddProject(project);
    setNewProject(id);
    setNewProjectCode('');
    setNewProjectNameEn('');
    setNewProjectNameKm('');
    setNewProjectSummaryEn('');
    setNewProjectSummaryKm('');
    notify(`Created ${nameEn}. You can now add its reference cards.`);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(fullState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ngo-photography-media-guide-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file?: File) => {
    if (!file) return;
    const text = await file.text();
    const res = parseImportedState(text);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    onImportState(res.state);
    notify('Backup imported successfully.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.adminTitle}
      className="no-print animate-modal-backdrop fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-modal-panel glass-modal rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-[#D4E1E4] bg-[#F4F7F5]/75 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[#102B3F]">
            {copy.adminTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 -mr-2 text-[#536773] hover:text-[#102B3F] hover:bg-[#EAF1F2] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-[#D4E1E4] bg-[#F4F7F5]/45 flex items-center gap-6 overflow-x-auto">
          {(
            [
              ['edit', copy.adminTabEdit],
              ['lessons', copy.adminTabLessons],
              ['add', copy.adminTabAdd],
              ['projects', language === 'km' ? 'គម្រោង' : 'Projects'],
              ['backup', copy.adminTabBackup],
            ] as Array<[AdminTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setErrorMsg('');
                setFeedback('');
              }}
              className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === id
                  ? 'border-[#167D91] text-[#167D91]'
                  : 'border-transparent text-[#536773] hover:text-[#102B3F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Feedback banners */}
        {(feedback || errorMsg) && (
          <div
            className={`px-6 py-2.5 text-xs font-medium ${
              errorMsg
                ? 'bg-[#FDF1EF] text-[#A94438]'
                : 'bg-[#E6F4F6] text-[#167D91]'
            }`}
          >
            {errorMsg || feedback}
          </div>
        )}

        {/* Content body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {tab === 'edit' && (
            <form onSubmit={handleSaveCard} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#536773]">
                  {copy.adminSelectCard}
                </label>
                <select
                  value={selectedId}
                  onChange={(e) => {
                    const next = catalogue.find((c) => c.id === e.target.value);
                    if (next) syncFormToCard(next);
                  }}
                  className="glass-input w-full px-3 py-2.5 text-sm text-[#18303D] rounded-lg"
                >
                  {catalogue.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.projectId} {String(c.order).padStart(2, '0')}] {c.title.en}
                    </option>
                  ))}
                </select>
              </div>

              {/* Photo replacement box */}
              <div className="glass-panel rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#102B3F]">
                    {activeCard.imageSource === 'uploaded'
                      ? copy.uploadedPhotoBadge
                      : activeCard.imageSource === 'bundled'
                        ? copy.referencePhotoBadge
                        : copy.blueprintBadge}
                  </p>
                  <p className="text-xs text-[#536773]">{copy.adminUploadHint}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="glass-btn-primary px-3.5 py-2 text-xs font-medium bg-[#167D91] text-white rounded-lg hover:bg-[#106374] inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{copy.adminUploadPhoto}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleCardImageUpload(e.target.files?.[0])}
                    />
                  </label>
                  {fullState.overrides[activeCard.id]?.customImageKey && (
                    <button
                      type="button"
                      onClick={() => {
                        const key = fullState.overrides[activeCard.id]?.customImageKey;
                        if (key) {
                          void onRemoveImage(key, activeCard.id);
                        }
                      }}
                      className="glass-btn px-3 py-2 text-xs font-medium text-[#A94438] rounded-lg hover:bg-[#FDF1EF] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{copy.adminRemovePhoto}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminTitleEn}</span>
                  <input
                    value={editTitleEn}
                    onChange={(e) => setEditTitleEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminTitleKm}</span>
                  <input
                    value={editTitleKm}
                    onChange={(e) => setEditTitleKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminCategory}</span>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as ShotCategory)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {SHOT_CATEGORY_LABELS[c][language]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.orientationLabel}</span>
                  <select
                    value={editOrientation}
                    onChange={(e) => setEditOrientation(e.target.value as Orientation)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  >
                    <option value="landscape">{copy.orientationLandscape}</option>
                    <option value="portrait">{copy.orientationPortrait}</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminWhatEn}</span>
                  <textarea
                    rows={3}
                    value={editWhatEn}
                    onChange={(e) => setEditWhatEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminWhatKm}</span>
                  <textarea
                    rows={3}
                    value={editWhatKm}
                    onChange={(e) => setEditWhatKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminWhyEn}</span>
                  <textarea
                    rows={2}
                    value={editWhyEn}
                    onChange={(e) => setEditWhyEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminWhyKm}</span>
                  <textarea
                    rows={2}
                    value={editWhyKm}
                    onChange={(e) => setEditWhyKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminAngleEn}</span>
                  <input
                    value={editAngleEn}
                    onChange={(e) => setEditAngleEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminAngleKm}</span>
                  <input
                    value={editAngleKm}
                    onChange={(e) => setEditAngleKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminTipsEn}</span>
                  <textarea
                    rows={2}
                    value={editTipsEn}
                    onChange={(e) => setEditTipsEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminTipsKm}</span>
                  <textarea
                    rows={2}
                    value={editTipsKm}
                    onChange={(e) => setEditTipsKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminConsentEn}</span>
                  <textarea
                    rows={2}
                    value={editConsentEn}
                    onChange={(e) => setEditConsentEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminConsentKm}</span>
                  <textarea
                    rows={2}
                    value={editConsentKm}
                    onChange={(e) => setEditConsentKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-medium text-[#536773]">
                <span>{copy.adminChecklistLabel}</span>
                <textarea
                  rows={3}
                  value={editChecklistText}
                  onChange={(e) => setEditChecklistText(e.target.value)}
                  className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                />
              </label>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="glass-btn-primary px-5 py-2.5 text-sm font-medium bg-[#167D91] text-white rounded-lg hover:bg-[#106374] cursor-pointer"
                >
                  {copy.adminSaveChanges}
                </button>
              </div>
            </form>
          )}

          {tab === 'lessons' && (
            <div className="space-y-5">
              <p className="text-sm text-[#536773] leading-relaxed">
                {copy.adminLessonsNote}
              </p>

              <div className="space-y-4">
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((num) => {
                  const cfg = fepLessons[num];
                  const hasPhoto = Boolean(
                    cfg?.customImageKey && uploadedImages[cfg.customImageKey]
                  );

                  return (
                    <div
                      key={num}
                      className="glass-panel rounded-xl p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium text-[#2D7E74]">
                          FEP Lesson {String(num).padStart(2, '0')}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="glass-btn px-3 py-1.5 text-xs font-medium rounded-lg hover:bg-[#EAF1F2] inline-flex items-center gap-1.5 cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {hasPhoto
                                ? language === 'km'
                                  ? 'ប្ដូររូបភាព'
                                  : 'Replace image'
                                : copy.adminUploadPhoto}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) =>
                                handleLessonImageUpload(num, e.target.files?.[0])
                              }
                            />
                          </label>
                          {hasPhoto && cfg?.customImageKey && (
                            <button
                              type="button"
                              onClick={() =>
                                void onRemoveImage(cfg.customImageKey!, undefined, num)
                              }
                              className="px-2.5 py-1.5 text-xs text-[#A94438] hover:bg-[#FDF1EF] rounded cursor-pointer"
                            >
                              {language === 'km' ? 'ដកចេញ' : 'Remove'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder={copy.adminLessonTitleEn}
                          value={cfg?.title?.en ?? ''}
                          onChange={(e) =>
                            onSaveFepLesson({
                              lessonNumber: num,
                              title: {
                                en: e.target.value,
                                km: cfg?.title?.km ?? '',
                              },
                              focusNote: cfg?.focusNote ?? { en: '', km: '' },
                              customImageKey: cfg?.customImageKey,
                            })
                          }
                          className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder={copy.adminLessonTitleKm}
                          value={cfg?.title?.km ?? ''}
                          onChange={(e) =>
                            onSaveFepLesson({
                              lessonNumber: num,
                              title: {
                                en: cfg?.title?.en ?? '',
                                km: e.target.value,
                              },
                              focusNote: cfg?.focusNote ?? { en: '', km: '' },
                              customImageKey: cfg?.customImageKey,
                            })
                          }
                          className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder={copy.adminLessonFocusEn}
                          value={cfg?.focusNote?.en ?? ''}
                          onChange={(e) =>
                            onSaveFepLesson({
                              lessonNumber: num,
                              title: cfg?.title ?? {
                                en: `Lesson ${num} reference`,
                                km: `រូបភាពគំរូមេរៀនទី ${num}`,
                              },
                              focusNote: {
                                en: e.target.value,
                                km: cfg?.focusNote?.km ?? '',
                              },
                              customImageKey: cfg?.customImageKey,
                            })
                          }
                          className="glass-input w-full px-3 py-2 text-xs text-[#18303D] rounded-lg"
                        />
                        <input
                          type="text"
                          placeholder={copy.adminLessonFocusKm}
                          value={cfg?.focusNote?.km ?? ''}
                          onChange={(e) =>
                            onSaveFepLesson({
                              lessonNumber: num,
                              title: cfg?.title ?? {
                                en: `Lesson ${num} reference`,
                                km: `រូបភាពគំរូមេរៀនទី ${num}`,
                              },
                              focusNote: {
                                en: cfg?.focusNote?.en ?? '',
                                km: e.target.value,
                              },
                              customImageKey: cfg?.customImageKey,
                            })
                          }
                          className="glass-input w-full px-3 py-2 text-xs text-[#18303D] rounded-lg"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'add' && (
            <form onSubmit={handleCreateCard} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminProject}</span>
                  <select
                    value={newProject}
                    onChange={(e) => setNewProject(e.target.value as ProjectId)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.shortName} — {p.name[language]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminCategory}</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ShotCategory)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {SHOT_CATEGORY_LABELS[c][language]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.orientationLabel}</span>
                  <select
                    value={newOrientation}
                    onChange={(e) => setNewOrientation(e.target.value as Orientation)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  >
                    <option value="landscape">{copy.orientationLandscape}</option>
                    <option value="portrait">{copy.orientationPortrait}</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminTitleEn}</span>
                  <input
                    required
                    value={newTitleEn}
                    onChange={(e) => setNewTitleEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminTitleKm}</span>
                  <input
                    value={newTitleKm}
                    onChange={(e) => setNewTitleKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminWhatEn}</span>
                  <textarea
                    required
                    rows={3}
                    value={newWhatEn}
                    onChange={(e) => setNewWhatEn(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#536773]">
                  <span>{copy.adminWhatKm}</span>
                  <textarea
                    rows={3}
                    value={newWhatKm}
                    onChange={(e) => setNewWhatKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="glass-btn-primary px-5 py-2.5 text-sm font-medium bg-[#167D91] text-white rounded-lg hover:bg-[#106374] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{copy.adminAddCardBtn}</span>
                </button>
              </div>
            </form>
          )}

          {tab === 'projects' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#102B3F]">
                  {language === 'km' ? 'បង្កើតគម្រោងថ្មី' : 'Create a project gallery'}
                </h3>
                <p className="text-sm text-[#536773] leading-relaxed">
                  {language === 'km'
                    ? 'គម្រោងថ្មីនឹងបង្ហាញនៅក្នុងផ្ទាំងបណ្ណាល័យ និងផ្ទាំងដើមភ្លាមៗ។ បន្ទាប់មកសូមប្រើ «បន្ថែមកាត» ដើម្បីបង្កើតបញ្ជីរូបភាពគំរូ ហើយថត Google Drive របស់វានឹងត្រូវបង្កើតនៅពេលអ្នករក្សាទុករូបភាពលើកដំបូង។'
                    : 'A new project appears in the library and dashboard right away. Use “Add Card” to build its photo list, and its Google Drive folder will be created on your first upload.'}
                </p>
              </div>

              <form onSubmit={handleCreateProject} className="glass-panel space-y-4 rounded-xl p-4 sm:p-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="space-y-1 text-xs font-medium text-[#536773]">
                    <span>{language === 'km' ? 'កូដគម្រោង' : 'Project code'}</span>
                    <input
                      required
                      maxLength={16}
                      value={newProjectCode}
                      onChange={(e) => setNewProjectCode(e.target.value.toUpperCase())}
                      placeholder="HEALTH"
                      className="glass-input w-full px-3 py-2 text-sm uppercase text-[#18303D] rounded-lg"
                    />
                    <span className="block text-[10px] font-normal text-[#647782]">
                      {language === 'km' ? 'អក្សរ លេខ ឬសញ្ញាដក ២–១៦ តួ' : '2–16 letters, numbers, or hyphens'}
                    </span>
                  </label>
                  <label className="sm:col-span-2 space-y-1 text-xs font-medium text-[#536773]">
                    <span>{language === 'km' ? 'ឈ្មោះគម្រោង (អង់គ្លេស)' : 'Project name (English)'}</span>
                    <input
                      required
                      value={newProjectNameEn}
                      onChange={(e) => setNewProjectNameEn(e.target.value)}
                      placeholder="Health and Nutrition Project"
                      className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1 text-xs font-medium text-[#536773]">
                    <span>{language === 'km' ? 'ឈ្មោះគម្រោង (ខ្មែរ — ស្រេចចិត្ត)' : 'Project name (Khmer, optional)'}</span>
                    <input
                      value={newProjectNameKm}
                      onChange={(e) => setNewProjectNameKm(e.target.value)}
                      className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-[#536773]">
                    <span>{language === 'km' ? 'ការពិពណ៌នាសង្ខេប (អង់គ្លេស — ស្រេចចិត្ត)' : 'Short description (English, optional)'}</span>
                    <input
                      value={newProjectSummaryEn}
                      onChange={(e) => setNewProjectSummaryEn(e.target.value)}
                      placeholder="What photos this project needs"
                      className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                    />
                  </label>
                </div>
                <label className="block space-y-1 text-xs font-medium text-[#536773]">
                  <span>{language === 'km' ? 'ការពិពណ៌នាសង្ខេប (ខ្មែរ — ស្រេចចិត្ត)' : 'Short description (Khmer, optional)'}</span>
                  <input
                    value={newProjectSummaryKm}
                    onChange={(e) => setNewProjectSummaryKm(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-sm text-[#18303D] rounded-lg"
                  />
                </label>
                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    className="glass-btn-primary px-5 py-2.5 text-sm font-medium bg-[#167D91] text-white rounded-lg hover:bg-[#106374] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{language === 'km' ? 'បង្កើតគម្រោង' : 'Create project'}</span>
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#536773] uppercase tracking-wide">
                  {language === 'km' ? 'គម្រោងដែលមានស្រាប់' : 'Current project galleries'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {projects.map((project) => (
                    <div key={project.id} className="glass-panel rounded-xl px-3.5 py-3">
                      <p className="text-sm font-semibold text-[#102B3F]">{project.name[language]}</p>
                      <p className="mt-0.5 text-xs font-mono text-[#536773]">{project.shortName}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'backup' && (
            <div className="space-y-5">
              <p className="text-sm text-[#536773] leading-relaxed">{copy.adminBackupNote}</p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExport}
                  className="glass-btn-primary px-4 py-2.5 text-sm font-medium bg-[#167D91] text-white rounded-lg hover:bg-[#106374] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{copy.adminExportBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="glass-btn px-4 py-2.5 text-sm font-medium text-[#18303D] rounded-lg hover:bg-[#EAF1F2] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>{copy.adminImportBtn}</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  className="sr-only"
                  onChange={(e) => void handleImportFile(e.target.files?.[0])}
                />

                <button
                  type="button"
                  onClick={() => {
                    void onResetAll();
                    notify('Reset complete.');
                  }}
                  className="glass-btn px-4 py-2.5 text-sm font-medium text-[#A94438] bg-[#FDF1EF] border border-[#EBC8C2] rounded-lg hover:bg-[#F5DFDA] inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{copy.adminResetAllBtn}</span>
                </button>
              </div>

              <div className="glass-panel rounded-xl p-4 text-xs text-[#536773] leading-relaxed">
                {copy.adminIsolationNote}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
