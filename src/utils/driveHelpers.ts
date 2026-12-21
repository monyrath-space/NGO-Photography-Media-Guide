import { ProjectId, ProjectMeta } from '../types/hub';

export const ROOT_FOLDER_NAME = 'NGO Photography and Media Guide';
export const MANIFEST_FILE_NAME = 'hub-manifest.json';

export const PROJECT_FOLDER_NAMES: Record<ProjectId, string> = {
  WAP: 'WAP — Water Access Project',
  ACTS: 'ACTS — Assisting Children to School',
  FEP: 'FEP — Family Empowerment Project',
  THC: 'THC — The Hope Center',
  CLD: 'CLD — Church and Leadership Development',
  TEAM: 'Team — Team and Organizational Activities',
};

/** Keeps the original Drive folder names stable and gives added projects a clear folder name. */
export function getProjectFolderName(project: Pick<ProjectMeta, 'id' | 'shortName' | 'name'>): string {
  return (
    PROJECT_FOLDER_NAMES[project.id] ??
    `${sanitizeDriveName(project.shortName, 28)} — ${sanitizeDriveName(project.name.en, 72)}`
  );
}

/**
 * Escapes backslashes and single quotes for Google Drive v3 query (`q=`) string literals.
 */
export function escapeDriveQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * Converts a display title into a clean, portable filename segment.
 */
export function sanitizeDriveName(raw: string, maxLength = 60): string {
  const cleaned = raw
    .replace(/[/\\:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const safe = cleaned.slice(0, maxLength).trim();
  return safe || 'Reference';
}

export function extensionFromMime(mimeType: string): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes('png')) return 'png';
  if (lower.includes('webp')) return 'webp';
  return 'jpg';
}

export function buildPhotoFileName(
  shortName: string,
  order: number,
  titleEn: string,
  mimeType = 'image/jpeg'
): string {
  const prefix = sanitizeDriveName(shortName, 16).replace(/\s+/g, '_').toUpperCase();
  const num = String(order).padStart(2, '0');
  const title = sanitizeDriveName(titleEn, 50).replace(/\s+/g, '_');
  const ext = extensionFromMime(mimeType);
  return `${prefix}_${num}_${title}.${ext}`;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

/**
 * Restricts outbound Google Drive links strictly to expected HTTPS Google hosts.
 */
export function isSafeDriveUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'drive.google.com' ||
        parsed.hostname === 'docs.google.com')
    );
  } catch {
    return false;
  }
}

export function isAllowedLocalImageUrl(src: string | null | undefined): boolean {
  if (!src) return false;
  if (src.startsWith('data:image/')) return true;
  if (src.startsWith('/') && !src.startsWith('//')) return true;
  return false;
}
