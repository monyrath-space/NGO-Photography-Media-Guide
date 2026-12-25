import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ActivityRecordLike,
  buildActivityCsv,
  buildActivityThrottleKey,
  escapeCsvCell,
  filterActivityItems,
  formatProjectActivityDetail,
  formatReferenceActivityDetail,
  pruneThrottleMap,
  summarizeActivityByUser,
} from './activityLog';

test('scopes activity throttle keys per item for views and completions', () => {
  const keyA = buildActivityThrottleKey('User@Example.org', 'covered_reference', 'WAP 01 · Village');
  const keyB = buildActivityThrottleKey('user@example.org', 'covered_reference', 'WAP 02 · Pump');
  assert.notEqual(keyA, keyB, 'different completed references must track separately');

  const signInA = buildActivityThrottleKey('user@example.org', 'signed_in', null);
  const signInB = buildActivityThrottleKey('USER@example.org', 'signed_in', 'ignored');
  assert.equal(signInA, signInB);
});

test('prunes stored throttle map to newest bounded entries', () => {
  const pruned = pruneThrottleMap({ a: 100, b: 300, c: 200, d: 400 }, 2);
  assert.deepEqual(Object.keys(pruned).sort(), ['b', 'd']);
});

test('formats reference and project activity detail strings within 120 chars', () => {
  assert.equal(
    formatReferenceActivityDetail('wap', 3, 'Water source check'),
    'WAP 03 · Water source check'
  );
  assert.equal(
    formatProjectActivityDetail('WAP', 'Water Access Project'),
    'WAP — Water Access Project'
  );
  assert.equal(formatReferenceActivityDetail('wap', 1, 'x'.repeat(200)).length, 120);
});

test('filters activity items and summarizes counts per user accurately', () => {
  const records: ActivityRecordLike[] = [
    {
      id: '1',
      email: 'alice@ngo.org',
      displayName: 'Alice',
      action: 'viewed_reference',
      detail: 'WAP 01 · Village',
      occurredAtMs: 1000,
    },
    {
      id: '2',
      email: 'alice@ngo.org',
      displayName: 'Alice',
      action: 'covered_reference',
      detail: 'WAP 01 · Village',
      occurredAtMs: 2000,
    },
    {
      id: '3',
      email: 'bob@ngo.org',
      displayName: 'Bob',
      action: 'viewed_project',
      detail: 'FEP — Family Empowerment Project',
      occurredAtMs: 3000,
    },
  ];

  assert.equal(filterActivityItems(records, { category: 'viewed' }).length, 2);
  assert.equal(filterActivityItems(records, { category: 'completed' }).length, 1);
  assert.equal(filterActivityItems(records, { email: 'alice@ngo.org' }).length, 2);
  assert.equal(filterActivityItems(records, { query: 'empowerment' }).length, 1);

  const summaries = summarizeActivityByUser(records);
  assert.equal(summaries[0].email, 'bob@ngo.org');
  assert.equal(summaries[0].viewCount, 1);
  assert.equal(summaries[0].completedCount, 0);
  assert.equal(summaries[1].email, 'alice@ngo.org');
  assert.equal(summaries[1].viewCount, 1);
  assert.equal(summaries[1].completedCount, 1);
  assert.equal(summaries[1].lastActiveMs, 2000);
});

test('neutralizes spreadsheet formulas in CSV export cells', () => {
  assert.equal(escapeCsvCell('=CMD()'), `"'=CMD()"`);
  assert.equal(escapeCsvCell('Alice "A"'), '"Alice ""A"""');

  const csv = buildActivityCsv(
    [
      {
        id: '1',
        email: 'alice@ngo.org',
        displayName: 'Alice',
        action: 'covered_reference',
        detail: 'WAP 01 · Village',
        occurredAtMs: 1000,
      },
    ],
    () => 'Completed reference',
    () => 'Dec 25, 2026'
  );
  assert.match(csv, /^"Date & Time","User Name","Email","Action","Details"/);
  assert.match(csv, /"Completed reference"/);
  assert.match(csv, /"WAP 01 · Village"/);
});
