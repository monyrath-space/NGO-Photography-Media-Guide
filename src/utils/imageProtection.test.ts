import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isProtectedImageEventTarget,
  resolvePrintMode,
  shouldBlockSaveOrPrintShortcut,
} from './imageProtection';

test('detects IMG elements and protected-image wrappers accurately', () => {
  assert.equal(isProtectedImageEventTarget({ tagName: 'img' }), true);
  assert.equal(isProtectedImageEventTarget({ tagName: 'IMG' }), true);
  assert.equal(
    isProtectedImageEventTarget({
      tagName: 'div',
      closest: (selector: string) => (selector === '[data-protected-image]' ? {} : null),
    }),
    true
  );
  assert.equal(
    isProtectedImageEventTarget({
      tagName: 'button',
      closest: () => null,
    }),
    false
  );
  assert.equal(isProtectedImageEventTarget(null), false);
});

test('resolves print mode so shared users can only print one photo at a time', () => {
  assert.equal(resolvePrintMode({ canEdit: false, hasSingleItem: true }), 'single');
  assert.equal(resolvePrintMode({ canEdit: false, hasSingleItem: false }), 'blocked');
  assert.equal(resolvePrintMode({ canEdit: true, hasSingleItem: true }), 'single');
  assert.equal(resolvePrintMode({ canEdit: true, hasSingleItem: false }), 'guide');
});

test('intercepts save and bulk print shortcuts for shared users only', () => {
  assert.equal(
    shouldBlockSaveOrPrintShortcut({
      key: 's',
      ctrlKey: true,
      metaKey: false,
      canEdit: false,
      hasSingleItemOpen: true,
    }),
    'save'
  );
  assert.equal(
    shouldBlockSaveOrPrintShortcut({
      key: 'p',
      ctrlKey: false,
      metaKey: true,
      canEdit: false,
      hasSingleItemOpen: false,
    }),
    'bulk_print'
  );
  assert.equal(
    shouldBlockSaveOrPrintShortcut({
      key: 'p',
      ctrlKey: true,
      metaKey: false,
      canEdit: false,
      hasSingleItemOpen: true,
    }),
    'single_print'
  );
  assert.equal(
    shouldBlockSaveOrPrintShortcut({
      key: 's',
      ctrlKey: true,
      metaKey: false,
      canEdit: true,
      hasSingleItemOpen: false,
    }),
    null
  );
});
