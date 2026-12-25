export type Language = 'en' | 'km';

/**
 * Project codes are owner-defined. The six original project codes are still
 * supplied by the built-in catalogue, while newly created galleries can use
 * their own short, unique code.
 */
export type ProjectId = string;

export type ShotCategory =
  | 'Context'
  | 'Activity'
  | 'Action'
  | 'Participation'
  | 'Detail'
  | 'Result'
  | 'Impact'
  | 'Portrait';

export type Orientation = 'landscape' | 'portrait';

export type SceneMotif =
  | 'village_overview'
  | 'water_source'
  | 'water_pump'
  | 'drilling_rig'
  | 'interview_pair'
  | 'leader_meeting'
  | 'hands_sample'
  | 'survey_tripod'
  | 'hygiene_demo'
  | 'school_exterior'
  | 'classroom_desk'
  | 'backpack_flatlay'
  | 'walking_path'
  | 'reading_book'
  | 'parent_workshop'
  | 'home_visit'
  | 'celebration_group'
  | 'lesson_board'
  | 'family_circle'
  | 'practical_demo'
  | 'building_exterior'
  | 'reception_desk'
  | 'guest_room'
  | 'conference_hall'
  | 'kitchen_meal'
  | 'maintenance_work'
  | 'church_exterior'
  | 'prayer_circle'
  | 'mentoring_pair'
  | 'youth_activity'
  | 'office_desk'
  | 'staff_portrait'
  | 'stage_speaker'
  | 'team_group'
  | 'document_clipboard'
  | 'before_after';

export type ActiveView = 'dashboard' | 'library' | 'guide' | 'ethics' | 'admin';

export type StatusFilter = 'all' | 'covered' | 'remaining' | 'favorites' | 'has_photo' | 'needs_photo';

export interface BilingualText {
  en: string;
  km: string;
}

export interface ProjectMeta {
  id: ProjectId;
  shortName: string;
  name: BilingualText;
  summary: BilingualText;
  /** Optional dashboard cover. Owner-created projects use a clean colour cover until one is added. */
  coverImage?: string;
  coverAlt: BilingualText;
  accentHex: string;
  mutedBgHex: string;
  leadReferenceId: string;
}

export interface PhotoReference {
  id: string;
  projectId: ProjectId;
  order: number;
  title: BilingualText;
  whatToCapture: BilingualText;
  whyItMatters: BilingualText;
  cameraAngle: BilingualText;
  orientation: Orientation;
  shotCategory: ShotCategory;
  tips: BilingualText;
  consentGuidance: BilingualText;
  checklist: BilingualText[];
  motif: SceneMotif;
  /** Real bundled documentary reference photo (unique per card, never duplicated) */
  bundledImage?: string;
  /** True if this card represents one of the 12 configurable FEP lessons */
  fepLessonNumber?: number;
  /** Visual framing variation seed for bespoke composition diagrams */
  variant: number;
  /** True if added by an administrator */
  isCustom?: boolean;
}

export interface PhotoOverride {
  title?: BilingualText;
  whatToCapture?: BilingualText;
  whyItMatters?: BilingualText;
  cameraAngle?: BilingualText;
  orientation?: Orientation;
  shotCategory?: ShotCategory;
  tips?: BilingualText;
  consentGuidance?: BilingualText;
  checklist?: BilingualText[];
  /** Key in IndexedDB imageStore or verified data URL */
  customImageKey?: string;
}

export interface FepLessonConfig {
  lessonNumber: number;
  title: BilingualText;
  focusNote: BilingualText;
  customImageKey?: string;
}

export interface HubPersistedState {
  version: 1;
  language: Language;
  coveredIds: string[];
  favoriteIds: string[];
  checkedChecklistKeys: string[];
  consentChecks: string[];
  overrides: Record<string, PhotoOverride>;
  /** Owner-created project galleries, saved with the rest of the catalogue backup. */
  customProjects: ProjectMeta[];
  customCards: PhotoReference[];
  fepLessons: Record<number, FepLessonConfig>;
}

export interface CompositionGuideItem {
  id: string;
  title: BilingualText;
  description: BilingualText;
  whenToUse: BilingualText;
  cameraTip: BilingualText;
  orientation: Orientation;
  frameKind:
    | 'wide'
    | 'medium'
    | 'closeup'
    | 'env_portrait'
    | 'candid'
    | 'ots'
    | 'eye_level'
    | 'group'
    | 'action'
    | 'before_after'
    | 'impact'
    | 'orientations';
}

export interface GoodPoorComparison {
  id: string;
  topic: BilingualText;
  goodTitle: BilingualText;
  goodNote: BilingualText;
  poorTitle: BilingualText;
  poorNote: BilingualText;
  kind: 'framing' | 'lighting' | 'background' | 'focus';
}
