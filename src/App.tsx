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
import { clearAccessToken, googleSignIn, initAuth, logout } from './services/googleAuth';
import { hasSharedAccess, recordActivity } from './services/accessControl';
import { isFirestoreQuotaError, shouldSkipInitialViewLog } from './utils/firestoreResilience';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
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
  const hasLoggedViewRef = useRef(false);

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

  const establishAccess = async (session: { user: User; accessToken: string | null }) => {
    setAuthUser(session.user);
    setAccessToken(session.accessToken);
    try {
      const approved = await hasSharedAccess(session.user);
      if (!approved) {
        await logout();
        clearAccessToken();
        setAuthUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setAuthNotice(
          state.language === 'km'
            ? 'គណនី Google នេះមិនទាន់ទទួលបានសិទ្ធិចូលប្រើទេ។ សូមស្នើសុំឱ្យម្ចាស់កម្មវិធីចែករំលែកការចូលប្រើជាមុនសិន។'
            : 'This Google account has not been given access yet. Ask the hub owner to share access with you.'
        );
        return;
      }

      setNeedsAuth(false);
      setAuthNotice(null);
      void recordActivity(session.user, 'signed_in').catch(() => undefined);
    } catch (error) {
      await logout();
      clearAccessToken();
      setAuthUser(null);
      setAccessToken(null);
      setNeedsAuth(true);
      setAuthNotice(
        isFirestoreQuotaError(error)
          ? state.language === 'km'
            ? 'សេវាទិន្នន័យកំពុងឈានដល់កម្រិតប្រើប្រាស់។ សូមសាកល្បងម្ដងទៀតនៅពេលក្រោយ ឬប្រើឧបករណ៍ដែលធ្លាប់ចូលប្រើរួច។'
            : 'The data service has reached its temporary usage limit. Try again later or use a device that has accessed the guide before.'
          : state.language === 'km'
            ? 'មិនអាចពិនិត្យសិទ្ធិចូលប្រើបានទេ។ សូមសាកល្បងម្តងទៀត ឬទាក់ទងម្ចាស់កម្មវិធី។'
            : 'Access could not be verified. Please try again or contact the hub owner.'
      );
    } finally {
      setIsCheckingAuth(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initAuth(
      (session) => {
        void establishAccess(session);
      },
      () => {
        setAuthUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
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
    try {
      const session = await googleSignIn();
      await establishAccess(session);
    } catch (err) {
      console.error('Google Sign-In failed:', err);
      setAuthNotice(
        state.language === 'km'
          ? 'ការចូលគណនីត្រូវបានបោះបង់ ឬរារាំង។ សូមអនុញ្ញាតផ្ទាំង pop-up ហើយសាកល្បងម្តងទៀត។'
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    clearAccessToken();
    setAuthUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    hasLoggedViewRef.current = false;
    setAdminState((prev) => ({ ...prev, open: false }));
    setDriveModalOpen(false);
    setDriveModalMinimized(false);
    setAccessModalOpen(false);
  };

  const handleReauth = () => {
    clearAccessToken();
    setDriveModalOpen(false);
    setDriveModalMinimized(false);
    setAuthNotice(
      state.language === 'km'
        ? 'វគ្គភ្ជាប់ Google Drive បានផុតកំណត់។ សូមចូលម្តងទៀត។'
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
    void recordActivity(authUser, 'opened_view', activeView).catch(() => undefined);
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

  const handleOpenProject = (projectId: ProjectId | 'ALL') => {
    setSelectedProject(projectId);
    setActiveView('library');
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
    if (isBecomingCovered && authUser && !needsAuth) {
      void recordActivity(authUser, 'covered_reference', id).catch(() => undefined);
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
        onSignIn={() => void handleSignIn()}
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
            onSelectProject={setSelectedProject}
            onSearchChange={setSearchQuery}
            onCategoryChange={setCategoryFilter}
            onOrientationChange={setOrientationFilter}
            onStatusChange={setStatusFilter}
            onResetFilters={handleResetFilters}
            onResetChecklist={handleResetChecklist}
            onOpenCard={(card) => setLightboxCardId(card.id)}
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
