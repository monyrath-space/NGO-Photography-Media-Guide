import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_STORAGE_KEY,
  resolveInitialTheme,
  toggleTheme,
} from './theme.ts';

test('THEME_STORAGE_KEY is stable', () => {
  assert.equal(THEME_STORAGE_KEY, 'ngo-photo-guide-theme-v1');
});

test('resolveInitialTheme restores valid saved preference', () => {
  assert.equal(resolveInitialTheme('dark', false), 'dark');
  assert.equal(resolveInitialTheme('light', true), 'light');
});

test('resolveInitialTheme defaults safely to light for missing or invalid values', () => {
  assert.equal(resolveInitialTheme(null, false), 'light');
  assert.equal(resolveInitialTheme(undefined, true), 'light');
  assert.equal(resolveInitialTheme('sepia', true), 'light');
  assert.equal(resolveInitialTheme('', true), 'light');
});

test('toggleTheme alternates cleanly between light and dark', () => {
  assert.equal(toggleTheme('light'), 'dark');
  assert.equal(toggleTheme('dark'), 'light');
});
