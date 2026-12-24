import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canUseCachedFirestoreData,
  createAccessGrantEntry,
  getLatestTimestampMs,
  isCircuitBreakerOpen,
  isFirestoreQuotaError,
  isGrantCacheValid,
  isTransientFirestoreError,
  mergeUniqueRecordsById,
  nextCircuitBreakerUntil,
  QUOTA_CIRCUIT_COOLDOWN_MS,
  retryTransientFirestoreRead,
  sanitizeActivityText,
  shouldSkipInitialViewLog,
  TRANSIENT_CIRCUIT_COOLDOWN_MS,
} from './firestoreResilience';

test('classifies quota errors without retrying them', async () => {
  const error = { code: 'resource-exhausted' };
  assert.equal(isFirestoreQuotaError(error), true);
  assert.equal(isTransientFirestoreError(error), false);
  assert.equal(canUseCachedFirestoreData(error), true);

  let attempts = 0;
  await assert.rejects(() =>
    retryTransientFirestoreRead(
      async () => {
        attempts += 1;
        throw error;
      },
      { delayMs: 0, online: true }
    )
  );
  assert.equal(attempts, 1, 'quota errors must never trigger automatic retries');
});

test('retries temporary network errors exactly once when online', async () => {
  const error = { code: 'firestore/unavailable' };
  assert.equal(isFirestoreQuotaError(error), false);
  assert.equal(isTransientFirestoreError(error), true);
  assert.equal(canUseCachedFirestoreData(error), true);

  let attempts = 0;
  const result = await retryTransientFirestoreRead(
    async () => {
      attempts += 1;
      if (attempts === 1) throw error;
      return 'ok';
    },
    { delayMs: 0, online: true }
  );
  assert.equal(result, 'ok');
  assert.equal(attempts, 2);

  let offlineAttempts = 0;
  await assert.rejects(() =>
    retryTransientFirestoreRead(
      async () => {
        offlineAttempts += 1;
        throw error;
      },
      { delayMs: 0, online: false }
    )
  );
  assert.equal(offlineAttempts, 1, 'offline reads must not retry');
});

test('computes circuit breaker cooldowns for quota and transient failures', () => {
  const now = 1_000_000;
  assert.equal(nextCircuitBreakerUntil({ code: 'resource-exhausted' }, now), now + QUOTA_CIRCUIT_COOLDOWN_MS);
  assert.equal(nextCircuitBreakerUntil({ code: 'unavailable' }, now), now + TRANSIENT_CIRCUIT_COOLDOWN_MS);
  assert.equal(nextCircuitBreakerUntil({ code: 'permission-denied' }, now), null);

  assert.equal(isCircuitBreakerOpen(now + 1000, now), true);
  assert.equal(isCircuitBreakerOpen(now - 1, now), false);
});

test('validates persistent access grant cache TTL and stale fallback rules', () => {
  const now = 5_000_000;
  const entry = createAccessGrantEntry('viewer@example.org', true, now, 60_000);
  assert.equal(isGrantCacheValid(entry, 'viewer@example.org', now + 1000), true);
  assert.equal(isGrantCacheValid(entry, 'other@example.org', now + 1000), false);
  assert.equal(isGrantCacheValid(entry, 'viewer@example.org', now + 61_000, false), false);
  assert.equal(isGrantCacheValid(entry, 'viewer@example.org', now + 61_000, true), true);

  const denied = createAccessGrantEntry('denied@example.org', false, now, 60_000);
  assert.equal(isGrantCacheValid(denied, 'denied@example.org', now + 61_000, true), false);
});

test('sanitizes activity text and skips redundant initial dashboard view log', () => {
  assert.equal(sanitizeActivityText('   '), null);
  assert.equal(sanitizeActivityText(null), null);
  assert.equal(sanitizeActivityText('  hello  ', 10), 'hello');
  assert.equal(sanitizeActivityText('a'.repeat(150), 120)?.length, 120);

  assert.equal(shouldSkipInitialViewLog('dashboard', false), true);
  assert.equal(shouldSkipInitialViewLog('library', false), false);
  assert.equal(shouldSkipInitialViewLog('dashboard', true), false);
});

test('merges incremental delta activity records uniquely in descending order', () => {
  const existing = [
    { id: 'b', occurredAtMs: 2000, label: 'old-b' },
    { id: 'a', occurredAtMs: 1000, label: 'old-a' },
  ];
  const incoming = [
    { id: 'c', occurredAtMs: 3000, label: 'new-c' },
    { id: 'b', occurredAtMs: 2000, label: 'updated-b' },
  ];

  const merged = mergeUniqueRecordsById(incoming, existing);
  assert.deepEqual(
    merged.map((item) => item.id),
    ['c', 'b', 'a']
  );
  assert.equal(merged[1].label, 'updated-b');
  assert.equal(getLatestTimestampMs(merged), 3000);
  assert.equal(getLatestTimestampMs([]), null);
});
