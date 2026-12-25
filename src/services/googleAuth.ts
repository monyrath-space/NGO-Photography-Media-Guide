import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
/**
 * Firestore data is kept in IndexedDB when the browser supports it. This makes
 * previously approved access and owner lists available offline without adding
 * network reads, and safely falls back to the SDK's in-memory cache otherwise.
 */
const supportsIndexedDb = typeof window !== 'undefined' && 'indexedDB' in window;
export const db = supportsIndexedDb
  ? initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
  : getFirestore(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;
/**
 * Strictly in-memory OAuth access token cache.
 * Never persisted in localStorage or sessionStorage.
 */
let cachedAccessToken: string | null = null;

export interface AuthSession {
  user: User;
  accessToken: string | null;
}

export function initAuth(
  onAuthenticated: (session: AuthSession) => void,
  onSignedOut: () => void
): () => void {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      // Firebase authentication remains valid after a reload even though the optional
      // Google Drive token is memory-only. Viewers do not need Drive access to use the guide.
      if (!isSigningIn) {
        onAuthenticated({ user, accessToken: cachedAccessToken });
      }
    } else {
      cachedAccessToken = null;
      onSignedOut();
    }
  });
}

export async function googleSignIn(): Promise<AuthSession> {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken ?? null;
    return {
      user: result.user,
      accessToken: cachedAccessToken,
    };
  } finally {
    isSigningIn = false;
  }
}

export async function emailSignIn(email: string, password: string): Promise<AuthSession> {
  isSigningIn = true;
  try {
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    cachedAccessToken = null;
    return {
      user: result.user,
      accessToken: null,
    };
  } finally {
    isSigningIn = false;
  }
}

export async function emailRegister(
  fullName: string,
  email: string,
  password: string
): Promise<User> {
  isSigningIn = true;
  try {
    const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const trimmedName = fullName.trim().slice(0, 100);
    if (trimmedName) {
      await updateProfile(result.user, { displayName: trimmedName });
    }
    await sendEmailVerification(result.user);
    return result.user;
  } finally {
    isSigningIn = false;
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearAccessToken(): void {
  cachedAccessToken = null;
}

export async function logout(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}
