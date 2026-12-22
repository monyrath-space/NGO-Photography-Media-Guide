/** Lightweight, SDK-independent Firestore failure classification and retry helpers. */
interface ErrorWithCode {
  code?: unknown;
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

function isOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

/**
 * Retries a read once and only for short-lived transport failures. Quota errors
 * deliberately never retry, which prevents a failed request from becoming a burst.
 */
export async function retryTransientFirestoreRead<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (firstError) {
    if (!isOnline() || !isTransientFirestoreError(firstError)) {
      throw firstError;
    }
    await new Promise<void>((resolve) => window.setTimeout(resolve, 300));
    return operation();
  }
}
