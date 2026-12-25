/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { User } from 'firebase/auth';
import {
  ActiveView,
  FepLessonConfig,
  HubPersistedState,
  Orientation,
  PhotoOverride,
  PhotoReference,
  ProjectId,
  ProjectMeta,
  ShotCategory,
  StatusFilter,
} from './types/hub';
import { BASE_CATALOGUE } from './data/catalogue';
import { PROJECTS } from './data/projects';
import { UI_COPY } from './data/translations';
import {
  DEFAULT_PERSISTED_STATE,
  EffectivePhotoReference,
  filterCatalogue,
  mergeCatalogue,
  parseImportedState,
  toggleStringInList,
} from './utils/catalogueLogic';
import {
  clearAllImages,
  deleteImageDataUrl,
  loadAllImages,
  saveImageDataUrl,
} from './utils/imageStore';
import { resolveAccessRole } from './utils/authAccess';
import {
  clearAccessToken,
  emailSignIn,
  googleSignIn,
  initAuth,
  logout,
  resendVerificationEmail,
  sendPasswordReset,
} from './services/googleAuth';
import { getPostAuthView, mapAuthErrorMessage } from './utils/authValidation';
import {
  AccessRequest,
  getMyAccessRequest,
  hasSharedAccess,
  recordActivity,
  submitAccessRequest,
} from './services/accessControl';
import {
  formatProjectActivityDetail,
  formatReferenceActivityDetail,
  formatViewActivityDetail,
} from './utils/activityLog';
import { isFirestoreQuotaError, shouldSkipInitialViewLog } from './utils/firestoreResilience';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { GalleryView } from './components/GalleryView';
import { LightboxModal } from './components/LightboxModal';
import { CompositionGuideView } from './components/CompositionGuideView';
import { EthicsView } from './components/EthicsView';
import { AdminStudioModal, AdminTab } from './components/AdminStudioModal';
import { PrintableGuide, PrintableGuideExample } from './components/PrintableGuide';
import {
  isProtectedImageEventTarget,
  shouldBlockSaveOrPrintShortcut,
} from './utils/imageProtection';
import { AuthLoadingScreen, SignedOutScreen } from './components/SignedOutScreen';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { AccessManagementModal } from './components/AccessManagementModal';
import {
  THEME_STORAGE_KEY,
  ThemeMode,
  applyThemeToDocument,
  resolveInitialTheme,
  toggleTheme,
} from './utils/theme';
import { DEFAULT_LIVING_SKY_CONFIG } from './config/livingSkyConfig';
import {
  LivingSkyConfig,
  loadLivingSkyConfig,
  parseStageQueryOverride,
  saveLivingSkyConfig,
} from './utils/livingSky';
import { LivingSkyBackground } from './components/LivingSkyBackground';
import { LivingSkySettingsModal } from './components/LivingSkySettingsModal';

const STORAGE_KEY = 'aoc-visual-photo-hub-v1';

function loadInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return resolveInitialTheme(stored);
  } catch {
    return 'light';
  }
}

function loadInitialState(): HubPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = parseImportedState(raw);
    return parsed.ok ? parsed.state : DEFAULT_PERSISTED_STATE;
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<HubPersistedState>(() => loadInitialState());
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [skyConfig, setSkyConfig] = useState<LivingSkyConfig>(() =>
    loadLivingSkyConfig(DEFAULT_LIVING_SKY_CONFIG)
  );
  const [skySettingsOpen, setSkySettingsOpen] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? parseStageQueryOverride(window.location.search).openControls
      : false
  );
  const [uploadedImages, setUploadedImages] = useState<Record<string, string>>({});

  // View & filter state
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [selectedProject, setSelectedProject] = useState<ProjectId | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ShotCategory | 'ALL'>('ALL');
  const [orientationFilter, setOrientationFilter] = useState<Orientation | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Auth state (access token cached strictly in memory)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authNoticeTone, setAuthNoticeTone] = useState<'warning' | 'success' | 'info'>('warning');
  const [pendingVerificationUser, setPendingVerificationUser] = useState<User | null>(null);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [needsAccessRequest, setNeedsAccessRequest] = useState(false);
  const [myAccessRequest, setMyAccessRequest] = useState<AccessRequest | null>(null);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [isCheckingAccessAgain, setIsCheckingAccessAgain] = useState(false);
  const hasLoggedViewRef = useRef(false);
  const hasRedirectedAfterAuthRef = useRef(false);

  // Modals & single-photo printing state
  const [lightboxCardId, setLightboxCardId] = useState<string | null>(null);
  const [printCardId, setPrintCardId] = useState<string | null>(null);
  const [printGuideExample, setPrintGuideExample] = useState<PrintableGuideExample | null>(null);
  const [protectionToast, setProtectionToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [driveModalMinimized, setDriveModalMinimized] = useState(false);
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [adminState, setAdminState] = useState<{
    open: boolean;
    tab: AdminTab;
    cardId?: string;
  }>({ open: false, tab: 'edit' });

  const userRole = useMemo(
    () => resolveAccessRole(authUser?.email, authUser?.emailVerified),
    [authUser?.email, authUser?.emailVerified]
  );
  const canEdit = userRole === 'owner';
  const projects = useMemo(() => {
    const seen = new Set(PROJECTS.map((project) => project.id.toUpperCase()));
    const additions = state.customProjects.filter((project) => {
      const key = project.id.toUpperCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return [...PROJECTS, ...additions];
  }, [state.customProjects]);

  const establishAccess = async (
    session: { user: User; accessToken: string | null },
    shouldRedirect = false,
    forceAccessRefresh = false
  ) => {
    setAuthUser(session.user);
    setAccessToken(session.accessToken);
    if (!session.user.emailVerified) {
      setPendingVerificationUser(session.user);
      setNeedsAccessRequest(false);
      setMyAccessRequest(null);
      setNeedsAuth(true);
      setAuthNoticeTone('info');
      setAuthNotice(
        state.language === 'km'
          ? 'សូមបញ្ជាក់អ៊ីមែលរបស់អ្នកតាមតំណដែលយើងបានផ្ញើ ដើម្បីចូលប្រើដោយសុវត្ថិភាព។'
          : 'Please verify your email address using the link we sent to continue securely.'
      );
      setIsCheckingAuth(false);
      return;
    }

    try {
      const approved = await hasSharedAccess(session.user, forceAccessRefresh);
      if (!approved) {
        setPendingVerificationUser(null);
        setNeedsAccessRequest(true);
        setNeedsAuth(true);
        const existingRequest = await getMyAccessRequest(session.user).catch(() => null);
        setMyAccessRequest(existingRequest);
        if (forceAccessRefresh) {
          setAuthNoticeTone('info');
          setAuthNotice(
            state.language === 'km'
              ? 'សិទ្ធិចូលប្រើមិនទាន់ត្រូវបានអនុម័តទេ។ សូមរង់ចាំបន្តិច ហើយពិនិត្យម្ដងទៀត។'
              : 'Access has not been shared yet. Your request is still awaiting approval.'
          );
        } else {
          setAuthNotice(null);
        }
        return;
      }

      const resolvedRole = resolveAccessRole(session.user.email, session.user.emailVerified);
      setPendingVerificationUser(null);
      setNeedsAccessRequest(false);
      setMyAccessRequest(null);
      setNeedsAuth(false);
      setAuthNotice(null);
      if (shouldRedirect || !hasRedirectedAfterAuthRef.current) {
        setActiveView(getPostAuthView(resolvedRole));
        hasRedirectedAfterAuthRef.current = true;
      }
      void recordActivity(session.user, 'signed_in').catch(() => undefined);
    } catch (error) {
      await logout();
      clearAccessToken();
      setAuthUser(null);
      setAccessToken(null);
      setPendingVerificationUser(null);
      setNeedsAccessRequest(false);
      setMyAccessRequest(null);
      setNeedsAuth(true);
      setAuthNoticeTone('warning');
      setAuthNotice(
        isFirestoreQuotaError(error)
          ? state.language === 'km'
            ? 'សេវាទិន្នន័យកំពុងឈានដល់កម្រិតប្រើប្រាស់។ សូមសាកល្បងម្ដងទៀតនៅពេលក្រោយ។'
            : 'The data service has reached its temporary usage limit. Please try again later.'
          : state.language === 'km'
            ? 'មិនអាចពិនិត្យសិទ្ធិចូលប្រើបានទេ។ សូមសាកល្បងម្ដងទៀត។'
            : 'Access could not be verified right now. Please try again.'
      );
    } finally {
      setIsCheckingAuth(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initAuth(
      (session) => {
        void establishAccess(session, false);
      },
      () => {
        setAuthUser(null);
        setAccessToken(null);
        setNeedsAccessRequest(false);
        setMyAccessRequest(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
        hasRedirectedAfterAuthRef.current = false;
        setAdminState((prev) => ({ ...prev, open: false }));
        setDriveModalOpen(false);
        setDriveModalMinimized(false);
        setAccessModalOpen(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setPendingVerificationUser(null);
    try {
      const session = await googleSignIn();
      await establishAccess(session, true);
    } catch (err) {
      setAuthNoticeTone('warning');
      setAuthNotice(mapAuthErrorMessage(err, state.language, 'google'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setPendingVerificationUser(null);
    try {
      const session = await emailSignIn(email, password);
      await establishAccess(session, true);
    } catch (err) {
      setAuthNoticeTone('warning');
      setAuthNotice(mapAuthErrorMessage(err, state.language, 'signin'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSubmitAccessRequest = async (note: string) => {
    if (!authUser || isSubmittingRequest) return;
    setIsSubmittingRequest(true);
    setAuthNotice(null);
    try {
      const saved = await submitAccessRequest(authUser, note);
      setMyAccessRequest(saved);
      setAuthNoticeTone('success');
      setAuthNotice(
        state.language === 'km'
          ? 'សំណើសុំចូលប្រើរបស់អ្នកត្រូវបានផ្ញើរួចហើយ។ អ្នកនឹងអាចចូលប្រើបាននៅពេលម្ចាស់អនុម័ត។'
          : 'Your access request has been sent. You will be able to enter once approved.'
      );
    } catch (error) {
      setAuthNoticeTone('warning');
      setAuthNotice(
        isFirestoreQuotaError(error)
          ? state.language === 'km'
            ? 'សេវាទិន្នន័យឈានដល់កម្រិតប្រើប្រាស់បណ្ដោះអាសន្ន។ សូមសាកល្បងម្ដងទៀតនៅពេលក្រោយ។'
            : 'The data service reached its temporary limit. Please try again later.'
          : state.language === 'km'
            ? 'មិនអាចផ្ញើសំណើបានទេ។ សូមសាកល្បងម្ដងទៀត។'
            : 'Could not send your request right now. Please try again.'
      );
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handleCheckAccessAgain = async () => {
    if (!authUser || isCheckingAccessAgain) return;
    setIsCheckingAccessAgain(true);
    setAuthNotice(null);
    try {
      await establishAccess({ user: authUser, accessToken }, true, true);
    } finally {
      setIsCheckingAccessAgain(false);
    }
  };

  const handleResetPassword = async (email: string): Promise<boolean> => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      await sendPasswordReset(email);
      return true;
    } catch (err) {
      setAuthNoticeTone('warning');
      setAuthNotice(mapAuthErrorMessage(err, state.language, 'reset'));
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingVerificationUser || isResendingVerification) return;
    setIsResendingVerification(true);
    try {
      await resendVerificationEmail(pendingVerificationUser);
      setAuthNoticeTone('success');
      setAuthNotice(
        state.language === 'km'
          ? 'បានផ្ញើអ៊ីមែលផ្ទៀងផ្ទាត់ម្ដងទៀតហើយ។ សូមពិនិត្យប្រអប់សាររបស់អ្នក។'
          : 'Verification email resent. Please check your inbox and spam folder.'
      );
    } catch (err) {
      setAuthNoticeTone('warning');
      setAuthNotice(mapAuthErrorMessage(err, state.language, 'reset'));
    } finally {
      setIsResendingVerification(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    clearAccessToken();
    setAuthUser(null);
    setAccessToken(null);
    setPendingVerificationUser(null);
    setNeedsAccessRequest(false);
    setMyAccessRequest(null);
    setAuthNotice(null);
    setNeedsAuth(true);
    setActiveView('dashboard');
    hasLoggedViewRef.current = false;
    hasRedirectedAfterAuthRef.current = false;
    setAdminState((prev) => ({ ...prev, open: false }));
    setDriveModalOpen(false);
    setDriveModalMinimized(false);
    setAccessModalOpen(false);
  };

  const handleReauth = () => {
    clearAccessToken();
    setDriveModalOpen(false);
    setDriveModalMinimized(false);
    setAuthNoticeTone('info');
    setAuthNotice(
      state.language === 'km'
        ? 'វគ្គភ្ជាប់ Google Drive បានផុតកំណត់។ សូមចូលម្ដងទៀត។'
        : 'Your Google Drive session expired. Please sign in again.'
    );
    setNeedsAuth(true);
  };

  // Sync HTML lang attribute for authentic Khmer font metrics
  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  // Sync light/dark theme token and persist preference locally
  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota exceptions
    }
  }, [theme]);

  useEffect(() => {
    if (!authUser || needsAuth) return;
    if (shouldSkipInitialViewLog(activeView, hasLoggedViewRef.current)) {
      hasLoggedViewRef.current = true;
      return;
    }
    hasLoggedViewRef.current = true;
    void recordActivity(
      authUser,
      'opened_view',
      formatViewActivityDetail(activeView)
    ).catch(() => undefined);
  }, [activeView, authUser, needsAuth]);

  // Persist structured state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota exceptions
    }
  }, [state]);

  // Hydrate admin-uploaded images from IndexedDB
  useEffect(() => {
    let active = true;
    void loadAllImages().then((map) => {
      if (active) {
        setUploadedImages(map);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const catalogue = useMemo(
    () =>
      mergeCatalogue(
        BASE_CATALOGUE,
        state.overrides,
        state.customCards,
        state.fepLessons,
        uploadedImages
      ),
    [state.overrides, state.customCards, state.fepLessons, uploadedImages]
  );

  // Project references are bundled locally rather than read from Firestore. Pass
  // only the active project to the Library so inactive galleries are not processed
  // or rendered when a user is working in one project.
  const libraryCatalogue = useMemo(
    () =>
      selectedProject === 'ALL'
        ? catalogue
        : catalogue.filter((card) => card.projectId === selectedProject),
    [catalogue, selectedProject]
  );

  const coveredSet = useMemo(() => new Set(state.coveredIds), [state.coveredIds]);
  const favoriteSet = useMemo(() => new Set(state.favoriteIds), [state.favoriteIds]);
  const checkedKeysSet = useMemo(
    () => new Set(state.checkedChecklistKeys),
    [state.checkedChecklistKeys]
  );
  const consentChecksSet = useMemo(() => new Set(state.consentChecks), [state.consentChecks]);

  const filteredList = useMemo(
    () =>
      filterCatalogue(catalogue, {
        projectId: selectedProject,
        query: searchQuery,
        category: categoryFilter,
        orientation: orientationFilter,
        status: statusFilter,
        coveredIds: coveredSet,
        favoriteIds: favoriteSet,
      }),
    [
      catalogue,
      selectedProject,
      searchQuery,
      categoryFilter,
      orientationFilter,
      statusFilter,
      coveredSet,
      favoriteSet,
    ]
  );

  const activeLightboxCard = lightboxCardId
    ? catalogue.find((c) => c.id === lightboxCardId) ?? null
    : null;
  const activePrintCard = printCardId
    ? catalogue.find((c) => c.id === printCardId) ?? null
    : null;
  const activeLightboxIndex = lightboxCardId
    ? filteredList.findIndex((c) => c.id === lightboxCardId)
    : -1;

  const showProtectionNotice = (message: string) => {
    setProtectionToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setProtectionToast(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  const triggerNativePrint = () => {
    try {
      window.print();
    } catch {
      showProtectionNotice(
        state.language === 'km'
          ? 'កម្មវិធីរុករកនេះបានរារាំងការបោះពុម្ព។ សូមបើកគេហទំព័រក្នុងផ្ទាំងពេញ ហើយសាកល្បងម្ដងទៀត។'
          : 'Printing is blocked in this embedded view. Open the site in a full browser tab and try again.'
      );
    }
  };

  // Call window.print() synchronously inside the user click gesture so browsers
  // and mobile devices never drop the print dialog due to async timeouts.
  const handlePrintSingleCard = (card: EffectivePhotoReference) => {
    flushSync(() => {
      setPrintGuideExample(null);
      setPrintCardId(card.id);
    });
    triggerNativePrint();
  };

  const handlePrintGuideExample = (example: PrintableGuideExample) => {
    flushSync(() => {
      setPrintCardId(null);
      setPrintGuideExample(example);
    });
    triggerNativePrint();
  };

  const handlePrintOwnerGuide = () => {
    flushSync(() => {
      setPrintCardId(null);
      setPrintGuideExample(null);
    });
    triggerNativePrint();
  };

  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintCardId(null);
      setPrintGuideExample(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Persist developer Living Sky config & expose Alt+Shift+L discreet shortcut
  useEffect(() => {
    saveLivingSkyConfig(skyConfig);
  }, [skyConfig]);

  useEffect(() => {
    const handleSkyShortcut = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'l') {
        event.preventDefault();
        setSkySettingsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleSkyShortcut);
    return () => window.removeEventListener('keydown', handleSkyShortcut);
  }, []);

  // Global image anti-download & single-photo print shortcut guard
  useEffect(() => {
    const handleContextMenu = (event: MouseEvent) => {
      if (isProtectedImageEventTarget(event.target as Element | null)) {
        event.preventDefault();
      }
    };
    const handleDragStart = (event: DragEvent) => {
      if (isProtectedImageEventTarget(event.target as Element | null)) {
        event.preventDefault();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = shouldBlockSaveOrPrintShortcut({
        key: event.key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        canEdit,
        hasSingleItemOpen: Boolean(activeLightboxCard),
      });
      if (!action) return;
      event.preventDefault();
      if (action === 'save') {
        showProtectionNotice(
          state.language === 'km'
            ? 'រូបភាពទាំងអស់ត្រូវបានការពារ និងមិនអនុញ្ញាតឱ្យទាញយកទេ។'
            : 'Images are protected and cannot be downloaded.'
        );
      } else if (action === 'bulk_print') {
        showProtectionNotice(
          state.language === 'km'
            ? 'សូមបើករូបភាពមួយសន្លឹក ហើយចុច “បោះពុម្ព” ដើម្បីបោះពុម្ពម្ដងមួយ។'
            : 'Open one reference photo and click Print to print photos one by one.'
        );
      } else if (action === 'single_print' && activeLightboxCard) {
        handlePrintSingleCard(activeLightboxCard);
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [canEdit, activeLightboxCard, state.language]);

  const copy = UI_COPY[state.language];

  const logProjectView = (projectId: ProjectId | 'ALL') => {
    if (!authUser || needsAuth || projectId === 'ALL') return;
    const project = projects.find((item) => item.id === projectId);
    const detail = project
      ? formatProjectActivityDetail(project.shortName, project.name.en)
      : projectId;
    void recordActivity(authUser, 'viewed_project', detail).catch(() => undefined);
  };

  const logReferenceView = (card: EffectivePhotoReference) => {
    setLightboxCardId(card.id);
    if (!authUser || needsAuth) return;
    const detail = formatReferenceActivityDetail(card.projectId, card.order, card.title.en);
    void recordActivity(authUser, 'viewed_reference', detail).catch(() => undefined);
  };

  const handleOpenProject = (projectId: ProjectId | 'ALL') => {
    setSelectedProject(projectId);
    setActiveView('library');
    logProjectView(projectId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDrive = () => {
    if (!canEdit) return;
    setDriveModalMinimized(false);
    setDriveModalOpen(true);
  };

  const handleCloseDrive = () => {
    setDriveModalOpen(false);
    setDriveModalMinimized(false);
  };

  const handleToggleCovered = (id: string) => {
    const isBecomingCovered = !coveredSet.has(id);
    setState((prev) => ({
      ...prev,
      coveredIds: toggleStringInList(prev.coveredIds, id),
    }));
    if (authUser && !needsAuth) {
      const card = catalogue.find((item) => item.id === id);
      const detail = card
        ? formatReferenceActivityDetail(card.projectId, card.order, card.title.en)
        : id;
      void recordActivity(
        authUser,
        isBecomingCovered ? 'covered_reference' : 'uncovered_reference',
        detail
      ).catch(() => undefined);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      favoriteIds: toggleStringInList(prev.favoriteIds, id),
    }));
  };

  const handleToggleChecklistItem = (key: string) => {
    setState((prev) => ({
      ...prev,
      checkedChecklistKeys: toggleStringInList(prev.checkedChecklistKeys, key),
    }));
  };

  const handleToggleConsentCheck = (id: string) => {
    setState((prev) => ({
      ...prev,
      consentChecks: toggleStringInList(prev.consentChecks, id),
    }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setOrientationFilter('ALL');
    setStatusFilter('all');
  };

  const handleResetChecklist = () => {
    setState((prev) => {
      if (selectedProject === 'ALL') {
        return { ...prev, coveredIds: [], checkedChecklistKeys: [] };
      }
      const projectIds = new Set(
        catalogue.filter((c) => c.projectId === selectedProject).map((c) => c.id)
      );
      return {
        ...prev,
        coveredIds: prev.coveredIds.filter((id) => !projectIds.has(id)),
        checkedChecklistKeys: prev.checkedChecklistKeys.filter(
          (k) => !projectIds.has(k.split('::')[0])
        ),
      };
    });
  };

  const handleSaveOverride = (cardId: string, override: PhotoOverride) => {
    if (!canEdit) return;
    setState((prev) => ({
      ...prev,
      overrides: { ...prev.overrides, [cardId]: override },
    }));
  };

  const handleSaveFepLesson = (lesson: FepLessonConfig) => {
    if (!canEdit) return;
    setState((prev) => ({
      ...prev,
      fepLessons: { ...prev.fepLessons, [lesson.lessonNumber]: lesson },
    }));
  };

  const handleUploadImage = async (key: string, dataUrl: string) => {
    if (!canEdit) return;
    await saveImageDataUrl(key, dataUrl);
    setUploadedImages((prev) => ({ ...prev, [key]: dataUrl }));
  };

  const handleRemoveImage = async (
    key: string,
    cardId?: string,
    lessonNumber?: number
  ) => {
    if (!canEdit) return;
    await deleteImageDataUrl(key);
    setUploadedImages((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (cardId) {
      setState((prev) => {
        const current = prev.overrides[cardId];
        if (!current) return prev;
        const { customImageKey: _removed, ...rest } = current;
        return { ...prev, overrides: { ...prev.overrides, [cardId]: rest } };
      });
    }
    if (lessonNumber) {
      setState((prev) => {
        const current = prev.fepLessons[lessonNumber];
        if (!current) return prev;
        const { customImageKey: _removed, ...rest } = current;
        return {
          ...prev,
          fepLessons: { ...prev.fepLessons, [lessonNumber]: rest },
        };
      });
    }
  };

  const handleAddCard = (card: PhotoReference) => {
    if (!canEdit) return;
    setState((prev) => ({ ...prev, customCards: [...prev.customCards, card] }));
  };

  const handleAddProject = (project: ProjectMeta) => {
    if (!canEdit) return;
    setState((prev) => ({
      ...prev,
      customProjects: [...prev.customProjects, project],
    }));
  };

  const handleResetAll = async () => {
    if (!canEdit) return;
    await clearAllImages();
    setUploadedImages({});
    setState(DEFAULT_PERSISTED_STATE);
    handleResetFilters();
  };

  const handleOpenEditFromLightbox = (card: EffectivePhotoReference) => {
    if (!canEdit) return;
    setLightboxCardId(null);
    setAdminState({
      open: true,
      tab: card.fepLessonNumber ? 'lessons' : 'edit',
      cardId: card.id,
    });
  };

  const handleToggleLanguage = () =>
    setState((prev) => ({
      ...prev,
      language: prev.language === 'en' ? 'km' : 'en',
    }));

  const handleToggleTheme = () => setTheme((prev) => toggleTheme(prev));

  const skySettingsModal = skySettingsOpen ? (
    <LivingSkySettingsModal
      language={state.language}
      config={skyConfig}
      onChange={setSkyConfig}
      onClose={() => setSkySettingsOpen(false)}
    />
  ) : null;

  if (isCheckingAuth) {
    return (
      <>
        <LivingSkyBackground config={skyConfig} theme={theme} />
        <AuthLoadingScreen language={state.language} />
        {skySettingsModal}
      </>
    );
  }

  if (needsAuth || !authUser) {
    const accessRequestState =
      needsAccessRequest && authUser && authUser.email
        ? {
            email: authUser.email,
            displayName: authUser.displayName ?? '',
            existingRequest: myAccessRequest
              ? {
                  note: myAccessRequest.note,
                  requestedAtMs: myAccessRequest.requestedAt
                    ? myAccessRequest.requestedAt.toMillis()
                    : null,
                }
              : null,
            isSubmitting: isSubmittingRequest,
            isChecking: isCheckingAccessAgain,
            onSubmit: handleSubmitAccessRequest,
            onCheckAgain: handleCheckAccessAgain,
            onSignOut: handleSignOut,
          }
        : null;

    return (
      <>
        <LivingSkyBackground config={skyConfig} theme={theme} />
        <SignedOutScreen
          language={state.language}
          theme={theme}
          isSigningIn={isSigningIn}
          notice={authNotice}
          noticeTone={authNoticeTone}
          pendingVerificationEmail={pendingVerificationUser?.email ?? null}
          isResendingVerification={isResendingVerification}
          accessRequest={accessRequestState}
          onGoogleSignIn={() => void handleSignIn()}
          onEmailSignIn={handleEmailSignIn}
          onResetPassword={handleResetPassword}
          onResendVerification={handleResendVerification}
          onClearNotice={() => {
            setAuthNotice(null);
            setPendingVerificationUser(null);
          }}
          onToggleLanguage={handleToggleLanguage}
          onToggleTheme={handleToggleTheme}
        />
        {skySettingsModal}
      </>
    );
  }

  return (
    <>
      <LivingSkyBackground config={skyConfig} theme={theme} />
      <div className="relative z-10 min-h-screen flex flex-col bg-transparent transition-colors duration-200">
        <Header
          activeView={activeView}
          language={state.language}
          theme={theme}
          user={{
            displayName: authUser.displayName,
            email: authUser.email,
            photoURL: authUser.photoURL,
            role: userRole,
          }}
          onNavigate={(view) => {
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onToggleLanguage={handleToggleLanguage}
          onToggleTheme={handleToggleTheme}
          onOpenAccess={() => {
            if (canEdit) setAccessModalOpen(true);
          }}
          onOpenDrive={() => {
            handleOpenDrive();
          }}
          onOpenSkySettings={() => {
            if (canEdit) setSkySettingsOpen(true);
          }}
          onSignOut={() => void handleSignOut()}
        />

      <main className="no-print flex-1">
        <div key={activeView} className="animate-fade-in-up">
        {canEdit && activeView === 'admin' && (
          <AdminDashboardView
            language={state.language}
            ownerName={authUser.displayName || authUser.email?.split('@')[0] || 'Owner'}
            projects={projects}
            catalogue={catalogue}
            coveredIds={coveredSet}
            onOpenAdminStudio={(tab = 'edit') =>
              setAdminState({ open: true, tab, cardId: undefined })
            }
            onOpenAccess={() => setAccessModalOpen(true)}
            onOpenDrive={handleOpenDrive}
            onOpenMainGuide={() => {
              setActiveView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenProject={handleOpenProject}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            language={state.language}
            projects={projects}
            catalogue={catalogue}
            coveredIds={coveredSet}
            onOpenProject={handleOpenProject}
            onOpenGuide={() => {
              setActiveView('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenEthics={() => {
              setActiveView('ethics');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'library' && (
          <GalleryView
            language={state.language}
            projects={projects}
            catalogue={libraryCatalogue}
            selectedProject={selectedProject}
            searchQuery={searchQuery}
            categoryFilter={categoryFilter}
            orientationFilter={orientationFilter}
            statusFilter={statusFilter}
            coveredIds={coveredSet}
            favoriteIds={favoriteSet}
            canEdit={canEdit}
            onSelectProject={(projectId) => {
              setSelectedProject(projectId);
              logProjectView(projectId);
            }}
            onSearchChange={setSearchQuery}
            onCategoryChange={setCategoryFilter}
            onOrientationChange={setOrientationFilter}
            onStatusChange={setStatusFilter}
            onResetFilters={handleResetFilters}
            onResetChecklist={handleResetChecklist}
            onOpenCard={logReferenceView}
            onToggleCovered={handleToggleCovered}
            onToggleFavorite={handleToggleFavorite}
            onPrintCard={handlePrintSingleCard}
            onPrintGuide={handlePrintOwnerGuide}
            onOpenAdmin={(tab = 'edit') => {
              if (canEdit) setAdminState({ open: true, tab, cardId: undefined });
            }}
            onOpenDrive={() => {
              handleOpenDrive();
            }}
          />
        )}

        {activeView === 'guide' && (
          <CompositionGuideView
            language={state.language}
            onPrintExample={handlePrintGuideExample}
          />
        )}

        {activeView === 'ethics' && (
          <EthicsView
            language={state.language}
            consentChecks={consentChecksSet}
            canEdit={canEdit}
            onToggleConsentCheck={handleToggleConsentCheck}
          />
        )}
        </div>
      </main>

      {/* Clean quiet frosted footer */}
      <footer className="no-print glass-nav border-b-0 border-t border-[#D4E1E4] mt-16">
        <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#536773]">
          <p className="font-medium text-[#102B3F]">{copy.footerOrg}</p>
          <p>{copy.footerMessage}</p>
        </div>
      </footer>

      {/* Printable output: HD single photo + description for shared users, bulk table owner-only */}
      <PrintableGuide
        language={state.language}
        projects={projects}
        selectedProject={selectedProject}
        catalogue={catalogue}
        coveredIds={coveredSet}
        canEdit={canEdit}
        singleCard={activePrintCard}
        singleGuideExample={printGuideExample}
      />

      {/* Quiet protection feedback toast */}
      {protectionToast && (
        <div
          role="status"
          className="no-print animate-fade-in-up fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] rounded-xl bg-[#102B3F]/94 backdrop-blur-md border border-white/15 text-white px-4 py-2.5 text-xs font-medium shadow-2xl max-w-[92vw] text-center"
        >
          {protectionToast}
        </div>
      )}

      {/* Full-screen Lightbox Viewer */}
      {activeLightboxCard && (
        <LightboxModal
          card={activeLightboxCard}
          language={state.language}
          projects={projects}
          isCovered={coveredSet.has(activeLightboxCard.id)}
          isFavorite={favoriteSet.has(activeLightboxCard.id)}
          checkedKeys={checkedKeysSet}
          canPrev={activeLightboxIndex > 0}
          canNext={activeLightboxIndex >= 0 && activeLightboxIndex < filteredList.length - 1}
          canEdit={canEdit}
          onClose={() => setLightboxCardId(null)}
          onPrev={() => {
            if (activeLightboxIndex > 0) {
              setLightboxCardId(filteredList[activeLightboxIndex - 1].id);
            }
          }}
          onNext={() => {
            if (activeLightboxIndex >= 0 && activeLightboxIndex < filteredList.length - 1) {
              setLightboxCardId(filteredList[activeLightboxIndex + 1].id);
            }
          }}
          onToggleCovered={handleToggleCovered}
          onToggleFavorite={handleToggleFavorite}
          onToggleChecklistItem={handleToggleChecklistItem}
          onPrintCard={handlePrintSingleCard}
          onEdit={handleOpenEditFromLightbox}
        />
      )}

      {/* Admin Catalogue Studio (Owner only) */}
      {canEdit && adminState.open && (
        <AdminStudioModal
          language={state.language}
          projects={projects}
          initialTab={adminState.tab}
          initialCardId={adminState.cardId}
          catalogue={catalogue}
          fepLessons={state.fepLessons}
          uploadedImages={uploadedImages}
          fullState={state}
          onClose={() => setAdminState((prev) => ({ ...prev, open: false }))}
          onSaveOverride={handleSaveOverride}
          onUploadImage={handleUploadImage}
          onRemoveImage={handleRemoveImage}
          onSaveFepLesson={handleSaveFepLesson}
          onAddCard={handleAddCard}
          onAddProject={handleAddProject}
          onImportState={(imported) => {
            if (canEdit) setState(imported);
          }}
          onResetAll={handleResetAll}
        />
      )}

      {/* Google Drive Folder Sync & View-Only Sharing Modal (Owner only) */}
      {canEdit && driveModalOpen && (
        <GoogleDriveModal
          language={state.language}
          projects={projects}
          accessToken={accessToken}
          canEdit={canEdit}
          catalogue={catalogue}
          selectedProject={selectedProject}
          fullState={state}
          minimized={driveModalMinimized}
          onClose={handleCloseDrive}
          onMinimize={() => setDriveModalMinimized(true)}
          onRestore={() => setDriveModalMinimized(false)}
          onReauth={handleReauth}
          onImportState={(imported) => {
            if (canEdit) setState(imported);
          }}
        />
      )}

      {canEdit && accessModalOpen && authUser && (
        <AccessManagementModal
          language={state.language}
          user={authUser}
          onClose={() => setAccessModalOpen(false)}
        />
      )}
      </div>
      {skySettingsModal}
    </>
  );
}
