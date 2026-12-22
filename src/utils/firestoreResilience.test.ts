import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canUseCachedFirestoreData,
  isFirestoreQuotaError,
  isTransientFirestoreError,
} from './firestoreResilience';

test('classifies quota errors without retrying them', () => {
  const error = { code: 'resource-exhausted' };
  assert.equal(isFirestoreQuotaError(error), true);
  assert.equal(isTransientFirestoreError(error), false);
  assert.equal(canUseCachedFirestoreData(error), true);
});

test('classifies temporary network errors for one controlled retry', () => {
  const error = { code: 'firestore/unavailable' };
  assert.equal(isFirestoreQuotaError(error), false);
  assert.equal(isTransientFirestoreError(error), true);
  assert.equal(canUseCachedFirestoreData(error), true);
});
