import { ActiveView, Language } from '../types/hub';
import { AccessRole } from './authAccess';

export const MAX_REQUEST_NOTE_LENGTH = 240;

export interface FieldValidationResult {
  valid: boolean;
  error?: {
    en: string;
    km: string;
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidAuthEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length > 3 && trimmed.length <= 254 && EMAIL_PATTERN.test(trimmed);
}

export function validateEmailField(email: string): FieldValidationResult {
  if (!email.trim()) {
    return {
      valid: false,
      error: {
        en: 'Enter your email address.',
        km: 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលរបស់អ្នក។',
      },
    };
  }
  if (!isValidAuthEmail(email)) {
    return {
      valid: false,
      error: {
        en: 'Enter a valid email address.',
        km: 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។',
      },
    };
  }
  return { valid: true };
}

export function validateSignInForm(email: string, password: string): FieldValidationResult {
  const emailCheck = validateEmailField(email);
  if (!emailCheck.valid) return emailCheck;
  if (!password) {
    return {
      valid: false,
      error: {
        en: 'Enter your password.',
        km: 'សូមបញ្ចូលពាក្យសម្ងាត់របស់អ្នក។',
      },
    };
  }
  return { valid: true };
}

/**
 * Collapses whitespace and bounds an optional access-request note to match
 * Firestore security rules (<= 240 characters, or null when blank).
 */
export function sanitizeAccessRequestNote(note: string | null | undefined): string | null {
  if (typeof note !== 'string') return null;
  const normalized = note.replace(/\s+/g, ' ').trim();
  if (!normalized) return null;
  return normalized.slice(0, MAX_REQUEST_NOTE_LENGTH);
}

/**
 * Automatically chooses the landing view after verified sign-in.
 * Regular users go straight to main content; the owner lands on their private dashboard.
 */
export function getPostAuthView(role: AccessRole): ActiveView {
  return role === 'owner' ? 'admin' : 'dashboard';
}

function extractAuthCode(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    return String((error as { code?: unknown }).code ?? '').toLowerCase();
  }
  return '';
}

/**
 * Maps Firebase Auth errors to friendly, non-enumerating messages in English or Khmer.
 * Sign-in failures deliberately avoid revealing whether an email exists.
 */
export function mapAuthErrorMessage(
  error: unknown,
  language: Language,
  context: 'signin' | 'reset' | 'google' = 'signin'
): string {
  const isKm = language === 'km';
  const code = extractAuthCode(error);

  if (code === 'auth/too-many-requests') {
    return isKm
      ? 'មានការសាកល្បងច្រើនដងពេក។ សូមរង់ចាំបន្តិច ហើយសាកល្បងម្ដងទៀត។'
      : 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return isKm
      ? 'មិនអាចភ្ជាប់អ៊ីនធឺណិតបានទេ។ សូមពិនិត្យការតភ្ជាប់របស់អ្នក។'
      : 'Network error. Please check your internet connection and try again.';
  }
  if (code === 'auth/invalid-email') {
    return isKm
      ? 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។'
      : 'Enter a valid email address.';
  }
  if (code === 'auth/operation-not-allowed') {
    return isKm
      ? 'វិធីចូលគណនីនេះមិនទាន់ត្រូវបានបើកដំណើរការទេ។ សូមប្រើ Google Sign-In ឬទាក់ទងក្រុមការងារ។'
      : 'Email sign-in is not enabled yet. Please use Google Sign-In or contact support.';
  }

  if (context === 'google') {
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return isKm
        ? 'ការចូលដោយប្រើ Google ត្រូវបានបោះបង់។'
        : 'Google sign-in was cancelled.';
    }
    if (code === 'auth/popup-blocked') {
      return isKm
        ? 'ផ្ទាំង pop-up ត្រូវបានរារាំង។ សូមអនុញ្ញាតផ្ទាំង pop-up ហើយសាកល្បងម្ដងទៀត។'
        : 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    }
    return isKm
      ? 'មិនអាចចូលដោយប្រើ Google បានទេ។ សូមសាកល្បងម្ដងទៀត។'
      : 'Could not sign in with Google. Please try again.';
  }

  if (context === 'reset') {
    // Always avoid confirming whether an account exists for privacy.
    return isKm
      ? 'មិនអាចផ្ញើតំណកំណត់ពាក្យសម្ងាត់ឡើងវិញបានទេ។ សូមសាកល្បងម្ដងទៀត។'
      : 'Could not send the reset email right now. Please try again.';
  }

  // Generic non-enumerating sign-in error
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found' ||
    code === 'auth/invalid-login-credentials'
  ) {
    return isKm
      ? 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។ សូមពិនិត្យហើយសាកល្បងម្ដងទៀត។'
      : 'Incorrect email or password. Please check your details and try again.';
  }
  if (code === 'auth/user-disabled') {
    return isKm
      ? 'គណនីនេះត្រូវបានផ្អាកបណ្ដោះអាសន្ន។ សូមទាក់ទងក្រុមការងារ។'
      : 'This account is currently disabled. Please contact support.';
  }

  return isKm
    ? 'មិនអាចចូលគណនីបានទេ។ សូមសាកល្បងម្ដងទៀត។'
    : 'Sign-in could not be completed. Please try again.';
}
