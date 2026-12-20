import {
  FepLessonConfig,
  HubPersistedState,
  Orientation,
  PhotoOverride,
  PhotoReference,
  ProjectId,
  ShotCategory,
  StatusFilter,
} from '../types/hub';

export const DEFAULT_PERSISTED_STATE: HubPersistedState = {
  version: 1,
  language: 'en',
  coveredIds: [],
  favoriteIds: [],
  checkedChecklistKeys: [],
  consentChecks: [],
  overrides: {},
  customCards: [],
  fepLessons: {},
};

export interface EffectivePhotoReference extends PhotoReference {
  resolvedImage?: string;
  imageSource: 'bundled' | 'uploaded' | 'blueprint';
  lessonConfigured?: boolean;
}

function resolveBundledImageUrl(imageUrl: string): string {
  if (!imageUrl.startsWith('/')) {
    return imageUrl;
  }
  return `${import.meta.env.BASE_URL}${imageUrl.slice(1)}`;
}

export function mergeCatalogue(
  baseCards: PhotoReference[],
  overrides: Record<string, PhotoOverride>,
  customCards: PhotoReference[],
  fepLessons: Record<number, FepLessonConfig>,
  uploadedImages: Record<string, string>
): EffectivePhotoReference[] {
  const combined = [...baseCards, ...customCards];

  return combined.map((card) => {
    const ov = overrides[card.id];
    const lessonCfg = card.fepLessonNumber ? fepLessons[card.fepLessonNumber] : undefined;

    const mergedTitle = ov?.title
      ? ov.title
      : lessonCfg?.title?.en
        ? lessonCfg.title
        : card.title;

    const mergedWhat = ov?.whatToCapture
      ? ov.whatToCapture
      : lessonCfg?.focusNote?.en
        ? lessonCfg.focusNote
        : card.whatToCapture;

    const uploadedKey = ov?.customImageKey ?? lessonCfg?.customImageKey;
    const uploadedUrl = uploadedKey ? uploadedImages[uploadedKey] : undefined;

    let resolvedImage: string | undefined;
    let imageSource: 'bundled' | 'uploaded' | 'blueprint' = 'blueprint';

    if (uploadedUrl) {
      resolvedImage = uploadedUrl;
      imageSource = 'uploaded';
    } else if (card.bundledImage) {
      resolvedImage = resolveBundledImageUrl(card.bundledImage);
      imageSource = 'bundled';
    }

    return {
      ...card,
      title: mergedTitle,
      whatToCapture: mergedWhat,
      whyItMatters: ov?.whyItMatters ?? card.whyItMatters,
      cameraAngle: ov?.cameraAngle ?? card.cameraAngle,
      orientation: ov?.orientation ?? card.orientation,
      shotCategory: ov?.shotCategory ?? card.shotCategory,
      tips: ov?.tips ?? card.tips,
      consentGuidance: ov?.consentGuidance ?? card.consentGuidance,
      checklist: ov?.checklist && ov.checklist.length > 0 ? ov.checklist : card.checklist,
      resolvedImage,
      imageSource,
      lessonConfigured: Boolean(
        lessonCfg && (lessonCfg.title?.en?.trim() || lessonCfg.customImageKey)
      ),
    };
  });
}

export interface CatalogueFilters {
  projectId: ProjectId | 'ALL';
  query: string;
  category: ShotCategory | 'ALL';
  orientation: Orientation | 'ALL';
  status: StatusFilter;
  coveredIds: Set<string>;
  favoriteIds: Set<string>;
}

export function filterCatalogue(
  cards: EffectivePhotoReference[],
  filters: CatalogueFilters
): EffectivePhotoReference[] {
  const q = filters.query.trim().toLowerCase();

  return cards
    .filter((card) => {
      if (filters.projectId !== 'ALL' && card.projectId !== filters.projectId) {
        return false;
      }
      if (filters.category !== 'ALL' && card.shotCategory !== filters.category) {
        return false;
      }
      if (filters.orientation !== 'ALL' && card.orientation !== filters.orientation) {
        return false;
      }
      if (filters.status === 'covered' && !filters.coveredIds.has(card.id)) {
        return false;
      }
      if (filters.status === 'remaining' && filters.coveredIds.has(card.id)) {
        return false;
      }
      if (filters.status === 'favorites' && !filters.favoriteIds.has(card.id)) {
        return false;
      }
      if (filters.status === 'has_photo' && card.imageSource === 'blueprint') {
        return false;
      }
      if (filters.status === 'needs_photo' && card.imageSource !== 'blueprint') {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [
        card.id,
        card.projectId,
        card.title.en,
        card.title.km,
        card.whatToCapture.en,
        card.whatToCapture.km,
        card.whyItMatters.en,
        card.cameraAngle.en,
        card.shotCategory,
        card.tips.en,
        card.orientation,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => {
      if (a.projectId === b.projectId) {
        return a.order - b.order;
      }
      return 0;
    });
}

export function calculateProgress(
  cards: EffectivePhotoReference[],
  coveredIds: Set<string>,
  projectId?: ProjectId
): { covered: number; total: number; percent: number } {
  const subset = projectId ? cards.filter((c) => c.projectId === projectId) : cards;
  const total = subset.length;
  const covered = subset.filter((c) => coveredIds.has(c.id)).length;
  const percent = total === 0 ? 0 : Math.round((covered / total) * 100);
  return { covered, total, percent };
}

export function toggleStringInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function parseImportedState(rawJson: string): {
  ok: true;
  state: HubPersistedState;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<HubPersistedState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return { ok: false, error: 'Unsupported backup format (expected version 1 JSON).' };
    }
    const language = parsed.language === 'km' ? 'km' : 'en';
    const coveredIds = Array.isArray(parsed.coveredIds)
      ? parsed.coveredIds.filter((x): x is string => typeof x === 'string')
      : [];
    const favoriteIds = Array.isArray(parsed.favoriteIds)
      ? parsed.favoriteIds.filter((x): x is string => typeof x === 'string')
      : [];
    const checkedChecklistKeys = Array.isArray(parsed.checkedChecklistKeys)
      ? parsed.checkedChecklistKeys.filter((x): x is string => typeof x === 'string')
      : [];
    const consentChecks = Array.isArray(parsed.consentChecks)
      ? parsed.consentChecks.filter((x): x is string => typeof x === 'string')
      : [];
    const overrides =
      parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {};
    const customCards = Array.isArray(parsed.customCards)
      ? parsed.customCards.filter(
          (c): c is PhotoReference =>
            Boolean(c && typeof c === 'object' && typeof c.id === 'string' && typeof c.projectId === 'string')
        )
      : [];
    const fepLessons =
      parsed.fepLessons && typeof parsed.fepLessons === 'object' ? parsed.fepLessons : {};

    return {
      ok: true,
      state: {
        version: 1,
        language,
        coveredIds,
        favoriteIds,
        checkedChecklistKeys,
        consentChecks,
        overrides,
        customCards,
        fepLessons,
      },
    };
  } catch {
    return { ok: false, error: 'File could not be parsed as valid JSON.' };
  }
}

export function getNextOrderForProject(cards: PhotoReference[], projectId: ProjectId): number {
  const max = cards
    .filter((c) => c.projectId === projectId)
    .reduce((acc, c) => (c.order > acc ? c.order : acc), 0);
  return max + 1;
}import {
  FepLessonConfig,
  HubPersistedState,
  Orientation,
  PhotoOverride,
  PhotoReference,
  ProjectId,
  ShotCategory,
  StatusFilter,
} from '../types/hub';

export const DEFAULT_PERSISTED_STATE: HubPersistedState = {
  version: 1,
  language: 'en',
  coveredIds: [],
  favoriteIds: [],
  checkedChecklistKeys: [],
  consentChecks: [],
  overrides: {},
  customCards: [],
  fepLessons: {},
};

export interface EffectivePhotoReference extends PhotoReference {
  resolvedImage?: string;
  imageSource: 'bundled' | 'uploaded' | 'blueprint';
  lessonConfigured?: boolean;
}

export function mergeCatalogue(
  baseCards: PhotoReference[],
  overrides: Record<string, PhotoOverride>,
  customCards: PhotoReference[],
  fepLessons: Record<number, FepLessonConfig>,
  uploadedImages: Record<string, string>
): EffectivePhotoReference[] {
  const combined = [...baseCards, ...customCards];

  return combined.map((card) => {
    const ov = overrides[card.id];
    const lessonCfg = card.fepLessonNumber ? fepLessons[card.fepLessonNumber] : undefined;

    const mergedTitle = ov?.title
      ? ov.title
      : lessonCfg?.title?.en
        ? lessonCfg.title
        : card.title;

    const mergedWhat = ov?.whatToCapture
      ? ov.whatToCapture
      : lessonCfg?.focusNote?.en
        ? lessonCfg.focusNote
        : card.whatToCapture;

    const uploadedKey = ov?.customImageKey ?? lessonCfg?.customImageKey;
    const uploadedUrl = uploadedKey ? uploadedImages[uploadedKey] : undefined;

    let resolvedImage: string | undefined;
    let imageSource: 'bundled' | 'uploaded' | 'blueprint' = 'blueprint';

    if (uploadedUrl) {
      resolvedImage = uploadedUrl;
      imageSource = 'uploaded';
    } else if (card.bundledImage) {
      resolvedImage = card.bundledImage;
      imageSource = 'bundled';
    }

    return {
      ...card,
      title: mergedTitle,
      whatToCapture: mergedWhat,
      whyItMatters: ov?.whyItMatters ?? card.whyItMatters,
      cameraAngle: ov?.cameraAngle ?? card.cameraAngle,
      orientation: ov?.orientation ?? card.orientation,
      shotCategory: ov?.shotCategory ?? card.shotCategory,
      tips: ov?.tips ?? card.tips,
      consentGuidance: ov?.consentGuidance ?? card.consentGuidance,
      checklist: ov?.checklist && ov.checklist.length > 0 ? ov.checklist : card.checklist,
      resolvedImage,
      imageSource,
      lessonConfigured: Boolean(
        lessonCfg && (lessonCfg.title?.en?.trim() || lessonCfg.customImageKey)
      ),
    };
  });
}

export interface CatalogueFilters {
  projectId: ProjectId | 'ALL';
  query: string;
  category: ShotCategory | 'ALL';
  orientation: Orientation | 'ALL';
  status: StatusFilter;
  coveredIds: Set<string>;
  favoriteIds: Set<string>;
}

export function filterCatalogue(
  cards: EffectivePhotoReference[],
  filters: CatalogueFilters
): EffectivePhotoReference[] {
  const q = filters.query.trim().toLowerCase();

  return cards
    .filter((card) => {
      if (filters.projectId !== 'ALL' && card.projectId !== filters.projectId) {
        return false;
      }
      if (filters.category !== 'ALL' && card.shotCategory !== filters.category) {
        return false;
      }
      if (filters.orientation !== 'ALL' && card.orientation !== filters.orientation) {
        return false;
      }
      if (filters.status === 'covered' && !filters.coveredIds.has(card.id)) {
        return false;
      }
      if (filters.status === 'remaining' && filters.coveredIds.has(card.id)) {
        return false;
      }
      if (filters.status === 'favorites' && !filters.favoriteIds.has(card.id)) {
        return false;
      }
      if (filters.status === 'has_photo' && card.imageSource === 'blueprint') {
        return false;
      }
      if (filters.status === 'needs_photo' && card.imageSource !== 'blueprint') {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [
        card.id,
        card.projectId,
        card.title.en,
        card.title.km,
        card.whatToCapture.en,
        card.whatToCapture.km,
        card.whyItMatters.en,
        card.cameraAngle.en,
        card.shotCategory,
        card.tips.en,
        card.orientation,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => {
      if (a.projectId === b.projectId) {
        return a.order - b.order;
      }
      return 0;
    });
}

export function calculateProgress(
  cards: EffectivePhotoReference[],
  coveredIds: Set<string>,
  projectId?: ProjectId
): { covered: number; total: number; percent: number } {
  const subset = projectId ? cards.filter((c) => c.projectId === projectId) : cards;
  const total = subset.length;
  const covered = subset.filter((c) => coveredIds.has(c.id)).length;
  const percent = total === 0 ? 0 : Math.round((covered / total) * 100);
  return { covered, total, percent };
}

export function toggleStringInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function parseImportedState(rawJson: string): {
  ok: true;
  state: HubPersistedState;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<HubPersistedState>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return { ok: false, error: 'Unsupported backup format (expected version 1 JSON).' };
    }
    const language = parsed.language === 'km' ? 'km' : 'en';
    const coveredIds = Array.isArray(parsed.coveredIds)
      ? parsed.coveredIds.filter((x): x is string => typeof x === 'string')
      : [];
    const favoriteIds = Array.isArray(parsed.favoriteIds)
      ? parsed.favoriteIds.filter((x): x is string => typeof x === 'string')
      : [];
    const checkedChecklistKeys = Array.isArray(parsed.checkedChecklistKeys)
      ? parsed.checkedChecklistKeys.filter((x): x is string => typeof x === 'string')
      : [];
    const consentChecks = Array.isArray(parsed.consentChecks)
      ? parsed.consentChecks.filter((x): x is string => typeof x === 'string')
      : [];
    const overrides =
      parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {};
    const customCards = Array.isArray(parsed.customCards)
      ? parsed.customCards.filter(
          (c): c is PhotoReference =>
            Boolean(c && typeof c === 'object' && typeof c.id === 'string' && typeof c.projectId === 'string')
        )
      : [];
    const fepLessons =
      parsed.fepLessons && typeof parsed.fepLessons === 'object' ? parsed.fepLessons : {};

    return {
      ok: true,
      state: {
        version: 1,
        language,
        coveredIds,
        favoriteIds,
        checkedChecklistKeys,
        consentChecks,
        overrides,
        customCards,
        fepLessons,
      },
    };
  } catch {
    return { ok: false, error: 'File could not be parsed as valid JSON.' };
  }
}

export function getNextOrderForProject(cards: PhotoReference[], projectId: ProjectId): number {
  const max = cards
    .filter((c) => c.projectId === projectId)
    .reduce((acc, c) => (c.order > acc ? c.order : acc), 0);
  return max + 1;
}
