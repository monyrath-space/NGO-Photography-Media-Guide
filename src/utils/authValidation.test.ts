import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPasswordStrength,
  getPostAuthView,
  isValidAuthEmail,
  mapAuthErrorMessage,
  validateEmailField,
  validateRegistrationForm,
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

test('calculates password strength accurately', () => {
  assert.equal(getPasswordStrength('short'), 'weak');
  assert.equal(getPasswordStrength('abcdefgh'), 'weak');
  assert.equal(getPasswordStrength('abcdefg1'), 'fair');
  assert.equal(getPasswordStrength('StrongPass1!'), 'strong');
});

test('validates sign-in and registration forms cleanly', () => {
  assert.equal(validateSignInForm('user@ngo.org', 'secret').valid, true);
  assert.equal(validateSignInForm('user@ngo.org', '').valid, false);

  assert.equal(
    validateRegistrationForm({
      fullName: 'Sok Dara',
      email: 'sok@ngo.org',
      password: 'Password1!',
      confirmPassword: 'Password1!',
      acceptedTerms: true,
    }).valid,
    true
  );

  assert.equal(
    validateRegistrationForm({
      fullName: 'A',
      email: 'sok@ngo.org',
      password: 'Password1!',
      confirmPassword: 'Password1!',
      acceptedTerms: true,
    }).valid,
    false
  );

  assert.equal(
    validateRegistrationForm({
      fullName: 'Sok Dara',
      email: 'sok@ngo.org',
      password: 'Password1!',
      confirmPassword: 'DifferentPassword1!',
      acceptedTerms: true,
    }).valid,
    false
  );

  assert.equal(
    validateRegistrationForm({
      fullName: 'Sok Dara',
      email: 'sok@ngo.org',
      password: 'Password1!',
      confirmPassword: 'Password1!',
      acceptedTerms: false,
    }).valid,
    false
  );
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
