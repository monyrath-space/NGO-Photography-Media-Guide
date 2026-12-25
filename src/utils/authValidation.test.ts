import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPostAuthView,
  isValidAuthEmail,
  mapAuthErrorMessage,
  MAX_REQUEST_NOTE_LENGTH,
  sanitizeAccessRequestNote,
  validateEmailField,
  validateSignInForm,
} from './authValidation';

test('validates email addresses accurately', () => {
  assert.equal(isValidAuthEmail('user@example.org'), true);
  assert.equal(isValidAuthEmail('bad-email'), false);
  assert.equal(isValidAuthEmail(''), false);
  assert.equal(validateEmailField('').valid, false);
  assert.equal(validateEmailField('invalid').valid, false);
  assert.equal(validateEmailField('team@ngo.org').valid, true);
});

test('validates sign-in form cleanly', () => {
  assert.equal(validateSignInForm('user@ngo.org', 'secret').valid, true);
  assert.equal(validateSignInForm('user@ngo.org', '').valid, false);
  assert.equal(validateSignInForm('bad', 'secret').valid, false);
});

test('sanitizes and bounds optional access-request notes', () => {
  assert.equal(sanitizeAccessRequestNote('   '), null);
  assert.equal(sanitizeAccessRequestNote(undefined), null);
  assert.equal(sanitizeAccessRequestNote('  Need access   for   CLD field shoot  '), 'Need access for CLD field shoot');
  const longNote = 'x'.repeat(MAX_REQUEST_NOTE_LENGTH + 40);
  assert.equal(sanitizeAccessRequestNote(longNote)?.length, MAX_REQUEST_NOTE_LENGTH);
});

test('routes owner to private admin dashboard and regular users to main content', () => {
  assert.equal(getPostAuthView('owner'), 'admin');
  assert.equal(getPostAuthView('viewer'), 'dashboard');
});

test('maps sign-in errors to non-enumerating English and Khmer messages', () => {
  const notFound = mapAuthErrorMessage({ code: 'auth/user-not-found' }, 'en', 'signin');
  const wrongPassword = mapAuthErrorMessage({ code: 'auth/wrong-password' }, 'en', 'signin');
  assert.equal(notFound, wrongPassword, 'sign-in errors must not leak whether an account exists');

  const kmError = mapAuthErrorMessage({ code: 'auth/invalid-credential' }, 'km', 'signin');
  assert.ok(kmError.length > 0);
});
