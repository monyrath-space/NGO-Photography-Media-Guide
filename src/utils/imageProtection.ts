export type PrintMode = 'single' | 'guide' | 'blocked';

export interface PrintModeInput {
  canEdit: boolean;
  hasSingleItem: boolean;
}

export interface ShortcutCheckInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  canEdit: boolean;
  hasSingleItemOpen: boolean;
}

export interface TargetLike {
  tagName?: string;
  closest?: (selector: string) => unknown;
}

/**
 * Returns true when an interaction targets an image or an explicit
 * protected-image wrapper (including transparent shield overlays).
 */
export function isProtectedImageEventTarget(target: TargetLike | null | undefined): boolean {
  if (!target) return false;
  if (typeof target.tagName === 'string' && target.tagName.toUpperCase() === 'IMG') {
    return true;
  }
  if (typeof target.closest === 'function') {
    return Boolean(target.closest('[data-protected-image]'));
  }
  return false;
}

/**
 * Strictly determines what is allowed to print:
 * - If a single reference photo is active for printing -> print only that 1 HD photo + description.
 * - Else if the owner triggers printing -> allow full project guide table.
 * - Else (shared viewer attempting bulk print) -> block bulk output cleanly.
 */
export function resolvePrintMode({ canEdit, hasSingleItem }: PrintModeInput): PrintMode {
  if (hasSingleItem) return 'single';
  if (canEdit) return 'guide';
  return 'blocked';
}

/**
 * Determines whether a keyboard save/print shortcut should be intercepted.
 * - Ctrl/Cmd+S is blocked for non-owners to deter saving page assets.
 * - Ctrl/Cmd+P is blocked for non-owners when no single photo is open to print,
 *   preventing accidental or intentional bulk printing.
 */
export function shouldBlockSaveOrPrintShortcut({
  key,
  ctrlKey,
  metaKey,
  canEdit,
  hasSingleItemOpen,
}: ShortcutCheckInput): 'save' | 'bulk_print' | 'single_print' | null {
  if (!ctrlKey && !metaKey) return null;
  const normalized = key.toLowerCase();
  if (normalized === 's' && !canEdit) {
    return 'save';
  }
  if (normalized === 'p' && !canEdit) {
    return hasSingleItemOpen ? 'single_print' : 'bulk_print';
  }
  return null;
}
