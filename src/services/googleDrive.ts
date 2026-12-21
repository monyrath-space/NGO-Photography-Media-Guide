import { HubPersistedState, ProjectMeta } from '../types/hub';
import { PROJECTS } from '../data/projects';
import { EffectivePhotoReference, parseImportedState } from '../utils/catalogueLogic';
import {
  MANIFEST_FILE_NAME,
  getProjectFolderName,
  ROOT_FOLDER_NAME,
  buildPhotoFileName,
  escapeDriveQueryValue,
  isAllowedLocalImageUrl,
  isValidEmail,
} from '../utils/driveHelpers';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

export class DriveAuthError extends Error {
  constructor(message = 'Your Google Drive session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

export interface DriveFileMeta {
  id: string;
  name: string;
  mimeType?: string;
  webViewLink?: string;
  size?: string;
  modifiedTime?: string;
  appProperties?: Record<string, string>;
}

export interface DrivePermission {
  id: string;
  type: 'user' | 'group' | 'domain' | 'anyone';
  role: 'owner' | 'organizer' | 'fileOrganizer' | 'writer' | 'commenter' | 'reader';
  emailAddress?: string;
  displayName?: string;
}

export interface HubDriveFolders {
  root: DriveFileMeta;
  projects: Record<string, DriveFileMeta>;
}

async function driveFetch<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) {
    throw new DriveAuthError();
  }
  if (!response.ok) {
    let detail = `Google Drive request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error?.message) {
        detail = body.error.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

async function findSingleFolder(
  token: string,
  query: string
): Promise<DriveFileMeta | null> {
  const params = new URLSearchParams({
    q: `${query} and mimeType='${FOLDER_MIME}' and trashed=false`,
    fields: 'files(id,name,mimeType,webViewLink,appProperties)',
    pageSize: '5',
  });
  const data = await driveFetch<{ files: DriveFileMeta[] }>(
    `${DRIVE_API}/files?${params.toString()}`,
    token
  );
  return data.files[0] ?? null;
}

async function createFolder(
  token: string,
  name: string,
  parentId: string | null,
  appProperties: Record<string, string>
): Promise<DriveFileMeta> {
  const metadata: Record<string, unknown> = {
    name,
    mimeType: FOLDER_MIME,
    appProperties,
  };
  if (parentId) {
    metadata.parents = [parentId];
  }
  return driveFetch<DriveFileMeta>(
    `${DRIVE_API}/files?fields=id,name,mimeType,webViewLink,appProperties`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metadata),
    }
  );
}

/**
 * Finds the existing AOC Visual Photography Hub root folder created by this app,
 * or returns null without mutating Drive.
 */
export async function findRootFolder(token: string): Promise<DriveFileMeta | null> {
  const byProp = await findSingleFolder(
    token,
    `appProperties has { key='aocHubRoot' and value='true' }`
  );
  if (byProp) return byProp;
  return findSingleFolder(
    token,
    `name='${escapeDriveQueryValue(ROOT_FOLDER_NAME)}'`
  );
}

export async function findOrCreateRootFolder(token: string): Promise<DriveFileMeta> {
  const existing = await findRootFolder(token);
  if (existing) return existing;
  return createFolder(token, ROOT_FOLDER_NAME, null, { aocHubRoot: 'true' });
}

export async function listChildFolders(
  token: string,
  rootId: string,
  projects: ProjectMeta[] = PROJECTS
): Promise<Partial<Record<string, DriveFileMeta>>> {
  const params = new URLSearchParams({
    q: `'${escapeDriveQueryValue(rootId)}' in parents and mimeType='${FOLDER_MIME}' and trashed=false`,
    fields: 'files(id,name,mimeType,webViewLink,appProperties)',
    pageSize: '50',
  });
  const data = await driveFetch<{ files: DriveFileMeta[] }>(
    `${DRIVE_API}/files?${params.toString()}`,
    token
  );
  const map: Partial<Record<string, DriveFileMeta>> = {};
  for (const project of projects) {
    const targetName = getProjectFolderName(project);
    const match =
      data.files.find((f) => f.appProperties?.aocProjectId === project.id) ??
      data.files.find((f) => f.name === targetName);
    if (match) {
      map[project.id] = match;
    }
  }
  return map;
}

export async function findOrCreateProjectFolders(
  token: string,
  projects: ProjectMeta[] = PROJECTS
): Promise<HubDriveFolders> {
  const root = await findOrCreateRootFolder(token);
  const existing = await listChildFolders(token, root.id, projects);
  const folderMap: Record<string, DriveFileMeta> = {};

  for (const project of projects) {
    if (existing[project.id]) {
      folderMap[project.id] = existing[project.id]!;
    } else {
      folderMap[project.id] = await createFolder(
        token,
        getProjectFolderName(project),
        root.id,
        { aocProjectId: project.id }
      );
    }
  }
  return { root, projects: folderMap };
}

export async function listFilesInFolder(
  token: string,
  folderId: string
): Promise<DriveFileMeta[]> {
  const all: DriveFileMeta[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      q: `'${escapeDriveQueryValue(folderId)}' in parents and trashed=false`,
      fields: 'nextPageToken,files(id,name,mimeType,webViewLink,size,modifiedTime,appProperties)',
      pageSize: '100',
    });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }
    const data = await driveFetch<{ files: DriveFileMeta[]; nextPageToken?: string }>(
      `${DRIVE_API}/files?${params.toString()}`,
      token
    );
    all.push(...data.files);
    pageToken = data.nextPageToken;
  } while (pageToken);

  return all;
}

export async function listAllHubPhotoFiles(
  token: string,
  folders: Partial<Record<string, DriveFileMeta>>,
  projects: ProjectMeta[] = PROJECTS
): Promise<Record<string, DriveFileMeta>> {
  const byCardId: Record<string, DriveFileMeta> = {};
  for (const project of projects) {
    const folder = folders[project.id];
    if (!folder) continue;
    const files = await listFilesInFolder(token, folder.id);
    for (const file of files) {
      const cardId = file.appProperties?.aocCardId;
      if (cardId) {
        byCardId[cardId] = file;
      }
    }
  }
  return byCardId;
}

/**
 * Safely converts either a same-origin image path (/src/assets/...) or an image data URL
 * into a Blob for Google Drive multipart upload.
 */
async function imageSourceToBlob(src: string): Promise<Blob> {
  if (!isAllowedLocalImageUrl(src)) {
    throw new Error('Only bundled or uploaded local reference images can be uploaded to Drive.');
  }

  if (src.startsWith('data:image/')) {
    const commaIdx = src.indexOf(',');
    if (commaIdx === -1) {
      throw new Error('Invalid image data format.');
    }
    const header = src.slice(0, commaIdx);
    const mimeMatch = /^data:(image\/[a-zA-Z0-9.+-]+);base64$/.exec(header);
    if (!mimeMatch) {
      throw new Error('Unsupported image encoding.');
    }
    const binary = atob(src.slice(commaIdx + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeMatch[1] });
  }

  const res = await fetch(src);
  if (!res.ok) {
    throw new Error(`Could not read reference image (${res.status}).`);
  }
  return res.blob();
}

function buildMultipartBody(
  metadata: Record<string, unknown>,
  blob: Blob,
  boundary: string
): Blob {
  const metaPart =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${blob.type || 'image/jpeg'}\r\n\r\n`;
  const closing = `\r\n--${boundary}--`;
  return new Blob([metaPart, blob, closing], {
    type: `multipart/related; boundary=${boundary}`,
  });
}

export async function uploadReferencePhotoToDrive(
  token: string,
  params: {
    card: EffectivePhotoReference;
    projectShortName: string;
    folderId: string;
    existingFileId?: string;
  }
): Promise<DriveFileMeta> {
  const { card, projectShortName, folderId, existingFileId } = params;
  if (!card.resolvedImage) {
    throw new Error('This card does not have a photo yet.');
  }
  const blob = await imageSourceToBlob(card.resolvedImage);
  const mimeType = blob.type || 'image/jpeg';
  const fileName = buildPhotoFileName(projectShortName, card.order, card.title.en, mimeType);
  const boundary = `aoc_boundary_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const metadata: Record<string, unknown> = {
    name: fileName,
    appProperties: {
      aocCardId: card.id,
      aocProjectId: card.projectId,
    },
  };
  if (!existingFileId) {
    metadata.parents = [folderId];
  }

  const body = buildMultipartBody(metadata, blob, boundary);
  const endpoint = existingFileId
    ? `${DRIVE_UPLOAD_API}/files/${encodeURIComponent(existingFileId)}?uploadType=multipart&fields=id,name,mimeType,webViewLink,size,modifiedTime,appProperties`
    : `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,size,modifiedTime,appProperties`;

  return driveFetch<DriveFileMeta>(endpoint, token, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  });
}

export async function listFolderPermissions(
  token: string,
  folderId: string
): Promise<DrivePermission[]> {
  const data = await driveFetch<{ permissions: DrivePermission[] }>(
    `${DRIVE_API}/files/${encodeURIComponent(folderId)}/permissions?fields=permissions(id,type,role,emailAddress,displayName)`,
    token
  );
  return data.permissions ?? [];
}

/**
 * Enables or disables view-only link sharing ("Anyone with the link can view").
 * Always enforces role = 'reader'.
 */
export async function setAnyoneViewOnly(
  token: string,
  folderId: string,
  enabled: boolean
): Promise<DrivePermission[]> {
  const current = await listFolderPermissions(token, folderId);
  const anyonePerm = current.find((p) => p.type === 'anyone');

  if (enabled) {
    if (!anyonePerm) {
      await driveFetch<DrivePermission>(
        `${DRIVE_API}/files/${encodeURIComponent(folderId)}/permissions`,
        token,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'anyone', role: 'reader' }),
        }
      );
    } else if (anyonePerm.role !== 'reader') {
      await driveFetch<DrivePermission>(
        `${DRIVE_API}/files/${encodeURIComponent(folderId)}/permissions/${encodeURIComponent(anyonePerm.id)}`,
        token,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'reader' }),
        }
      );
    }
  } else if (anyonePerm) {
    await driveFetch<void>(
      `${DRIVE_API}/files/${encodeURIComponent(folderId)}/permissions/${encodeURIComponent(anyonePerm.id)}`,
      token,
      { method: 'DELETE' }
    );
  }

  return listFolderPermissions(token, folderId);
}

/**
 * Shares the root folder with a specific Google account in View-Only (reader) mode.
 */
export async function shareFolderViewOnlyWithEmail(
  token: string,
  folderId: string,
  email: string
): Promise<DrivePermission[]> {
  const trimmed = email.trim().toLowerCase();
  if (!isValidEmail(trimmed)) {
    throw new Error('Please enter a valid email address.');
  }
  await driveFetch<DrivePermission>(
    `${DRIVE_API}/files/${encodeURIComponent(folderId)}/permissions?sendNotificationEmail=true`,
    token,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'user',
        role: 'reader',
        emailAddress: trimmed,
      }),
    }
  );
  return listFolderPermissions(token, folderId);
}

export async function removeFolderPermission(
  token: string,
  folderId: string,
  permissionId: string
): Promise<DrivePermission[]> {
  await driveFetch<void>(
    `${DRIVE_API}/files/${encodeURIComponent(folderId)}/permissions/${encodeURIComponent(permissionId)}`,
    token,
    { method: 'DELETE' }
  );
  return listFolderPermissions(token, folderId);
}

export async function saveManifestToDrive(
  token: string,
  rootId: string,
  state: HubPersistedState
): Promise<DriveFileMeta> {
  const files = await listFilesInFolder(token, rootId);
  const existing = files.find(
    (f) => f.appProperties?.aocManifest === 'true' || f.name === MANIFEST_FILE_NAME
  );

  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  });
  const boundary = `aoc_manifest_${Date.now()}`;
  const metadata: Record<string, unknown> = {
    name: MANIFEST_FILE_NAME,
    appProperties: { aocManifest: 'true' },
  };
  if (!existing) {
    metadata.parents = [rootId];
  }
  const body = buildMultipartBody(metadata, blob, boundary);
  const endpoint = existing
    ? `${DRIVE_UPLOAD_API}/files/${encodeURIComponent(existing.id)}?uploadType=multipart&fields=id,name,webViewLink,modifiedTime`
    : `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,webViewLink,modifiedTime`;

  return driveFetch<DriveFileMeta>(endpoint, token, {
    method: existing ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  });
}

export async function loadManifestFromDrive(
  token: string,
  rootId: string
): Promise<HubPersistedState | null> {
  const files = await listFilesInFolder(token, rootId);
  const existing = files.find(
    (f) => f.appProperties?.aocManifest === 'true' || f.name === MANIFEST_FILE_NAME
  );
  if (!existing) return null;

  const res = await fetch(
    `${DRIVE_API}/files/${encodeURIComponent(existing.id)}?alt=media`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (res.status === 401) {
    throw new DriveAuthError();
  }
  if (!res.ok) {
    throw new Error(`Could not load catalogue backup from Google Drive (${res.status}).`);
  }
  const text = await res.text();
  const parsed = parseImportedState(text);
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }
  return parsed.state;
}
