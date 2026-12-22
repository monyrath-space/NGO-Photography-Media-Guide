import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  Clock3,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  addSharedUser,
  ActivityPage,
  listRecentActivityPage,
  listSharedUsers,
  recordActivity,
  removeSharedUser,
  SharedUser,
  UserActivity,
} from '../services/accessControl';
import { Language } from '../types/hub';

interface AccessManagementModalProps {
  language: Language;
  user: User;
  onClose: () => void;
}

function formatDate(date: Date | null, language: Language): string {
  if (!date) return language === 'km' ? 'ទើបតែបានបង្កើត' : 'Just now';
  return date.toLocaleString(language === 'km' ? 'km-KH' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getActionLabel(action: UserActivity['action'], language: Language): string {
  const isKm = language === 'km';
  const labels: Record<UserActivity['action'], string> = {
    signed_in: isKm ? 'បានចូលគណនី' : 'Signed in',
    opened_view: isKm ? 'បានមើលទំព័រ' : 'Opened a page',
    covered_reference: isKm ? 'បានសម្គាល់រូបភាព' : 'Marked a reference',
    shared_user: isKm ? 'បានចែករំលែកការចូលប្រើ' : 'Shared access',
    revoked_user: isKm ? 'បានដកសិទ្ធិចូលប្រើ' : 'Removed access',
  };
  return labels[action];
}

export const AccessManagementModal: React.FC<AccessManagementModalProps> = ({
  language,
  user,
  onClose,
}) => {
  const isKm = language === 'km';
  const [email, setEmail] = useState('');
  const [sharedUsers, setSharedUsers] = useState<SharedUser[]>([]);
  const [activity, setActivity] = useState<UserActivity[]>([]);
  const [activityCursor, setActivityCursor] = useState<ActivityPage['cursor']>(null);
  const [hasMoreActivity, setHasMoreActivity] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = async (forceRefresh = false) => {
    setIsLoading(true);
    setMessage(null);
    try {
      const [users, activityPage] = await Promise.all([
        listSharedUsers(forceRefresh),
        listRecentActivityPage(null, forceRefresh),
      ]);
      setSharedUsers(users);
      setActivity(activityPage.items);
      setActivityCursor(activityPage.cursor);
      setHasMoreActivity(activityPage.hasMore);
    } catch {
      setMessage(
        isKm
          ? 'មិនអាចផ្ទុកបញ្ជីអ្នកប្រើបានទេ។ សូមពិនិត្យការកំណត់ Firestore។'
          : 'Could not load shared users. Check the Firestore setup.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (sharedUsers.some((sharedUser) => sharedUser.email === normalizedEmail)) {
      setMessage(isKm ? 'អ៊ីមែលនេះមានសិទ្ធិចូលប្រើរួចហើយ។' : 'This email already has access.');
      return;
    }
    setIsSaving(true);
    setMessage(null);
    try {
      const sharedUser = await addSharedUser(normalizedEmail, user);
      setSharedUsers((current) =>
        [...current, sharedUser].sort((a, b) => a.email.localeCompare(b.email))
      );
      await recordActivity(user, 'shared_user', normalizedEmail);
      setEmail('');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not share access.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async (sharedUser: SharedUser) => {
    if (
      !window.confirm(
        isKm
          ? `ដកសិទ្ធិចូលប្រើរបស់ ${sharedUser.email} មែនទេ?`
          : `Remove website access for ${sharedUser.email}?`
      )
    ) {
      return;
    }

    setIsSaving(true);
    setMessage(null);
    try {
      await removeSharedUser(sharedUser.email);
      await recordActivity(user, 'revoked_user', sharedUser.email);
      setSharedUsers((current) => current.filter((item) => item.email !== sharedUser.email));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not remove access.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadMoreActivity = async () => {
    if (!activityCursor || isLoadingMore) return;
    setIsLoadingMore(true);
    setMessage(null);
    try {
      const nextPage = await listRecentActivityPage(activityCursor);
      setActivity((current) => {
        const seen = new Set(current.map((item) => item.id));
        return [...current, ...nextPage.items.filter((item) => !seen.has(item.id))];
      });
      setActivityCursor(nextPage.cursor);
      setHasMoreActivity(nextPage.hasMore);
    } catch {
      setMessage(
        isKm
          ? 'មិនអាចផ្ទុកសកម្មភាពបន្ថែមបានទេ។ សូមពិនិត្យការតភ្ជាប់របស់អ្នក។'
          : 'Could not load more activity. Check your connection and try again.'
      );
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isKm ? 'អ្នកប្រើដែលបានចែករំលែក និងសកម្មភាព' : 'Shared users and activity'}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl bg-white border border-[#E4E2DC] shadow-2xl flex flex-col">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E4E2DC] bg-[#FAFAF8] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#0F5C5C]">
              <ShieldCheck className="w-5 h-5" />
              <p className="text-sm font-semibold text-[#141413]">
                {isKm ? 'អ្នកប្រើដែលបានចែករំលែក និងសកម្មភាព' : 'Shared Users & Activity'}
              </p>
            </div>
            <p className="text-xs text-[#5A5851] leading-relaxed">
              {isKm
                ? 'មានតែអ្នកប៉ុណ្ណោះដែលអាចគ្រប់គ្រងការចូលប្រើ និងមើលសកម្មភាព។ អ្នកប្រើដែលបានចែករំលែកអាចមើលមគ្គុទ្ទេសក៍តែប៉ុណ្ណោះ។'
                : 'Only you can manage access and view activity. Shared users can view the guide but cannot edit it.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-[#5A5851] hover:bg-[#F2F1EC] hover:text-[#141413] cursor-pointer"
            aria-label={isKm ? 'បិទ' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 sm:px-6 py-5 space-y-7">
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0F5C5C]" />
                <h2 className="text-sm font-semibold text-[#141413]">
                  {isKm ? 'ចែករំលែកការចូលប្រើ' : 'Share access'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void load(true)}
                disabled={isLoading || isSaving}
                className="p-1.5 rounded text-[#5A5851] hover:bg-[#F2F1EC] cursor-pointer disabled:opacity-40"
                aria-label={isKm ? 'ផ្ទុកឡើងវិញ' : 'Refresh'}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={isKm ? 'បញ្ចូលអ៊ីមែល Google របស់អ្នកប្រើ…' : 'Enter the user’s Google email…'}
                className="flex-1 px-3 py-2.5 text-sm bg-white border border-[#E4E2DC] rounded-md text-[#141413] placeholder:text-[#86837A]"
                required
              />
              <button
                type="submit"
                disabled={isSaving || !email.trim()}
                className="px-4 py-2.5 text-sm font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                <span>{isKm ? 'ចែករំលែកការចូលប្រើ' : 'Share access'}</span>
              </button>
            </form>
            <p className="text-[11px] text-[#5A5851]">
              {isKm
                ? 'អ្នកប្រើត្រូវចូលគណនីដោយប្រើអ៊ីមែល Google ដូចគ្នានេះ។'
                : 'The user must sign in with this exact Google email address.'}
            </p>

            {message && (
              <p role="alert" className="rounded-lg border border-[#EADBC8] bg-[#FBF6F0] px-3 py-2 text-xs text-[#9C5918]">
                {message}
              </p>
            )}

            <div className="rounded-xl border border-[#E4E2DC] divide-y divide-[#E4E2DC]">
              {isLoading ? (
                <div className="px-4 py-5 flex items-center gap-2 text-xs text-[#5A5851]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0F5C5C]" />
                  <span>{isKm ? 'កំពុងផ្ទុក…' : 'Loading…'}</span>
                </div>
              ) : sharedUsers.length === 0 ? (
                <p className="px-4 py-5 text-xs text-[#5A5851]">
                  {isKm ? 'មិនទាន់មានអ្នកប្រើដែលបានចែករំលែកទេ។' : 'No users have been shared access yet.'}
                </p>
              ) : (
                sharedUsers.map((sharedUser) => (
                  <div key={sharedUser.email} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-[#141413] truncate">{sharedUser.email}</p>
                      <p className="mt-0.5 text-[#5A5851]">
                        {isKm ? 'បានចែករំលែក៖ ' : 'Shared: '}
                        {formatDate(sharedUser.invitedAt?.toDate() ?? null, language)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRemove(sharedUser)}
                      disabled={isSaving}
                      className="p-2 rounded text-[#5A5851] hover:bg-[#FBF6F0] hover:text-[#9A4A2E] cursor-pointer disabled:opacity-40"
                      aria-label={isKm ? `ដកសិទ្ធិ ${sharedUser.email}` : `Remove ${sharedUser.email}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="space-y-3 pt-5 border-t border-[#E4E2DC]">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0F5C5C]" />
              <h2 className="text-sm font-semibold text-[#141413]">
                {isKm ? 'សកម្មភាពថ្មីៗ' : 'Recent activity'}
              </h2>
            </div>

            <div className="rounded-xl border border-[#E4E2DC] divide-y divide-[#E4E2DC]">
              {isLoading ? (
                <div className="px-4 py-5 flex items-center gap-2 text-xs text-[#5A5851]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0F5C5C]" />
                  <span>{isKm ? 'កំពុងផ្ទុក…' : 'Loading…'}</span>
                </div>
              ) : activity.length === 0 ? (
                <p className="px-4 py-5 text-xs text-[#5A5851]">
                  {isKm ? 'មិនទាន់មានសកម្មភាពដែលបានកត់ត្រាទេ។' : 'No activity has been recorded yet.'}
                </p>
              ) : (
                activity.map((item) => (
                  <div key={item.id} className="px-4 py-3 flex items-start gap-3 text-xs">
                    <Clock3 className="w-4 h-4 text-[#0F5C5C] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#141413] truncate">
                        {item.displayName || item.email}
                      </p>
                      <p className="mt-0.5 text-[#5A5851]">
                        {getActionLabel(item.action, language)}
                        {item.detail ? ` · ${item.detail}` : ''}
                      </p>
                    </div>
                    <p className="text-[11px] text-[#5A5851] shrink-0 text-right">
                      {formatDate(item.occurredAt?.toDate() ?? null, language)}
                    </p>
                  </div>
                ))
              )}
            </div>
            {hasMoreActivity && (
              <button
                type="button"
                onClick={() => void handleLoadMoreActivity()}
                disabled={isLoadingMore}
                className="w-full px-4 py-2.5 text-xs font-medium text-[#0F5C5C] bg-[#EEF5F5] border border-[#CFE0E0] rounded-md hover:bg-[#E1EFEF] cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {isLoadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isKm ? 'ផ្ទុកសកម្មភាពបន្ថែម' : 'Load more activity'}</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
