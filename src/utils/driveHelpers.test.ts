import test from 'node:test';
import assert from 'node:assert/strict';
import { OWNER_EMAIL, isOwnerAccount, resolveAccessRole } from './authAccess';
import {
  PROJECT_FOLDER_NAMES,
  buildPhotoFileName,
  escapeDriveQueryValue,
  isAllowedLocalImageUrl,
  isSafeDriveUrl,
  isValidEmail,
} from './driveHelpers';

test('owner access requires verified exact owner email match', () => {
  assert.equal(isOwnerAccount(OWNER_EMAIL, true), true);
  assert.equal(isOwnerAccount('  MONYRATHKET@gmail.com ', true), true);
  assert.equal(isOwnerAccount(OWNER_EMAIL, false), false);
  assert.equal(isOwnerAccount(OWNER_EMAIL, undefined), false);
  assert.equal(isOwnerAccount('viewer@example.com', true), false);
  assert.equal(isOwnerAccount(null, true), false);

  assert.equal(resolveAccessRole(OWNER_EMAIL, true), 'owner');
  assert.equal(resolveAccessRole('colleague@aoc.org', true), 'viewer');
});

test('all 6 projects map to dedicated Google Drive folder names', () => {
  assert.equal(Object.keys(PROJECT_FOLDER_NAMES).length, 6);
  assert.match(PROJECT_FOLDER_NAMES.WAP, /^WAP/);
  assert.match(PROJECT_FOLDER_NAMES.ACTS, /^ACTS/);
  assert.match(PROJECT_FOLDER_NAMES.FEP, /^FEP/);
  assert.match(PROJECT_FOLDER_NAMES.THC, /^THC/);
  assert.match(PROJECT_FOLDER_NAMES.CLD, /^CLD/);
  assert.match(PROJECT_FOLDER_NAMES.TEAM, /^Team/);
});

test('buildPhotoFileName creates clean portable filenames', () => {
  assert.equal(
    buildPhotoFileName('WAP', 1, 'Rural village environment', 'image/jpeg'),
    'WAP_01_Rural_village_environment.jpg'
  );
  assert.equal(
    buildPhotoFileName('Team', 12, 'Staff: Q1/Q2 "Review"?', 'image/png'),
    'TEAM_12_Staff_Q1Q2_Review.png'
  );
});

test('escapeDriveQueryValue escapes single quotes and backslashes', () => {
  assert.equal(escapeDriveQueryValue("O'Connor\\Hub"), "O\\'Connor\\\\Hub");
});

test('isValidEmail validates sharing email addresses safely', () => {
  assert.equal(isValidEmail('viewer@example.org'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('   '), false);
});

test('isSafeDriveUrl allows only HTTPS Google Drive links', () => {
  assert.equal(isSafeDriveUrl('https://drive.google.com/drive/folders/abc123'), true);
  assert.equal(isSafeDriveUrl('https://docs.google.com/document/d/abc'), true);
  assert.equal(isSafeDriveUrl('http://drive.google.com/drive/folders/abc123'), false);
  assert.equal(isSafeDriveUrl('javascript:alert(1)'), false);
  assert.equal(isSafeDriveUrl('https://evil.example.com/drive'), false);
});

test('isAllowedLocalImageUrl blocks external and unsafe schemes', () => {
  assert.equal(isAllowedLocalImageUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isAllowedLocalImageUrl('data:image/jpeg;base64,AAA'), true);
  assert.equal(isAllowedLocalImageUrl('//evil.com/x.jpg'), false);
  assert.equal(isAllowedLocalImageUrl('https://evil.com/x.jpg'), false);
  assert.equal(isAllowedLocalImageUrl('javascript:alert(1)'), false);
});
