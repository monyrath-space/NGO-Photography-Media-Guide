import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  Folder,
  FolderSync,
  Globe,
  Loader2,
  Lock,
  RefreshCw,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { HubPersistedState, Language, ProjectId, ProjectMeta } from '../types/hub';
import { EffectivePhotoReference } from '../utils/catalogueLogic';
import {
  getProjectFolderName,
  ROOT_FOLDER_NAME,
  isSafeDriveUrl,
  isValidEmail,
} from '../utils/driveHelpers';
import {
  DriveAuthError,
  DriveFileMeta,
  DrivePermission,
  findOrCreateProjectFolders,
  findRootFolder,
  listAllHubPhotoFiles,
  listChildFolders,
  listFolderPermissions,
  loadManifestFromDrive,
  removeFolderPermission,
  saveManifestToDrive,
  setAnyoneViewOnly,
  shareFolderViewOnlyWithEmail,
  uploadReferencePhotoToDrive,
} from '../services/googleDrive';

interface GoogleDriveModalProps {
  language: Language;
  projects: ProjectMeta[];
  accessToken: string | null;
  canEdit: boolean;
  catalogue: EffectivePhotoReference[];
  selectedProject: ProjectId | 'ALL';
  fullState: HubPersistedState;
  minimized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onRestore: () => void;
  onReauth: () => void;
  onImportState: (state: HubPersistedState) => void;
}

type ConfirmAction =
  | { kind: 'sync'; scope: ProjectId | 'ALL'; overwrite: boolean; total: number; toUpload: number }
  | { kind: 'public_view'; enabled: boolean }
  | { kind: 'share_email'; email: string }
  | { kind: 'remove_permission'; permission: DrivePermission }
  | { kind: 'save_manifest' }
  | { kind: 'load_manifest' };

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({
  language,
  projects,
  accessToken,
  canEdit,
  catalogue,
  selectedProject,
  fullState,
  minimized,
  onClose,
  onMinimize,
  onRestore,
  onReauth,
  onImportState,
}) => {
  const isKm = language === 'km';

  const [loading, setLoading] = useState(true);
  const [authExpired, setAuthExpired] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [rootFolder, setRootFolder] = useState<DriveFileMeta | null>(null);
  const [projectFolders, setProjectFolders] = useState<Partial<Record<string, DriveFileMeta>>>({});
  const [driveFilesByCard, setDriveFilesByCard] = useState<Record<string, DriveFileMeta>>({});
  const [permissions, setPermissions] = useState<DrivePermission[]>([]);

  const [syncScope, setSyncScope] = useState<ProjectId | 'ALL'>(selectedProject);
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  const [isBusy, setIsBusy] = useState(false);
  const [syncProgress, setSyncProgress] = useState<{
    done: number;
    total: number;
    current: string;
    failed: string[];
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const refreshStatus = useCallback(async () => {
    if (!accessToken) {
      setAuthExpired(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setAuthExpired(false);
    try {
      const root = await findRootFolder(accessToken);
      setRootFolder(root);
      if (root) {
        const [children, perms] = await Promise.all([
          listChildFolders(accessToken, root.id, projects),
          listFolderPermissions(accessToken, root.id).catch(() => [] as DrivePermission[]),
        ]);
        setProjectFolders(children);
        setPermissions(perms);
        const byCard = await listAllHubPhotoFiles(accessToken, children, projects);
        setDriveFilesByCard(byCard);
      } else {
        setProjectFolders({});
        setPermissions([]);
        setDriveFilesByCard({});
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        setAuthExpired(true);
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Could not connect to Google Drive.');
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken, projects]);

  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((project) => [project.id, project])) as Record<string, ProjectMeta>,
    [projects]
  );

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !minimized) {
        if (isBusy) {
          onMinimize();
        } else if (confirmAction) {
          setConfirmAction(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmAction, isBusy, minimized, onClose, onMinimize]);

  const photosWithImage = useMemo(
    () => catalogue.filter((c) => Boolean(c.resolvedImage)),
    [catalogue]
  );

  const scopePhotos = useMemo(
    () =>
      syncScope === 'ALL'
        ? photosWithImage
        : photosWithImage.filter((c) => c.projectId === syncScope),
    [photosWithImage, syncScope]
  );

  const scopeUploadTargets = useMemo(
    () =>
      overwriteExisting
        ? scopePhotos
        : scopePhotos.filter((c) => !driveFilesByCard[c.id]),
    [scopePhotos, overwriteExisting, driveFilesByCard]
  );

  const anyonePerm = permissions.find((p) => p.type === 'anyone');
  const isAnyoneViewOnly = Boolean(anyonePerm);
  const sharedUserPerms = permissions.filter((p) => p.type === 'user' && p.role !== 'owner');

  const flashCopied = (key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flashCopied(key);
    } catch {
      setErrorMsg(isKm ? 'មិនអាចចម្លងតំណបានទេ។' : 'Could not copy link to clipboard.');
    }
  };

  const requestSync = () => {
    setErrorMsg('');
    setStatusMsg('');
    setConfirmAction({
      kind: 'sync',
      scope: syncScope,
      overwrite: overwriteExisting,
      total: scopePhotos.length,
      toUpload: scopeUploadTargets.length,
    });
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction || !accessToken || !canEdit) return;
    const action = confirmAction;
    setConfirmAction(null);
    setIsBusy(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      if (action.kind === 'sync') {
        const folders = await findOrCreateProjectFolders(accessToken, projects);
        setRootFolder(folders.root);
        setProjectFolders(folders.projects);

        const existingMap = await listAllHubPhotoFiles(accessToken, folders.projects, projects);
        const candidates =
          action.scope === 'ALL'
            ? photosWithImage
            : photosWithImage.filter((c) => c.projectId === action.scope);
        const targets = action.overwrite
          ? candidates
          : candidates.filter((c) => !existingMap[c.id]);

        const nextMap = { ...existingMap };
        const failed: string[] = [];

        setSyncProgress({ done: 0, total: targets.length, current: '', failed: [] });

        for (let i = 0; i < targets.length; i += 1) {
          const card = targets[i];
          const project = projectMap[card.projectId] ?? {
            shortName: card.projectId,
          };
          setSyncProgress({
            done: i,
            total: targets.length,
            current: `${project.shortName} ${String(card.order).padStart(2, '0')} — ${card.title.en}`,
            failed: [...failed],
          });

          try {
            const uploaded = await uploadReferencePhotoToDrive(accessToken, {
              card,
              projectShortName: project.shortName,
              folderId: folders.projects[card.projectId]?.id ?? '',
              existingFileId: action.overwrite ? existingMap[card.id]?.id : undefined,
            });
            nextMap[card.id] = uploaded;
          } catch (err) {
            if (err instanceof DriveAuthError) throw err;
            failed.push(`${project.shortName} ${String(card.order).padStart(2, '0')}`);
          }
        }

        setDriveFilesByCard(nextMap);
        setSyncProgress({
          done: targets.length,
          total: targets.length,
          current: '',
          failed,
        });

        const perms = await listFolderPermissions(accessToken, folders.root.id).catch(
          () => [] as DrivePermission[]
        );
        setPermissions(perms);

        if (failed.length === 0) {
          setStatusMsg(
            isKm
              ? `បានរក្សាទុករូបភាព ${targets.length} សន្លឹកទៅក្នុងថត Google Drive រួចរាល់។`
              : targets.length === 0
                ? 'All photos in this selection are already saved in Google Drive.'
                : `Saved ${targets.length} reference photo${targets.length === 1 ? '' : 's'} into Google Drive folders.`
          );
        } else {
          setErrorMsg(
            isKm
              ? `បរាជ័យ ${failed.length} សន្លឹក៖ ${failed.join(', ')}`
              : `${failed.length} photo(s) failed to upload: ${failed.join(', ')}`
          );
        }
      } else if (action.kind === 'public_view') {
        const root = rootFolder ?? (await findOrCreateProjectFolders(accessToken, projects)).root;
        setRootFolder(root);
        const updatedPerms = await setAnyoneViewOnly(
          accessToken,
          root.id,
          action.enabled
        );
        setPermissions(updatedPerms);
        setStatusMsg(
          action.enabled
            ? isKm
              ? 'បានបើកការចែករំលែកតំណមើលតែប៉ុណ្ណោះ។'
              : 'Anyone with the Drive link can now view (read-only).'
            : isKm
              ? 'បានបិទតំណចែករំលែកសាធារណៈ។'
              : 'Public view-only link has been removed.'
        );
      } else if (action.kind === 'share_email') {
        const root = rootFolder ?? (await findOrCreateProjectFolders(accessToken, projects)).root;
        setRootFolder(root);
        const updatedPerms = await shareFolderViewOnlyWithEmail(
          accessToken,
          root.id,
          action.email
        );
        setPermissions(updatedPerms);
        setShareEmail('');
        setStatusMsg(
          isKm
            ? `បានចែករំលែកសិទ្ធិមើលតែប៉ុណ្ណោះទៅកាន់ ${action.email}។`
            : `Shared view-only access with ${action.email}.`
        );
      } else if (action.kind === 'remove_permission') {
        if (!rootFolder) return;
        const updatedPerms = await removeFolderPermission(
          accessToken,
          rootFolder.id,
          action.permission.id
        );
        setPermissions(updatedPerms);
        setStatusMsg(
          isKm ? 'បានដកសិទ្ធិចែករំលែករួចរាល់។' : 'Removed sharing access.'
        );
      } else if (action.kind === 'save_manifest') {
        const folders = await findOrCreateProjectFolders(accessToken, projects);
        setRootFolder(folders.root);
        setProjectFolders(folders.projects);
        await saveManifestToDrive(accessToken, folders.root.id, fullState);
        setStatusMsg(
          isKm
            ? 'បានរក្សាទុកការបម្រុងទុក hub-manifest.json នៅ Google Drive។'
            : 'Saved catalogue backup (hub-manifest.json) to Google Drive.'
        );
      } else if (action.kind === 'load_manifest') {
        if (!rootFolder) return;
        const loaded = await loadManifestFromDrive(accessToken, rootFolder.id);
        if (!loaded) {
          setErrorMsg(
            isKm
              ? 'រកមិនឃើញឯកសារ hub-manifest.json នៅក្នុងថត Drive ទេ។'
              : 'No hub-manifest.json backup file was found in the Drive folder yet.'
          );
        } else {
          onImportState(loaded);
          setStatusMsg(
            isKm
              ? 'បានទាញយកការកែប្រែពី Google Drive រួចរាល់។'
              : 'Restored catalogue edits from Google Drive.'
          );
        }
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        setAuthExpired(true);
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Google Drive action failed.');
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleShareEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = shareEmail.trim().toLowerCase();
    if (!isValidEmail(cleaned)) {
      setErrorMsg(
        isKm ? 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។' : 'Please enter a valid email address.'
      );
      return;
    }
    setErrorMsg('');
    setConfirmAction({ kind: 'share_email', email: cleaned });
  };

  const totalSavedInDrive = Object.keys(driveFilesByCard).length;
  const appShareUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const rootShareUrl = isSafeDriveUrl(rootFolder?.webViewLink) ? rootFolder!.webViewLink! : '';

  if (minimized) {
    const percent = syncProgress && syncProgress.total > 0
      ? Math.round((syncProgress.done / syncProgress.total) * 100)
      : 0;

    return (
      <aside
        role="status"
        aria-live="polite"
        className="fixed bottom-4 right-4 z-40 w-[min(24rem,calc(100vw-2rem))] bg-white border border-[#CFE0E0] rounded-xl shadow-xl p-4"
      >
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onRestore}
            className="min-w-0 flex-1 text-left cursor-pointer"
            aria-label={isKm ? 'បើកបង្អួចផ្ទុកឡើងវិញ' : 'Reopen Google Drive upload'}
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#141413]">
              {isBusy ? (
                <Loader2 className="w-4 h-4 text-[#0F5C5C] animate-spin shrink-0" />
              ) : (
                <Check className="w-4 h-4 text-[#0F5C5C] shrink-0" />
              )}
              <span>
                {isBusy
                  ? isKm
                    ? 'កំពុងផ្ទុកឡើងទៅ Google Drive'
                    : 'Uploading to Google Drive'
                  : isKm
                    ? 'ការផ្ទុកឡើងបានបញ្ចប់'
                    : 'Google Drive upload complete'}
              </span>
            </div>
            {syncProgress && (
              <>
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#5A5851] tabular-nums">
                  <span>
                    {isKm
                      ? `${syncProgress.done} / ${syncProgress.total} រូបភាព`
                      : `${syncProgress.done} / ${syncProgress.total} photos`}
                  </span>
                  <span>{percent}%</span>
                </div>
                <div className="mt-1.5 h-1.5 bg-[#E4E2DC] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0F5C5C] transition-all duration-200"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                {syncProgress.current && (
                  <p className="mt-2 text-[11px] text-[#5A5851] truncate">{syncProgress.current}</p>
                )}
              </>
            )}
            <p className="mt-2 text-xs text-[#0F5C5C]">
              {isKm ? 'ចុចដើម្បីមើលព័ត៌មានលម្អិត' : 'Click to view details'}
            </p>
          </button>
          {!isBusy && (
            <button
              type="button"
              onClick={onClose}
              aria-label={isKm ? 'លាក់ស្ថានភាពផ្ទុកឡើង' : 'Dismiss upload status'}
              className="p-1 text-[#5A5851] hover:text-[#141413] hover:bg-[#F2F1EC] rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    );
  }

  const renderConfirmCopy = (action: ConfirmAction): { title: string; body: string; cta: string } => {
    if (action.kind === 'sync') {
      const targetName =
        action.scope === 'ALL'
          ? isKm
            ? `គម្រោងទាំង ${projects.length}`
            : `all ${projects.length} project folders`
          : getProjectFolderName(projectMap[action.scope] ?? {
              id: action.scope,
              shortName: action.scope,
              name: { en: action.scope, km: action.scope },
            });
      return {
        title: isKm ? 'បញ្ជាក់ការរក្សាទុកទៅ Google Drive' : 'Save reference photos to Google Drive?',
        body: isKm
          ? `នឹងបង្កើត/ប្រើថត "${ROOT_FOLDER_NAME}" និងបញ្ចូលរូបភាព ${action.toUpload} សន្លឹកទៅក្នុង ${targetName}${action.overwrite ? ' (សរសេរជាន់លើឯកសារចាស់)' : ''}។`
          : `This will create or reuse "${ROOT_FOLDER_NAME}" and upload ${action.toUpload} photo${action.toUpload === 1 ? '' : 's'} into ${targetName}${action.overwrite ? ' (replacing existing Drive copies)' : ' (skipping photos already saved)'}.`,
        cta: isKm ? 'បញ្ជាក់ការផ្ទុកឡើង' : 'Confirm upload',
      };
    }
    if (action.kind === 'public_view') {
      return action.enabled
        ? {
            title: isKm ? 'បើកតំណមើលតែប៉ុណ្ណោះ?' : 'Enable view-only link?',
            body: isKm
              ? 'អ្នកណាដែលមានតំណថត Google Drive នេះនឹងអាចមើល និងបើកមើលរូបភាពបានប៉ុន្តែមិនអាចកែប្រែ ឬលុបបានទេ។'
              : 'Anyone with the Google Drive folder link will be able to view files inside the folders, without editing or deleting anything.',
            cta: isKm ? 'បើកមើលតែប៉ុណ្ណោះ' : 'Enable view-only',
          }
        : {
            title: isKm ? 'បិទតំណមើលសាធារណៈ?' : 'Turn off public view-only link?',
            body: isKm
              ? 'អ្នកដែលប្រើតំណសាធារណៈនឹងមិនអាចចូលមើលថត Google Drive នេះបានទៀតទេ។'
              : 'People relying on the public link will lose view access to the Drive folder.',
            cta: isKm ? 'បិទតំណ' : 'Turn off link',
          };
    }
    if (action.kind === 'share_email') {
      return {
        title: isKm ? 'ចែករំលែកសិទ្ធិមើលតែប៉ុណ្ណោះ?' : 'Share view-only access?',
        body: isKm
          ? `ផ្តល់សិទ្ធិ "មើលតែប៉ុណ្ណោះ" ដល់ ${action.email} សម្រាប់ថត "${ROOT_FOLDER_NAME}"។`
          : `Grant View-Only (reader) access on "${ROOT_FOLDER_NAME}" to ${action.email}. Google will send them an invitation email.`,
        cta: isKm ? 'ចែករំលែក' : 'Share view-only',
      };
    }
    if (action.kind === 'remove_permission') {
      return {
        title: isKm ? 'ដកសិទ្ធិចូលមើល?' : 'Remove viewer access?',
        body: isKm
          ? `ដកសិទ្ធិមើលរបស់ ${action.permission.emailAddress || action.permission.displayName || 'អ្នកប្រើនេះ'} ចេញពីថត Google Drive។`
          : `Remove ${action.permission.emailAddress || action.permission.displayName || 'this viewer'} from "${ROOT_FOLDER_NAME}".`,
        cta: isKm ? 'ដកសិទ្ធិ' : 'Remove access',
      };
    }
    if (action.kind === 'save_manifest') {
      return {
        title: isKm ? 'រក្សាទុកការបម្រុងទុកទៅ Drive?' : 'Save catalogue backup to Drive?',
        body: isKm
          ? 'នឹងរក្សាទុក ឬធ្វើបច្ចុប្បន្នភាពឯកសារ hub-manifest.json នៅក្នុងថត Google Drive ជាមួយការកែប្រែចំណងជើង មេរៀន FEP និងបញ្ជីពិនិត្យរបស់អ្នក។'
          : 'This will create or overwrite hub-manifest.json inside your Drive folder with your current card edits, FEP lesson titles, and checklists.',
        cta: isKm ? 'រក្សាទុក' : 'Save backup',
      };
    }
    return {
      title: isKm ? 'ទាញយកការបម្រុងទុកពី Drive?' : 'Restore catalogue edits from Drive?',
      body: isKm
        ? 'ការកែប្រែចំណងជើង មេរៀន FEP និងបញ្ជីពិនិត្យបច្ចុប្បន្នក្នុងកម្មវិធីរុករកនេះនឹងត្រូវបានជំនួសដោយទិន្នន័យពី hub-manifest.json។'
        : 'This replaces your current browser edits, FEP lesson titles, and checklists with the saved hub-manifest.json from Google Drive.',
      cta: isKm ? 'ទាញយក' : 'Restore edits',
    };
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isKm ? 'Google Drive និងការចែករំលែក' : 'Google Drive & Sharing'}
      className="no-print animate-modal-backdrop fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (isBusy) {
            onMinimize();
          } else {
            onClose();
          }
        }
      }}
    >
      <div className="animate-modal-panel glass-modal rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E2DC] flex items-center justify-between gap-4 bg-[#FAFAF8]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#EEF5F5] text-[#0F5C5C] flex items-center justify-center shrink-0">
              <FolderSync className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-[#141413] truncate">
                {isKm ? 'Google Drive និងការចែករំលែកមើលតែប៉ុណ្ណោះ' : 'Google Drive Folders & Sharing'}
              </h2>
              <p className="text-xs text-[#5A5851] truncate">
                {ROOT_FOLDER_NAME} · {totalSavedInDrive} / {photosWithImage.length}{' '}
                {isKm ? 'រូបភាពបានរក្សាទុក' : 'photos saved in Drive'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void refreshStatus()}
              disabled={loading || isBusy}
              aria-label={isKm ? 'ផ្ទុកឡើងវិញ' : 'Refresh Drive status'}
              className="p-2 text-[#5A5851] hover:text-[#141413] hover:bg-[#F2F1EC] rounded-md cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={isBusy ? onMinimize : onClose}
              aria-label={
                isBusy
                  ? isKm
                    ? 'បន្តដំណើរការនៅផ្ទៃខាងក្រោយ'
                    : 'Continue upload in background'
                  : isKm
                    ? 'បិទ'
                    : 'Close'
              }
              className="p-2 text-[#5A5851] hover:text-[#141413] hover:bg-[#F2F1EC] rounded-md cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status / Error / Re-auth banners */}
          {authExpired && (
            <div className="bg-[#FBF6F0] border border-[#EADBC8] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-[#9C5918]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  {isKm
                    ? 'វគ្គភ្ជាប់ Google Drive បានផុតកំណត់។ សូមចូលម្តងទៀតដើម្បីបន្ត។'
                    : 'Your Google Drive session expired. Sign in again to reconnect.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onReauth}
                className="px-3.5 py-2 text-xs font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] whitespace-nowrap cursor-pointer"
              >
                {isKm ? 'ចូលម្តងទៀត' : 'Re-sign in with Google'}
              </button>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="bg-[#FDF2EF] border border-[#EBCBC3] rounded-lg px-4 py-3 text-xs text-[#9A4A2E]"
            >
              {errorMsg}
            </div>
          )}

          {statusMsg && (
            <div
              role="status"
              className="bg-[#EEF5F5] border border-[#CFE0E0] rounded-lg px-4 py-3 text-xs text-[#0F5C5C] flex items-center gap-2"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Confirmation dialog panel inside modal */}
          {confirmAction && (
            <div className="bg-[#FBF6F0] border border-[#E2CFAF] rounded-xl p-4 space-y-3">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#141413]">
                  {renderConfirmCopy(confirmAction).title}
                </h3>
                <p className="text-xs text-[#5E4730] leading-relaxed">
                  {renderConfirmCopy(confirmAction).body}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void executeConfirmedAction()}
                  disabled={isBusy}
                  className="px-4 py-2 text-xs font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] cursor-pointer disabled:opacity-50"
                >
                  {renderConfirmCopy(confirmAction).cta}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  disabled={isBusy}
                  className="px-4 py-2 text-xs font-medium text-[#141413] bg-white border border-[#E4E2DC] rounded-md hover:bg-[#F2F1EC] cursor-pointer"
                >
                  {isKm ? 'បោះបង់' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* Progress indicator during upload */}
          {syncProgress && (
            <div className="bg-[#FAFAF8] border border-[#E4E2DC] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#141413]">
                <span className="font-medium inline-flex items-center gap-2">
                  {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0F5C5C]" />}
                  {syncProgress.total === 0
                    ? isKm
                      ? 'គ្មានរូបភាពថ្មីត្រូវផ្ទុកឡើងទេ'
                      : 'No new photos needed uploading'
                    : isKm
                      ? `កំពុងផ្ទុកឡើង ${syncProgress.done} / ${syncProgress.total}`
                      : `Uploaded ${syncProgress.done} / ${syncProgress.total} photos`}
                </span>
                <span className="tabular-nums text-[#5A5851]">
                  {syncProgress.total > 0
                    ? `${Math.round((syncProgress.done / syncProgress.total) * 100)}%`
                    : '100%'}
                </span>
              </div>
              <div className="h-2 bg-[#E4E2DC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0F5C5C] transition-all duration-200"
                  style={{
                    width:
                      syncProgress.total > 0
                        ? `${Math.round((syncProgress.done / syncProgress.total) * 100)}%`
                        : '100%',
                  }}
                />
              </div>
              {syncProgress.current && (
                <p className="text-[11px] text-[#5A5851] truncate">{syncProgress.current}</p>
              )}
            </div>
          )}

          {loading ? (
            <div className="py-10 flex flex-col items-center gap-2 text-xs text-[#5A5851]">
              <Loader2 className="w-5 h-5 animate-spin text-[#0F5C5C]" />
              <span>
                {isKm ? 'កំពុងពិនិត្យថត Google Drive…' : 'Checking Google Drive folders…'}
              </span>
            </div>
          ) : (
            <>
              {/* Section 1: Save Photos to Related Project Folders */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#141413]">
                      {isKm ? '១. ថតគម្រោងក្នុង Google Drive' : '1. Project Folders in Google Drive'}
                    </h3>
                    <p className="text-xs text-[#5A5851]">
                      {isKm
                        ? 'រូបភាពគំរូនីមួយៗត្រូវបានរក្សាទុកក្នុងថតគម្រោងដែលពាក់ព័ន្ធ។'
                        : 'Each reference photo is saved inside its matching project folder.'}
                    </p>
                  </div>

                  {rootShareUrl && (
                    <a
                      href={rootShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 text-xs font-medium text-[#0F5C5C] bg-[#EEF5F5] border border-[#CFE0E0] rounded-md hover:bg-[#E1EFEF] inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isKm ? 'បើកថតមេ' : 'Open root folder'}</span>
                    </a>
                  )}
                </div>

                {/* Folder status grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {projects.map((project) => {
                    const folder = projectFolders[project.id];
                    const localCount = photosWithImage.filter(
                      (c) => c.projectId === project.id
                    ).length;
                    const savedCount = photosWithImage.filter(
                      (c) => c.projectId === project.id && driveFilesByCard[c.id]
                    ).length;
                    const folderUrl = isSafeDriveUrl(folder?.webViewLink)
                      ? folder!.webViewLink!
                      : '';
                    return (
                      <div
                        key={project.id}
                        className="border border-[#E4E2DC] rounded-xl p-3.5 bg-[#FAFAF8] flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                            <Folder className="w-3.5 h-3.5 text-[#0F5C5C] shrink-0" />
                            <span className="truncate">{project.shortName}</span>
                          </div>
                          <p className="text-[11px] text-[#5A5851] tabular-nums">
                            {savedCount} / {localCount} {isKm ? 'រូបភាពបានរក្សាទុក' : 'saved'}
                          </p>
                          <p className="text-[10px] text-[#7A7870] truncate">
                            {folder
                              ? getProjectFolderName(project)
                              : isKm
                                ? 'នឹងបង្កើតពេលផ្ទុកឡើង'
                                : 'Created on first save'}
                          </p>
                        </div>
                        {folderUrl && (
                          <a
                            href={folderUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${project.shortName} folder in Google Drive`}
                            className="p-1.5 text-[#5A5851] hover:text-[#0F5C5C] rounded hover:bg-white shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Sync controls (Owner only) */}
                {canEdit && (
                  <div className="border border-[#E4E2DC] rounded-xl p-4 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
                      <select
                        value={syncScope}
                        onChange={(e) => setSyncScope(e.target.value as ProjectId | 'ALL')}
                        disabled={isBusy}
                        aria-label={isKm ? 'ជ្រើសរើសគម្រោង' : 'Select project scope'}
                        className="px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E4E2DC] rounded-md text-[#141413]"
                      >
                        <option value="ALL">
                          {isKm
                            ? `គម្រោងទាំង ${projects.length} (${photosWithImage.length} រូប)`
                            : `All ${projects.length} Projects (${photosWithImage.length} photos)`}
                        </option>
                        {projects.map((p) => {
                          const cnt = photosWithImage.filter((c) => c.projectId === p.id).length;
                          return (
                            <option key={p.id} value={p.id}>
                              {p.shortName} ({cnt})
                            </option>
                          );
                        })}
                      </select>

                      <label className="inline-flex items-center gap-2 text-xs text-[#5A5851] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={overwriteExisting}
                          onChange={(e) => setOverwriteExisting(e.target.checked)}
                          disabled={isBusy}
                          className="rounded border-[#C8C5BC] text-[#0F5C5C]"
                        />
                        <span>
                          {isKm
                            ? 'សរសេរជាន់លើឯកសារដែលមានស្រាប់'
                            : 'Overwrite existing files'}
                        </span>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={requestSync}
                      disabled={isBusy || authExpired || scopeUploadTargets.length === 0}
                      className="px-4 py-2 text-xs font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      <CloudUpload className="w-4 h-4" />
                      <span>
                        {scopeUploadTargets.length === 0
                          ? isKm
                            ? 'បានរក្សាទុកអស់ហើយ'
                            : 'All synced'
                          : isKm
                            ? `រក្សាទុក ${scopeUploadTargets.length} រូបទៅ Drive`
                            : `Save ${scopeUploadTargets.length} photo${scopeUploadTargets.length === 1 ? '' : 's'} to Drive`}
                      </span>
                    </button>
                  </div>
                )}
              </section>

              {/* Section 2: View-Only Sharing Controls */}
              {canEdit && (
                <section className="space-y-4 pt-5 border-t border-[#E4E2DC]">
                  <div>
                    <h3 className="text-sm font-semibold text-[#141413]">
                      {isKm ? '២. ការចែករំលែកមើលតែប៉ុណ្ណោះ' : '2. View-Only Sharing'}
                    </h3>
                    <p className="text-xs text-[#5A5851]">
                      {isKm
                        ? 'អ្នកប្រើប្រាស់ផ្សេងទៀតដែលអ្នកចែករំលែក នឹងអាចមើលតែប៉ុណ្ណោះ (មិនអាចកែប្រែ ឬលុបបានទេ)។'
                        : 'Shared collaborators always receive View-Only (reader) access. Only your owner account can edit everything.'}
                    </p>
                  </div>

                  {/* Link sharing row */}
                  <div className="border border-[#E4E2DC] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAFAF8]">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white border border-[#E4E2DC] flex items-center justify-center text-[#0F5C5C] shrink-0">
                        {isAnyoneViewOnly ? (
                          <Globe className="w-4 h-4" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-[#141413]">
                          {isAnyoneViewOnly
                            ? isKm
                              ? 'អ្នកណាមានតំណអាចមើលបាន (មើលតែប៉ុណ្ណោះ)'
                              : 'Anyone with the link can view'
                            : isKm
                              ? 'ឯកជន (មានតែអ្នកបានអញ្ជើញ)'
                              : 'Restricted (only invited viewers)'}
                        </p>
                        <p className="text-[11px] text-[#5A5851]">
                          {isAnyoneViewOnly
                            ? isKm
                              ? 'សិទ្ធិ៖ មើលតែប៉ុណ្ណោះនៅលើ Google Drive។'
                              : 'Role locked to Reader on Google Drive.'
                            : isKm
                              ? 'បើកដើម្បីអនុញ្ញាតឱ្យមើលតាមតំណ។'
                              : 'Turn on to let anyone with the link view folders.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy || authExpired}
                      onClick={() =>
                        setConfirmAction({
                          kind: 'public_view',
                          enabled: !isAnyoneViewOnly,
                        })
                      }
                      className={`px-3.5 py-2 text-xs font-medium rounded-md border whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                        isAnyoneViewOnly
                          ? 'bg-white border-[#E4E2DC] text-[#9A4A2E] hover:bg-[#FBF6F0]'
                          : 'bg-[#0F5C5C] border-[#0F5C5C] text-white hover:bg-[#0A4646]'
                      }`}
                    >
                      {isAnyoneViewOnly
                        ? isKm
                          ? 'បិទតំណ'
                          : 'Turn off'
                        : isKm
                          ? 'បើកមើលតែប៉ុណ្ណោះ'
                          : 'Enable view-only link'}
                    </button>
                  </div>

                  {/* Copy links row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => void handleCopy(appShareUrl, 'app')}
                      className="px-4 py-2.5 text-xs font-medium text-[#141413] bg-white border border-[#E4E2DC] rounded-lg hover:bg-[#F2F1EC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate">
                        {isKm ? 'ចម្លងតំណកម្មវិធី (មើលតែប៉ុណ្ណោះ)' : 'Copy Hub view-only app link'}
                      </span>
                      {copiedKey === 'app' ? (
                        <Check className="w-4 h-4 text-[#0F5C5C] shrink-0" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#5A5851] shrink-0" />
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={!rootShareUrl}
                      onClick={() => void handleCopy(rootShareUrl, 'drive')}
                      className="px-4 py-2.5 text-xs font-medium text-[#141413] bg-white border border-[#E4E2DC] rounded-lg hover:bg-[#F2F1EC] flex items-center justify-between gap-2 cursor-pointer disabled:opacity-40"
                    >
                      <span className="truncate">
                        {isKm ? 'ចម្លងតំណថត Google Drive' : 'Copy Drive folder link'}
                      </span>
                      {copiedKey === 'drive' ? (
                        <Check className="w-4 h-4 text-[#0F5C5C] shrink-0" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#5A5851] shrink-0" />
                      )}
                    </button>
                  </div>

                  {/* Invite specific viewer by email */}
                  <form onSubmit={handleShareEmailSubmit} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      value={shareEmail}
                      onChange={(e) => setShareEmail(e.target.value)}
                      disabled={isBusy || authExpired}
                      placeholder={
                        isKm
                          ? 'បញ្ចូលអ៊ីមែលអ្នកមើល (មើលតែប៉ុណ្ណោះ)…'
                          : 'Invite viewer by email (view only)…'
                      }
                      className="flex-1 px-3 py-2 text-xs bg-white border border-[#E4E2DC] rounded-md text-[#141413] placeholder:text-[#86837A]"
                    />
                    <button
                      type="submit"
                      disabled={isBusy || authExpired || !shareEmail.trim()}
                      className="px-4 py-2 text-xs font-medium bg-white border border-[#0F5C5C] text-[#0F5C5C] rounded-md hover:bg-[#EEF5F5] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{isKm ? 'ចែករំលែកមើល' : 'Add viewer'}</span>
                    </button>
                  </form>

                  {sharedUserPerms.length > 0 && (
                    <div className="border border-[#E4E2DC] rounded-xl divide-y divide-[#E4E2DC]">
                      {sharedUserPerms.map((perm) => (
                        <div
                          key={perm.id}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-[#141413] truncate">
                              {perm.emailAddress || perm.displayName || 'Shared account'}
                            </p>
                            <p className="text-[11px] text-[#5A5851] capitalize">
                              {perm.role === 'reader'
                                ? isKm
                                  ? 'មើលតែប៉ុណ្ណោះ'
                                  : 'View only'
                                : perm.role}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              setConfirmAction({
                                kind: 'remove_permission',
                                permission: perm,
                              })
                            }
                            aria-label={`Remove ${perm.emailAddress || 'viewer'}`}
                            className="p-1.5 text-[#5A5851] hover:text-[#9A4A2E] hover:bg-[#FBF6F0] rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Section 3: Catalogue Backup inside Google Drive */}
              {canEdit && (
                <section className="space-y-3 pt-5 border-t border-[#E4E2DC]">
                  <div>
                    <h3 className="text-sm font-semibold text-[#141413]">
                      {isKm ? '៣. ការបម្រុងទុកការកែប្រែក្នុង Drive' : '3. Catalogue Backup in Drive'}
                    </h3>
                    <p className="text-xs text-[#5A5851]">
                      {isKm
                        ? 'រក្សាទុក ឬទាញយកការកែប្រែចំណងជើង មេរៀន FEP និងបញ្ជីពិនិត្យតាមឯកសារ hub-manifest.json។'
                        : 'Save or restore your card edits, FEP lesson titles, and checklists as hub-manifest.json in the Drive folder.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy || authExpired}
                      onClick={() => setConfirmAction({ kind: 'save_manifest' })}
                      className="px-4 py-2 text-xs font-medium bg-white border border-[#E4E2DC] text-[#141413] rounded-md hover:bg-[#F2F1EC] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <CloudUpload className="w-3.5 h-3.5 text-[#0F5C5C]" />
                      <span>{isKm ? 'រក្សាទុកការបម្រុងទុក' : 'Save backup to Drive'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy || authExpired || !rootFolder}
                      onClick={() => setConfirmAction({ kind: 'load_manifest' })}
                      className="px-4 py-2 text-xs font-medium bg-white border border-[#E4E2DC] text-[#141413] rounded-md hover:bg-[#F2F1EC] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5 text-[#0F5C5C]" />
                      <span>{isKm ? 'ទាញយកពី Drive' : 'Restore backup from Drive'}</span>
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
