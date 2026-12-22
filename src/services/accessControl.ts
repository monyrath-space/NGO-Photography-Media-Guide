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
} from 'firebase/firestore';
import { isOwnerAccount, normalizeEmail } from '../utils/authAccess';
import {
  canUseCachedFirestoreData,
  isFirestoreQuotaError,
  isTransientFirestoreError,
  retryTransientFirestoreRead,
} from '../utils/firestoreResilience';
import { db } from './googleAuth';

const SHARED_USERS_COLLECTION = 'hubSharedUsers';
const ACTIVITY_COLLECTION = 'hubActivity';
const ACCESS_CACHE_TTL_MS = 5 * 60 * 1000;
const OWNER_LIST_CACHE_TTL_MS = 60 * 1000;
const ACTIVITY_PAGE_SIZE = 25;
const ACTIVITY_THROTTLE_KEY = 'ngo-photo-guide-activity-throttle-v1';

export type ActivityAction =
  | 'signed_in'
  | 'opened_view'
  | 'covered_reference'
  | 'shared_user'
  | 'revoked_user';

export interface SharedUser {
  email: string;
  invitedAt: Timestamp | null;
  invitedBy: string;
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
}

interface TimedValue<T> {
  value: T;
  expiresAt: number;
}

const accessChecksInFlight = new Map<string, Promise<boolean>>();
const approvedAccessCache = new Map<string, TimedValue<boolean>>();
let sharedUsersCache: TimedValue<SharedUser[]> | null = null;
let firstActivityPageCache: TimedValue<ActivityPage> | null = null;
let activityWriteCircuitUntil = 0;

const activityThrottleMs: Record<ActivityAction, number> = {
  // These three actions previously generated one write every sign-in, navigation, and card click.
  signed_in: 6 * 60 * 60 * 1000,
  opened_view: 15 * 60 * 1000,
  covered_reference: 30 * 60 * 1000,
  // Access changes are uncommon and remain individually auditable.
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

function readActivityThrottle(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(ACTIVITY_THROTTLE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed as Record<string, number> : {};
  } catch {
    return {};
  }
}

function writeActivityThrottle(value: Record<string, number>): void {
  try {
    window.localStorage.setItem(ACTIVITY_THROTTLE_KEY, JSON.stringify(value));
  } catch {
    // Tracking is nonessential, so storage failures should never block the guide.
  }
}

function activityThrottleKey(email: string, action: ActivityAction): string {
  return `${email}:${action}`;
}

function isActivityThrottled(email: string, action: ActivityAction): boolean {
  const interval = activityThrottleMs[action];
  if (!interval) return false;
  const lastRecorded = readActivityThrottle()[activityThrottleKey(email, action)] ?? 0;
  return Date.now() - lastRecorded < interval;
}

function markActivityRecorded(email: string, action: ActivityAction): void {
  const stored = readActivityThrottle();
  stored[activityThrottleKey(email, action)] = Date.now();
  writeActivityThrottle(stored);
}

function cacheApprovedAccess(email: string): void {
  approvedAccessCache.set(email, { value: true, expiresAt: Date.now() + ACCESS_CACHE_TTL_MS });
}

async function getDocumentWithCachedFallback(reference: ReturnType<typeof doc>) {
  try {
    return await retryTransientFirestoreRead(() => getDoc(reference));
  } catch (error) {
    if (!canUseCachedFirestoreData(error)) throw error;
    try {
      return await getDocFromCache(reference);
    } catch {
      throw error;
    }
  }
}

async function getQueryWithCachedFallback<T extends DocumentData>(sourceQuery: Query<T>) {
  try {
    return await retryTransientFirestoreRead(() => getDocs(sourceQuery));
  } catch (error) {
    if (!canUseCachedFirestoreData(error)) throw error;
    try {
      return await getDocsFromCache(sourceQuery);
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

/** Invalidates only owner-management list caches after a sharing change. */
export function invalidateAccessControlCache(): void {
  sharedUsersCache = null;
  firstActivityPageCache = null;
}

/**
 * Uses a short, de-duplicated per-session grant cache. A fresh server read is
 * still used once the cache expires; IndexedDB is only used as a fallback when
 * the network or quota is unavailable.
 */
export async function hasSharedAccess(user: User): Promise<boolean> {
  const email = requireVerifiedEmail(user);
  if (isOwnerAccount(email, user.emailVerified)) return true;

  const cached = approvedAccessCache.get(email);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const existing = accessChecksInFlight.get(email);
  if (existing) return existing;

  const request = getDocumentWithCachedFallback(doc(db, SHARED_USERS_COLLECTION, email))
    .then((access) => {
      const approved = access.exists();
      if (approved) cacheApprovedAccess(email);
      return approved;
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
  approvedAccessCache.delete(normalizedEmail);
  invalidateAccessControlCache();
}

/** Owner-only list. Cached for one minute; IndexedDB is used only if the server cannot respond. */
export async function listSharedUsers(forceRefresh = false): Promise<SharedUser[]> {
  if (!forceRefresh && sharedUsersCache && sharedUsersCache.expiresAt > Date.now()) {
    return sharedUsersCache.value;
  }

  const snapshot = await getQueryWithCachedFallback(
    query(collection(db, SHARED_USERS_COLLECTION), orderBy('email', 'asc'), limit(50))
  );
  const users = snapshot.docs.map(mapSharedUser);
  sharedUsersCache = { value: users, expiresAt: Date.now() + OWNER_LIST_CACHE_TTL_MS };
  return users;
}

/**
 * Writes activity only when it adds useful audit value. Noncritical writes are
 * throttled, never retried, and paused after quota or connectivity failures.
 */
export async function recordActivity(
  user: User,
  action: ActivityAction,
  detail: string | null = null
): Promise<boolean> {
  const email = requireVerifiedEmail(user);
  if (!isOnline() || Date.now() < activityWriteCircuitUntil || isActivityThrottled(email, action)) {
    return false;
  }

  try {
    await addDoc(collection(db, ACTIVITY_COLLECTION), {
      email,
      userId: user.uid,
      displayName: user.displayName ?? '',
      action,
      detail,
      occurredAt: serverTimestamp(),
    });
    markActivityRecorded(email, action);
    firstActivityPageCache = null;
    return true;
  } catch (error) {
    // Never retry writes automatically: a retry can create duplicate audit entries.
    if (isFirestoreQuotaError(error)) {
      activityWriteCircuitUntil = Date.now() + 60 * 60 * 1000;
    } else if (isTransientFirestoreError(error)) {
      activityWriteCircuitUntil = Date.now() + 5 * 60 * 1000;
    }
    return false;
  }
}

/** Returns only one activity page at a time rather than eagerly reading 100 documents. */
export async function listRecentActivityPage(
  after: QueryDocumentSnapshot<DocumentData> | null = null,
  forceRefresh = false
): Promise<ActivityPage> {
  if (!after && !forceRefresh && firstActivityPageCache && firstActivityPageCache.expiresAt > Date.now()) {
    return firstActivityPageCache.value;
  }

  const constraints: QueryConstraint[] = [orderBy('occurredAt', 'desc')];
  if (after) constraints.push(startAfter(after));
  constraints.push(limit(ACTIVITY_PAGE_SIZE));
  const snapshot = await getQueryWithCachedFallback(
    query(collection(db, ACTIVITY_COLLECTION), ...constraints)
  );
  const page: ActivityPage = {
    items: snapshot.docs.map(mapActivity),
    cursor: snapshot.docs.at(-1) ?? null,
    hasMore: snapshot.docs.length === ACTIVITY_PAGE_SIZE,
  };
  if (!after) {
    firstActivityPageCache = { value: page, expiresAt: Date.now() + OWNER_LIST_CACHE_TTL_MS };
  }
  return page;
}
