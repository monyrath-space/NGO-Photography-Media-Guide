import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocFromCache,
  getDocs,
  getDocsFromCache,
  limit,
  orderBy,
  Query,
  QueryConstraint,
  QueryDocumentSnapshot,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  where,
} from 'firebase/firestore';
import { isOwnerAccount, normalizeEmail } from '../utils/authAccess';
import {
  ACCESS_GRANT_CACHE_TTL_MS,
  canUseCachedFirestoreData,
  createAccessGrantEntry,
  DEFAULT_ACTIVITY_MAX_DETAIL_LENGTH,
  DEFAULT_DISPLAY_NAME_MAX_LENGTH,
  FirestoreDataSource,
  getLatestTimestampMs,
  isCircuitBreakerOpen,
  isFirestoreQuotaError,
  isGrantCacheValid,
  mergeUniqueRecordsById,
  nextCircuitBreakerUntil,
  PersistedAccessGrant,
  retryTransientFirestoreRead,
  sanitizeActivityText,
} from '../utils/firestoreResilience';
import {
  ActivityAction,
  buildActivityThrottleKey,
  pruneThrottleMap,
} from '../utils/activityLog';
import { sanitizeAccessRequestNote } from '../utils/authValidation';
import { db } from './googleAuth';

export type { ActivityAction };

const SHARED_USERS_COLLECTION = 'hubSharedUsers';
const ACCESS_REQUESTS_COLLECTION = 'hubAccessRequests';
const ACTIVITY_COLLECTION = 'hubActivity';
const OWNER_LIST_CACHE_TTL_MS = 2 * 60 * 1000;
const SHARED_USERS_PAGE_SIZE = 50;
const ACCESS_REQUESTS_PAGE_SIZE = 50;
const ACTIVITY_PAGE_SIZE = 25;
const ACTIVITY_DELTA_LIMIT = 25;
const ACTIVITY_THROTTLE_KEY = 'ngo-photo-guide-activity-throttle-v2';
const ACCESS_GRANT_CACHE_KEY = 'ngo-photo-guide-access-grants-v1';
const WRITE_CIRCUIT_KEY = 'ngo-photo-guide-write-circuit-v1';

export interface SharedUser {
  email: string;
  invitedAt: Timestamp | null;
  invitedBy: string;
}

export interface SharedUsersPage {
  items: SharedUser[];
  cursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
  source: FirestoreDataSource;
  quotaLimited: boolean;
}

export interface UserActivity {
  id: string;
  email: string;
  displayName: string;
  action: ActivityAction;
  detail: string | null;
  occurredAt: Timestamp | null;
}

export interface ActivityPage {
  items: UserActivity[];
  cursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
  source: FirestoreDataSource;
  quotaLimited: boolean;
}

export interface AccessRequest {
  email: string;
  userId: string;
  displayName: string;
  note: string | null;
  requestedAt: Timestamp | null;
}

export interface AccessRequestsPage {
  items: AccessRequest[];
  cursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
  source: FirestoreDataSource;
  quotaLimited: boolean;
}

interface TimedValue<T> {
  value: T;
  expiresAt: number;
}

const accessChecksInFlight = new Map<string, Promise<boolean>>();
const approvedAccessCache = new Map<string, PersistedAccessGrant>();
let sharedUsersPageCache: TimedValue<SharedUsersPage> | null = null;
let accessRequestsPageCache: TimedValue<AccessRequestsPage> | null = null;
let firstActivityPageCache: TimedValue<ActivityPage> | null = null;
let sharedUsersInFlight: Promise<SharedUsersPage> | null = null;
let accessRequestsInFlight: Promise<AccessRequestsPage> | null = null;
let activityFirstPageInFlight: Promise<ActivityPage> | null = null;
let activityDeltaInFlight: Promise<ActivityPage> | null = null;
let memoryWriteCircuitUntil = 0;

const activityThrottleMs: Record<ActivityAction, number> = {
  // Viewer writes also trigger one security-rule `exists()` read, so throttle repeat hits per item.
  signed_in: 6 * 60 * 60 * 1000,
  opened_view: 15 * 60 * 1000,
  viewed_project: 30 * 60 * 1000,
  viewed_reference: 30 * 60 * 1000,
  covered_reference: 15 * 60 * 1000,
  uncovered_reference: 15 * 60 * 1000,
  // Owner access mutations are rare and remain individually auditable.
  shared_user: 0,
  revoked_user: 0,
};

function requireVerifiedEmail(user: User): string {
  const email = normalizeEmail(user.email);
  if (!user.emailVerified || !email) {
    throw new Error('Use a verified Google email address to access this guide.');
  }
  return email;
}

function isOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Cache persistence is best-effort and must never break the guide.
  }
}

function getWriteCircuitUntil(): number {
  try {
    const stored = Number(window.localStorage.getItem(WRITE_CIRCUIT_KEY) ?? '0');
    return Math.max(memoryWriteCircuitUntil, Number.isFinite(stored) ? stored : 0);
  } catch {
    return memoryWriteCircuitUntil;
  }
}

function setWriteCircuitUntil(until: number): void {
  memoryWriteCircuitUntil = until;
  try {
    window.localStorage.setItem(WRITE_CIRCUIT_KEY, String(until));
  } catch {
    // Best effort only.
  }
}

function readPersistedGrant(email: string): PersistedAccessGrant | null {
  const mem = approvedAccessCache.get(email);
  if (mem) return mem;
  const all = readJsonStorage<Record<string, PersistedAccessGrant>>(ACCESS_GRANT_CACHE_KEY, {});
  const entry = all[email];
  if (entry) {
    approvedAccessCache.set(email, entry);
    return entry;
  }
  return null;
}

function persistGrant(email: string, approved: boolean): void {
  const entry = createAccessGrantEntry(email, approved, Date.now(), ACCESS_GRANT_CACHE_TTL_MS);
  approvedAccessCache.set(email, entry);
  const all = readJsonStorage<Record<string, PersistedAccessGrant>>(ACCESS_GRANT_CACHE_KEY, {});
  all[email] = entry;
  writeJsonStorage(ACCESS_GRANT_CACHE_KEY, all);
}

function clearPersistedGrant(email: string): void {
  approvedAccessCache.delete(email);
  const all = readJsonStorage<Record<string, PersistedAccessGrant>>(ACCESS_GRANT_CACHE_KEY, {});
  if (email in all) {
    delete all[email];
    writeJsonStorage(ACCESS_GRANT_CACHE_KEY, all);
  }
}

function readActivityThrottle(): Record<string, number> {
  return readJsonStorage<Record<string, number>>(ACTIVITY_THROTTLE_KEY, {});
}

function isActivityThrottled(email: string, action: ActivityAction, detail: string | null): boolean {
  const interval = activityThrottleMs[action];
  if (!interval) return false;
  const key = buildActivityThrottleKey(email, action, detail);
  const lastRecorded = readActivityThrottle()[key] ?? 0;
  return Date.now() - lastRecorded < interval;
}

function markActivityRecorded(email: string, action: ActivityAction, detail: string | null): void {
  const stored = readActivityThrottle();
  stored[buildActivityThrottleKey(email, action, detail)] = Date.now();
  writeJsonStorage(ACTIVITY_THROTTLE_KEY, pruneThrottleMap(stored));
}

async function getDocumentWithCachedFallback(reference: ReturnType<typeof doc>) {
  if (!isOnline()) {
    const cached = await getDocFromCache(reference);
    return { snapshot: cached, source: 'cache' as FirestoreDataSource, quotaLimited: false };
  }
  try {
    const snapshot = await retryTransientFirestoreRead(() => getDoc(reference));
    return { snapshot, source: 'server' as FirestoreDataSource, quotaLimited: false };
  } catch (error) {
    if (!canUseCachedFirestoreData(error)) throw error;
    try {
      const cached = await getDocFromCache(reference);
      return {
        snapshot: cached,
        source: 'cache' as FirestoreDataSource,
        quotaLimited: isFirestoreQuotaError(error),
      };
    } catch {
      throw error;
    }
  }
}

async function getQueryWithCachedFallback<T extends DocumentData>(sourceQuery: Query<T>) {
  if (!isOnline()) {
    const snapshot = await getDocsFromCache(sourceQuery);
    return { snapshot, source: 'cache' as FirestoreDataSource, quotaLimited: false };
  }
  try {
    const snapshot = await retryTransientFirestoreRead(() => getDocs(sourceQuery));
    return { snapshot, source: 'server' as FirestoreDataSource, quotaLimited: false };
  } catch (error) {
    if (!canUseCachedFirestoreData(error)) throw error;
    const isQuota = isFirestoreQuotaError(error);
    try {
      const snapshot = await getDocsFromCache(sourceQuery);
      return { snapshot, source: 'cache' as FirestoreDataSource, quotaLimited: isQuota };
    } catch {
      throw error;
    }
  }
}

function mapSharedUser(item: QueryDocumentSnapshot<DocumentData>): SharedUser {
  const data = item.data();
  return {
    email: String(data.email ?? item.id),
    invitedAt: data.invitedAt instanceof Timestamp ? data.invitedAt : null,
    invitedBy: String(data.invitedBy ?? ''),
  };
}

function mapActivity(item: QueryDocumentSnapshot<DocumentData>): UserActivity {
  const data = item.data();
  return {
    id: item.id,
    email: String(data.email ?? ''),
    displayName: String(data.displayName ?? ''),
    action: data.action as ActivityAction,
    detail: typeof data.detail === 'string' ? data.detail : null,
    occurredAt: data.occurredAt instanceof Timestamp ? data.occurredAt : null,
  };
}

function toTimestampedActivity(item: UserActivity): UserActivity & { occurredAtMs: number | null } {
  return {
    ...item,
    occurredAtMs: item.occurredAt ? item.occurredAt.toMillis() : null,
  };
}

function mapAccessRequest(item: QueryDocumentSnapshot<DocumentData>): AccessRequest {
  const data = item.data();
  return {
    email: String(data.email ?? item.id),
    userId: String(data.userId ?? ''),
    displayName: String(data.displayName ?? ''),
    note: typeof data.note === 'string' ? data.note : null,
    requestedAt: data.requestedAt instanceof Timestamp ? data.requestedAt : null,
  };
}

/** Invalidates only owner-management list caches after a sharing or request change. */
export function invalidateAccessControlCache(): void {
  sharedUsersPageCache = null;
  accessRequestsPageCache = null;
  firstActivityPageCache = null;
}

/**
 * Uses a persistent, de-duplicated access-grant cache (never stores OAuth tokens)
 * to avoid a Firestore read on every page reload. Stale positive grants are used
 * only as a graceful offline/quota fallback; normal expiry re-verifies with Firestore.
 */
export async function hasSharedAccess(user: User, forceRefresh = false): Promise<boolean> {
  const email = requireVerifiedEmail(user);
  if (isOwnerAccount(email, user.emailVerified)) return true;

  const cachedGrant = readPersistedGrant(email);
  if (!forceRefresh && isGrantCacheValid(cachedGrant, email)) {
    return Boolean(cachedGrant?.approved);
  }

  const existing = accessChecksInFlight.get(email);
  if (existing) return existing;

  const request = getDocumentWithCachedFallback(doc(db, SHARED_USERS_COLLECTION, email))
    .then(({ snapshot }) => {
      const approved = snapshot.exists();
      persistGrant(email, approved);
      return approved;
    })
    .catch((error) => {
      if (canUseCachedFirestoreData(error) || !isOnline()) {
        if (isGrantCacheValid(cachedGrant, email, Date.now(), true)) {
          return true;
        }
      }
      throw error;
    })
    .finally(() => accessChecksInFlight.delete(email));

  accessChecksInFlight.set(email, request);
  return request;
}

export async function addSharedUser(email: string, owner: User): Promise<SharedUser> {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Enter a valid Google email address.');
  }

  const ownerEmail = requireVerifiedEmail(owner);
  await setDoc(doc(db, SHARED_USERS_COLLECTION, normalizedEmail), {
    email: normalizedEmail,
    invitedAt: serverTimestamp(),
    invitedBy: ownerEmail,
  });
  invalidateAccessControlCache();
  return { email: normalizedEmail, invitedAt: null, invitedBy: ownerEmail };
}

export async function removeSharedUser(email: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email);
  await deleteDoc(doc(db, SHARED_USERS_COLLECTION, normalizedEmail));
  clearPersistedGrant(normalizedEmail);
  invalidateAccessControlCache();
}

/**
 * Checks whether the signed-in verified user already has a pending access request
 * keyed by their normalized email (at most 1 document per user).
 */
export async function getMyAccessRequest(user: User): Promise<AccessRequest | null> {
  const email = requireVerifiedEmail(user);
  const { snapshot } = await getDocumentWithCachedFallback(
    doc(db, ACCESS_REQUESTS_COLLECTION, email)
  );
  if (!snapshot.exists()) return null;
  const data = snapshot.data();
  return {
    email: String(data.email ?? snapshot.id),
    userId: String(data.userId ?? user.uid),
    displayName: String(data.displayName ?? ''),
    note: typeof data.note === 'string' ? data.note : null,
    requestedAt: data.requestedAt instanceof Timestamp ? data.requestedAt : null,
  };
}

/**
 * Submits or updates the signed-in verified user's single access request document.
 * Never auto-retries to protect free-tier write quotas.
 */
export async function submitAccessRequest(
  user: User,
  note: string | null = null
): Promise<AccessRequest> {
  const email = requireVerifiedEmail(user);
  const safeDisplayName = sanitizeActivityText(user.displayName, DEFAULT_DISPLAY_NAME_MAX_LENGTH) ?? '';
  const safeNote = sanitizeAccessRequestNote(note);

  await setDoc(doc(db, ACCESS_REQUESTS_COLLECTION, email), {
    email,
    userId: user.uid,
    displayName: safeDisplayName,
    note: safeNote,
    requestedAt: serverTimestamp(),
  });
  return {
    email,
    userId: user.uid,
    displayName: safeDisplayName,
    note: safeNote,
    requestedAt: Timestamp.now(),
  };
}

/** Owner-only deletion of a pending access request after approval or decline. */
export async function deleteAccessRequest(email: string): Promise<void> {
  const normalizedEmail = normalizeEmail(email);
  await deleteDoc(doc(db, ACCESS_REQUESTS_COLLECTION, normalizedEmail));
  accessRequestsPageCache = null;
}

/**
 * Owner-only paginated pending access requests query with in-flight deduplication
 * and IndexedDB offline fallback.
 */
export async function listAccessRequestsPage(
  after: QueryDocumentSnapshot<DocumentData> | null = null,
  forceRefresh = false
): Promise<AccessRequestsPage> {
  if (
    !after &&
    !forceRefresh &&
    accessRequestsPageCache &&
    accessRequestsPageCache.expiresAt > Date.now()
  ) {
    return accessRequestsPageCache.value;
  }
  if (!after && !forceRefresh && accessRequestsInFlight) {
    return accessRequestsInFlight;
  }

  const fetchPromise = (async (): Promise<AccessRequestsPage> => {
    const constraints: QueryConstraint[] = [orderBy('requestedAt', 'desc')];
    if (after) constraints.push(startAfter(after));
    constraints.push(limit(ACCESS_REQUESTS_PAGE_SIZE));
    const { snapshot, source, quotaLimited } = await getQueryWithCachedFallback(
      query(collection(db, ACCESS_REQUESTS_COLLECTION), ...constraints)
    );
    const page: AccessRequestsPage = {
      items: snapshot.docs.map(mapAccessRequest),
      cursor: snapshot.docs.at(-1) ?? null,
      hasMore: snapshot.docs.length === ACCESS_REQUESTS_PAGE_SIZE,
      source,
      quotaLimited,
    };
    if (!after) {
      accessRequestsPageCache = { value: page, expiresAt: Date.now() + OWNER_LIST_CACHE_TTL_MS };
    }
    return page;
  })();

  if (!after && !forceRefresh) {
    accessRequestsInFlight = fetchPromise.finally(() => {
      accessRequestsInFlight = null;
    });
    return accessRequestsInFlight;
  }
  return fetchPromise;
}

/**
 * Owner-only paginated shared-users query with in-flight deduplication and
 * IndexedDB cache fallback. Never loads unbounded collections.
 */
export async function listSharedUsersPage(
  after: QueryDocumentSnapshot<DocumentData> | null = null,
  forceRefresh = false
): Promise<SharedUsersPage> {
  if (!after && !forceRefresh && sharedUsersPageCache && sharedUsersPageCache.expiresAt > Date.now()) {
    return sharedUsersPageCache.value;
  }
  if (!after && !forceRefresh && sharedUsersInFlight) {
    return sharedUsersInFlight;
  }

  const fetchPromise = (async (): Promise<SharedUsersPage> => {
    const constraints: QueryConstraint[] = [orderBy('email', 'asc')];
    if (after) constraints.push(startAfter(after));
    constraints.push(limit(SHARED_USERS_PAGE_SIZE));
    const { snapshot, source, quotaLimited } = await getQueryWithCachedFallback(
      query(collection(db, SHARED_USERS_COLLECTION), ...constraints)
    );
    const page: SharedUsersPage = {
      items: snapshot.docs.map(mapSharedUser),
      cursor: snapshot.docs.at(-1) ?? null,
      hasMore: snapshot.docs.length === SHARED_USERS_PAGE_SIZE,
      source,
      quotaLimited,
    };
    if (!after) {
      sharedUsersPageCache = { value: page, expiresAt: Date.now() + OWNER_LIST_CACHE_TTL_MS };
    }
    return page;
  })();

  if (!after && !forceRefresh) {
    sharedUsersInFlight = fetchPromise.finally(() => {
      sharedUsersInFlight = null;
    });
    return sharedUsersInFlight;
  }
  return fetchPromise;
}

/** Convenience wrapper returning the first page of shared users. */
export async function listSharedUsers(forceRefresh = false): Promise<SharedUser[]> {
  const page = await listSharedUsersPage(null, forceRefresh);
  return page.items;
}

/**
 * Writes activity only when it adds audit value. Noncritical writes are strongly
 * throttled, sanitized, never retried, and paused across reloads via a persistent
 * circuit breaker after quota or transient errors.
 */
export async function recordActivity(
  user: User,
  action: ActivityAction,
  detail: string | null = null
): Promise<boolean> {
  const email = requireVerifiedEmail(user);
  const safeDetail = sanitizeActivityText(detail, DEFAULT_ACTIVITY_MAX_DETAIL_LENGTH);
  if (
    !isOnline() ||
    isCircuitBreakerOpen(getWriteCircuitUntil()) ||
    isActivityThrottled(email, action, safeDetail)
  ) {
    return false;
  }

  try {
    await addDoc(collection(db, ACTIVITY_COLLECTION), {
      email,
      userId: user.uid,
      displayName: sanitizeActivityText(user.displayName, DEFAULT_DISPLAY_NAME_MAX_LENGTH) ?? '',
      action,
      detail: safeDetail,
      occurredAt: serverTimestamp(),
    });
    markActivityRecorded(email, action, safeDetail);
    return true;
  } catch (error) {
    // Never retry writes automatically: a retry wastes quota and risks duplicate entries.
    const nextUntil = nextCircuitBreakerUntil(error);
    if (nextUntil !== null) {
      setWriteCircuitUntil(nextUntil);
    }
    return false;
  }
}

/** Returns only one activity page at a time with in-flight deduplication and offline cache fallback. */
export async function listRecentActivityPage(
  after: QueryDocumentSnapshot<DocumentData> | null = null,
  forceRefresh = false
): Promise<ActivityPage> {
  if (
    !after &&
    !forceRefresh &&
    firstActivityPageCache &&
    firstActivityPageCache.expiresAt > Date.now()
  ) {
    return firstActivityPageCache.value;
  }
  if (!after && !forceRefresh && activityFirstPageInFlight) {
    return activityFirstPageInFlight;
  }

  const fetchPromise = (async (): Promise<ActivityPage> => {
    const constraints: QueryConstraint[] = [orderBy('occurredAt', 'desc')];
    if (after) constraints.push(startAfter(after));
    constraints.push(limit(ACTIVITY_PAGE_SIZE));
    const { snapshot, source, quotaLimited } = await getQueryWithCachedFallback(
      query(collection(db, ACTIVITY_COLLECTION), ...constraints)
    );
    const page: ActivityPage = {
      items: snapshot.docs.map(mapActivity),
      cursor: snapshot.docs.at(-1) ?? null,
      hasMore: snapshot.docs.length === ACTIVITY_PAGE_SIZE,
      source,
      quotaLimited,
    };
    if (!after) {
      firstActivityPageCache = { value: page, expiresAt: Date.now() + OWNER_LIST_CACHE_TTL_MS };
    }
    return page;
  })();

  if (!after && !forceRefresh) {
    activityFirstPageInFlight = fetchPromise.finally(() => {
      activityFirstPageInFlight = null;
    });
    return activityFirstPageInFlight;
  }
  return fetchPromise;
}

/**
 * Incremental delta sync for activity records: queries only documents newer than
 * the latest already-loaded timestamp, minimizing Firestore reads on refresh.
 * Falls back to cached records cleanly if offline or quota-limited.
 */
export async function syncNewActivitySince(
  existingItems: UserActivity[],
  existingCursor: QueryDocumentSnapshot<DocumentData> | null,
  existingHasMore: boolean
): Promise<ActivityPage> {
  const latestMs = getLatestTimestampMs(existingItems.map(toTimestampedActivity));
  if (latestMs === null) {
    return listRecentActivityPage(null, true);
  }
  if (activityDeltaInFlight) {
    return activityDeltaInFlight;
  }

  activityDeltaInFlight = (async (): Promise<ActivityPage> => {
    const sinceTimestamp = Timestamp.fromMillis(latestMs);
    const deltaQuery = query(
      collection(db, ACTIVITY_COLLECTION),
      where('occurredAt', '>', sinceTimestamp),
      orderBy('occurredAt', 'desc'),
      limit(ACTIVITY_DELTA_LIMIT)
    );

    const { snapshot, source, quotaLimited } = await getQueryWithCachedFallback(deltaQuery);
    const incoming = snapshot.docs.map(mapActivity);
    const merged = mergeUniqueRecordsById(
      incoming.map(toTimestampedActivity),
      existingItems.map(toTimestampedActivity)
    ).map(({ occurredAtMs: _ignored, ...rest }) => rest);

    const page: ActivityPage = {
      items: merged,
      cursor: existingCursor,
      hasMore: existingHasMore,
      source,
      quotaLimited,
    };
    firstActivityPageCache = { value: page, expiresAt: Date.now() + OWNER_LIST_CACHE_TTL_MS };
    return page;
  })().finally(() => {
    activityDeltaInFlight = null;
  });

  return activityDeltaInFlight;
}
