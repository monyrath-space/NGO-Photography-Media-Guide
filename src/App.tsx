/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  emailRegister,
  emailSignIn,
  googleSignIn,
  initAuth,
  logout,
  resendVerificationEmail,
  sendPasswordReset,
} from './services/googleAuth';
import { getPostAuthView, mapAuthErrorMessage } from './utils/authValidation';
import { hasSharedAccess, recordActivity } from './services/accessControl';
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
import { PrintableGuide } from './components/PrintableGuide';
import { AuthLoadingScreen, SignedOutScreen } from './components/SignedOutScreen';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { AccessManagementModal } from './components/AccessManagementModal';

const STORAGE_KEY = 'aoc-visual-photo-hub-v1';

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
  const hasLoggedViewRef = useRef(false);
  const hasRedirectedAfterAuthRef = useRef(false);

  // Modals
  const [lightboxCardId, setLightboxCardId] = useState<string | null>(null);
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
    shouldRedirect = false
  ) => {
    setAuthUser(session.user);
    setAccessToken(session.accessToken);
    if (!session.user.emailVerified) {
      setPendingVerificationUser(session.user);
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
      const approved = await hasSharedAccess(session.user);
      if (!approved) {
        await logout();
        clearAccessToken();
        setAuthUser(null);
        setAccessToken(null);
        setPendingVerificationUser(null);
        setNeedsAuth(true);
        setAuthNoticeTone('info');
        setAuthNotice(
          state.language === 'km'
            ? 'គណនីរបស់អ្នកត្រូវបានផ្ទៀងផ្ទាត់រួចហើយ។ សូមរង់ចាំការអនុញ្ញាតចូលប្រើពីក្រុមការងារ។'
            : 'Your account is verified and awaiting access approval from the guide team.'
        );
        return;
      }

      const resolvedRole = resolveAccessRole(session.user.email, session.user.emailVerified);
      setPendingVerificationUser(null);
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

  const handleRegister = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<boolean> => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      const createdUser = await emailRegister(fullName, email, password);
      setPendingVerificationUser(createdUser);
      setAuthNoticeTone('success');
      setAuthNotice(
        state.language === 'km'
          ? 'បានបង្កើតគណនីរួចរាល់! សូមពិនិត្យអ៊ីមែលរបស់អ្នក ដើម្បីចុចតំណផ្ទៀងផ្ទាត់មុនពេលចូលប្រើ។'
          : 'Account created! Please check your inbox and verify your email address before signing in.'
      );
      return true;
    } catch (err) {
      setAuthNoticeTone('warning');
      setAuthNotice(mapAuthErrorMessage(err, state.language, 'register'));
      return false;
    } finally {
      setIsSigningIn(false);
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
  const activeLightboxIndex = lightboxCardId
    ? filteredList.findIndex((c) => c.id === lightboxCardId)
    : -1;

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

  if (isCheckingAuth) {
    return <AuthLoadingScreen language={state.language} />;
  }

  if (needsAuth || !authUser) {
    return (
      <SignedOutScreen
        language={state.language}
        isSigningIn={isSigningIn}
        notice={authNotice}
        noticeTone={authNoticeTone}
        pendingVerificationEmail={pendingVerificationUser?.email ?? null}
        isResendingVerification={isResendingVerification}
        onGoogleSignIn={() => void handleSignIn()}
        onEmailSignIn={handleEmailSignIn}
        onRegister={handleRegister}
        onResetPassword={handleResetPassword}
        onResendVerification={handleResendVerification}
        onClearNotice={() => {
          setAuthNotice(null);
          setPendingVerificationUser(null);
        }}
        onToggleLanguage={handleToggleLanguage}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#141413]">
      <Header
        activeView={activeView}
        language={state.language}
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
        onOpenAccess={() => {
          if (canEdit) setAccessModalOpen(true);
        }}
        onOpenDrive={() => {
          handleOpenDrive();
        }}
        onSignOut={() => void handleSignOut()}
      />

      <main className="no-print flex-1">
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
            onPrintGuide={() => window.print()}
            onOpenAdmin={(tab = 'edit') => {
              if (canEdit) setAdminState({ open: true, tab, cardId: undefined });
            }}
            onOpenDrive={() => {
              handleOpenDrive();
            }}
          />
        )}

        {activeView === 'guide' && <CompositionGuideView language={state.language} />}

        {activeView === 'ethics' && (
          <EthicsView
            language={state.language}
            consentChecks={consentChecksSet}
            onToggleConsentCheck={handleToggleConsentCheck}
          />
        )}
      </main>

      {/* Clean quiet footer */}
      <footer className="no-print border-t border-[#E4E2DC] bg-[#FAFAF8] mt-16">
        <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5A5851]">
          <p className="font-medium text-[#141413]">{copy.footerOrg}</p>
          <p>{copy.footerMessage}</p>
        </div>
      </footer>

      {/* Printable project field guide (visible only when printing) */}
      <PrintableGuide
        language={state.language}
        projects={projects}
        selectedProject={selectedProject}
        catalogue={catalogue}
        coveredIds={coveredSet}
      />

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
  );
}
