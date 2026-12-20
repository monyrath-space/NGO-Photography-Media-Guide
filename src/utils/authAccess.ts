import { Language } from '../types/hub';

/**
 * Primary hub owner who holds full editing, Drive sync, and sharing permissions.
 * Every other verified Google account receives View-Only access.
 */
export const OWNER_EMAIL = 'monyrathket@gmail.com';

export type AccessRole = 'owner' | 'viewer';

export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}

export function isOwnerAccount(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): boolean {
  if (emailVerified !== true) return false;
  return normalizeEmail(email) === OWNER_EMAIL;
}

export function resolveAccessRole(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): AccessRole {
  return isOwnerAccount(email, emailVerified) ? 'owner' : 'viewer';
}

export function getRoleLabel(role: AccessRole, language: Language): string {
  if (role === 'owner') {
    return language === 'km' ? 'ម្ចាស់ · កែបានទាំងអស់' : 'Owner · Full Edit';
  }
  return language === 'km' ? 'មើលតែប៉ុណ្ណោះ' : 'View only';
}
