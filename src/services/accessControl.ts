import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { isOwnerAccount, normalizeEmail } from '../utils/authAccess';
import { db } from './googleAuth';

const SHARED_USERS_COLLECTION = 'hubSharedUsers';
const ACTIVITY_COLLECTION = 'hubActivity';

export type ActivityAction =
  | 'signed_in'
  | 'opened_view'
  | 'covered_reference'
  | 'shared_user'
  | 'revoked_user';

export interface SharedUser {
  email: string;
  invitedAt: Timestamp | null;
  invitedBy: string;
}

export interface UserActivity {
  id: string;
  email: string;
  displayName: string;
  action: ActivityAction;
  detail: string | null;
  occurredAt: Timestamp | null;
}

function requireVerifiedEmail(user: User): string {
  const email = normalizeEmail(user.email);
  if (!user.emailVerified || !email) {
    throw new Error('Use a verified Google email address to access this guide.');
  }
  return email;
}

export async function hasSharedAccess(user: User): Promise<boolean> {
  const email = requireVerifiedEmail(user);
  if (isOwnerAccount(email, user.emailVerified)) return true;

  const access = await getDoc(doc(db, SHARED_USERS_COLLECTION, email));
  return access.exists();
}

export async function addSharedUser(email: string, owner: User): Promise<void> {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Enter a valid Google email address.');
  }

  await setDoc(doc(db, SHARED_USERS_COLLECTION, normalizedEmail), {
    email: normalizedEmail,
    invitedAt: serverTimestamp(),
    invitedBy: requireVerifiedEmail(owner),
  });
}

export async function removeSharedUser(email: string): Promise<void> {
  await deleteDoc(doc(db, SHARED_USERS_COLLECTION, normalizeEmail(email)));
}

export async function listSharedUsers(): Promise<SharedUser[]> {
  const snapshot = await getDocs(
    query(collection(db, SHARED_USERS_COLLECTION), orderBy('email', 'asc'))
  );

  return snapshot.docs.map((item) => {
    const data = item.data();
    return {
      email: String(data.email ?? item.id),
      invitedAt: data.invitedAt instanceof Timestamp ? data.invitedAt : null,
      invitedBy: String(data.invitedBy ?? ''),
    };
  });
}

export async function recordActivity(
  user: User,
  action: ActivityAction,
  detail: string | null = null
): Promise<void> {
  const email = requireVerifiedEmail(user);
  await addDoc(collection(db, ACTIVITY_COLLECTION), {
    email,
    userId: user.uid,
    displayName: user.displayName ?? '',
    action,
    detail,
    occurredAt: serverTimestamp(),
  });
}

export async function listRecentActivity(): Promise<UserActivity[]> {
  const snapshot = await getDocs(
    query(collection(db, ACTIVITY_COLLECTION), orderBy('occurredAt', 'desc'), limit(100))
  );

  return snapshot.docs.map((item) => {
    const data = item.data();
    return {
      id: item.id,
      email: String(data.email ?? ''),
      displayName: String(data.displayName ?? ''),
      action: data.action as ActivityAction,
      detail: typeof data.detail === 'string' ? data.detail : null,
      occurredAt: data.occurredAt instanceof Timestamp ? data.occurredAt : null,
    };
  });
}
