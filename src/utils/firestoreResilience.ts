/** Lightweight, SDK-independent Firestore failure classification, caching, throttling, and sync helpers. */
interface ErrorWithCode {
  code?: unknown;
}

export const DEFAULT_ACTIVITY_MAX_DETAIL_LENGTH = 120;
export const DEFAULT_DISPLAY_NAME_MAX_LENGTH = 100;
export const QUOTA_CIRCUIT_COOLDOWN_MS = 60 * 60 * 1000; // 1 hour
export const TRANSIENT_CIRCUIT_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
export const ACCESS_GRANT_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes persistent grant cache
export const MAX_LOCAL_CACHE_ENTRIES = 200;

export type FirestoreDataSource = 'server' | 'cache';

export interface PersistedAccessGrant {
  email: string;
  approved: boolean;
  checkedAt: number;
  expiresAt: number;
}

export interface TimestampedRecord {
  id: string;
  occurredAtMs: number | null;
}

function getErrorCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    return String((error as ErrorWithCode).code).toLowerCase();
  }
  return '';
}

export function isFirestoreQuotaError(error: unknown): boolean {
  const code = getErrorCode(error);
  return code === 'resource-exhausted' || code === 'firestore/resource-exhausted';
}

export function isTransientFirestoreError(error: unknown): boolean {
  const code = getErrorCode(error);
  return [
    'unavailable',
    'deadline-exceeded',
    'aborted',
    'firestore/unavailable',
    'firestore/deadline-exceeded',
    'firestore/aborted',
  ].includes(code);
}

export function canUseCachedFirestoreData(error: unknown): boolean {
  return isFirestoreQuotaError(error) || isTransientFirestoreError(error);
}

export function isCircuitBreakerOpen(blockedUntil: number, now = Date.now()): boolean {
  return Number.isFinite(blockedUntil) && blockedUntil > now;
}

export function nextCircuitBreakerUntil(error: unknown, now = Date.now()): number | null {
  if (isFirestoreQuotaError(error)) {
    return now + QUOTA_CIRCUIT_COOLDOWN_MS;
  }
  if (isTransientFirestoreError(error)) {
    return now + TRANSIENT_CIRCUIT_COOLDOWN_MS;
  }
  return null;
}

export function isGrantCacheValid(
  entry: Partial<PersistedAccessGrant> | null | undefined,
  email: string,
  now = Date.now(),
  allowStale = false
): boolean {
  if (!entry || entry.email !== email || typeof entry.approved !== 'boolean') {
    return false;
  }
  if (!Number.isFinite(entry.expiresAt) || !Number.isFinite(entry.checkedAt)) {
    return false;
  }
  if (allowStale) {
    return entry.approved === true;
  }
  return (entry.expiresAt as number) > now;
}

export function createAccessGrantEntry(
  email: string,
  approved: boolean,
  now = Date.now(),
  ttlMs = ACCESS_GRANT_CACHE_TTL_MS
): PersistedAccessGrant {
  return {
    email,
    approved,
    checkedAt: now,
    expiresAt: now + ttlMs,
  };
}

export function sanitizeActivityText(
  value: string | null | undefined,
  maxLength = DEFAULT_ACTIVITY_MAX_DETAIL_LENGTH
): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

export function shouldSkipInitialViewLog(
  view: string,
  hasLoggedAnyViewInSession: boolean
): boolean {
  // Opening the guide already emits `signed_in`; skip logging the default landing dashboard twice.
  return !hasLoggedAnyViewInSession && view === 'dashboard';
}

export function mergeUniqueRecordsById<T extends TimestampedRecord>(
  incoming: T[],
  existing: T[],
  maxItems = MAX_LOCAL_CACHE_ENTRIES
): T[] {
  const byId = new Map<string, T>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  for (const item of incoming) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values())
    .sort((a, b) => {
      const timeA = a.occurredAtMs ?? Number.MAX_SAFE_INTEGER;
      const timeB = b.occurredAtMs ?? Number.MAX_SAFE_INTEGER;
      if (timeB !== timeA) return timeB - timeA;
      return b.id.localeCompare(a.id);
    })
    .slice(0, maxItems);
}

export function getLatestTimestampMs(records: TimestampedRecord[]): number | null {
  let latest: number | null = null;
  for (const record of records) {
    if (typeof record.occurredAtMs === 'number' && Number.isFinite(record.occurredAtMs)) {
      if (latest === null || record.occurredAtMs > latest) {
        latest = record.occurredAtMs;
      }
    }
  }
  return latest;
}

function isOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

/**
 * Retries a read once and only for short-lived transport failures. Quota errors
 * deliberately never retry, which prevents a failed request from becoming a burst.
 */
export async function retryTransientFirestoreRead<T>(
  operation: () => Promise<T>,
  options: { delayMs?: number; online?: boolean } = {}
): Promise<T> {
  const delayMs = options.delayMs ?? 300;
  const online = options.online ?? isOnline();
  try {
    return await operation();
  } catch (firstError) {
    if (!online || !isTransientFirestoreError(firstError)) {
      throw firstError;
    }
    await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
    return operation();
  }
}
