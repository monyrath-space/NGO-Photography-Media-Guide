import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FolderOpen,
  Loader2,
  LogIn,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AccessRequest,
  AccessRequestsPage,
  addSharedUser,
  ActivityPage,
  deleteAccessRequest,
  listAccessRequestsPage,
  listRecentActivityPage,
  listSharedUsersPage,
  recordActivity,
  removeSharedUser,
  SharedUser,
  SharedUsersPage,
  syncNewActivitySince,
  UserActivity,
} from '../services/accessControl';
import {
  ActivityFilterCategory,
  ActivityRecordLike,
  buildActivityCsv,
  filterActivityItems,
  matchesActivityCategory,
  summarizeActivityByUser,
} from '../utils/activityLog';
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

function formatRelativeTime(ms: number | null, language: Language): string {
  if (!ms) return language === 'km' ? 'ឥឡូវនេះ' : 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  const isKm = language === 'km';
  if (diffSec < 60) return isKm ? 'ទើបតែ' : 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isKm ? `${diffMin} នាទីមុន` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isKm ? `${diffHr} ម៉ោងមុន` : `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return isKm ? `${diffDay} ថ្ងៃមុន` : `${diffDay}d ago`;
  return '';
}

function getActionLabel(action: UserActivity['action'], language: Language): string {
  const isKm = language === 'km';
  const labels: Record<UserActivity['action'], string> = {
    signed_in: isKm ? 'បានចូលគណនី' : 'Signed in',
    opened_view: isKm ? 'បានមើលទំព័រ' : 'Opened page',
    viewed_project: isKm ? 'បានមើលគម្រោង' : 'Viewed project',
    viewed_reference: isKm ? 'បានមើលរូបភាពគំរូ' : 'Viewed reference',
    covered_reference: isKm ? 'បានចុចបញ្ចប់' : 'Completed reference',
    uncovered_reference: isKm ? 'បានបើកឡើងវិញ' : 'Reopened reference',
    shared_user: isKm ? 'បានចែករំលែកការចូលប្រើ' : 'Shared access',
    revoked_user: isKm ? 'បានដកសិទ្ធិចូលប្រើ' : 'Removed access',
  };
  return labels[action];
}

function getActionMeta(action: UserActivity['action']): {
  Icon: React.FC<{ className?: string }>;
  className: string;
} {
  switch (action) {
    case 'covered_reference':
      return { Icon: CheckCircle2, className: 'text-[#0F5C5C]' };
    case 'uncovered_reference':
      return { Icon: RotateCcw, className: 'text-[#9C5918]' };
    case 'viewed_reference':
      return { Icon: Eye, className: 'text-[#1D5B79]' };
    case 'viewed_project':
      return { Icon: FolderOpen, className: 'text-[#3B6348]' };
    case 'signed_in':
      return { Icon: LogIn, className: 'text-[#3A436B]' };
    case 'shared_user':
      return { Icon: UserPlus, className: 'text-[#0F5C5C]' };
    case 'revoked_user':
      return { Icon: UserMinus, className: 'text-[#9A4A2E]' };
    case 'opened_view':
    default:
      return { Icon: Clock3, className: 'text-[#5A5851]' };
  }
}

export const AccessManagementModal: React.FC<AccessManagementModalProps> = ({
  language,
  user,
  onClose,
}) => {
  const isKm = language === 'km';
  const [email, setEmail] = useState('');
  const [sharedUsers, setSharedUsers] = useState<SharedUser[]>([]);
  const [usersCursor, setUsersCursor] = useState<SharedUsersPage['cursor']>(null);
  const [hasMoreUsers, setHasMoreUsers] = useState(false);
  const [isLoadingMoreUsers, setIsLoadingMoreUsers] = useState(false);

  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([]);
  const [requestsCursor, setRequestsCursor] = useState<AccessRequestsPage['cursor']>(null);
  const [hasMoreRequests, setHasMoreRequests] = useState(false);
  const [isLoadingMoreRequests, setIsLoadingMoreRequests] = useState(false);
  const [activeRequestEmail, setActiveRequestEmail] = useState<string | null>(null);

  const [activity, setActivity] = useState<UserActivity[]>([]);
  const [activityCursor, setActivityCursor] = useState<ActivityPage['cursor']>(null);
  const [hasMoreActivity, setHasMoreActivity] = useState(false);

  // Activity filter & view controls (local filtering — zero extra Firestore reads)
  const [activityTab, setActivityTab] = useState<'feed' | 'users'>('feed');
  const [actionFilter, setActionFilter] = useState<ActivityFilterCategory>('all');
  const [userFilter, setUserFilter] = useState<string>('ALL');
  const [activitySearch, setActivitySearch] = useState('');

  const [pendingRemoveEmail, setPendingRemoveEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [cacheNotice, setCacheNotice] = useState<'offline' | 'quota' | null>(null);

  const applyCacheStatus = (
    usersPage: Pick<SharedUsersPage, 'source' | 'quotaLimited'>,
    activityPage: Pick<ActivityPage, 'source' | 'quotaLimited'>
  ) => {
    if (usersPage.quotaLimited || activityPage.quotaLimited) {
      setCacheNotice('quota');
    } else if (usersPage.source === 'cache' || activityPage.source === 'cache') {
      setCacheNotice('offline');
    } else {
      setCacheNotice(null);
    }
  };

  const loadInitial = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const [usersPage, activityPage, requestsResult] = await Promise.all([
        listSharedUsersPage(null, false),
        listRecentActivityPage(null, false),
        listAccessRequestsPage(null, false).catch(() => null),
      ]);
      setSharedUsers(usersPage.items);
      setUsersCursor(usersPage.cursor);
      setHasMoreUsers(usersPage.hasMore);
      setActivity(activityPage.items);
      setActivityCursor(activityPage.cursor);
      setHasMoreActivity(activityPage.hasMore);
      if (requestsResult) {
        setAccessRequests(requestsResult.items);
        setRequestsCursor(requestsResult.cursor);
        setHasMoreRequests(requestsResult.hasMore);
      }
      applyCacheStatus(usersPage, activityPage);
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

  const handleRefresh = async () => {
    if (isRefreshing || isLoading || isSaving || activeRequestEmail) return;
    setIsRefreshing(true);
    setMessage(null);
    try {
      // Refresh uses incremental delta sync for activity so only newer records are read.
      const [usersPage, activityPage, requestsResult] = await Promise.all([
        listSharedUsersPage(null, true),
        syncNewActivitySince(activity, activityCursor, hasMoreActivity),
        listAccessRequestsPage(null, true).catch(() => null),
      ]);
      setSharedUsers(usersPage.items);
      setUsersCursor(usersPage.cursor);
      setHasMoreUsers(usersPage.hasMore);
      setActivity(activityPage.items);
      setActivityCursor(activityPage.cursor);
      setHasMoreActivity(activityPage.hasMore);
      if (requestsResult) {
        setAccessRequests(requestsResult.items);
        setRequestsCursor(requestsResult.cursor);
        setHasMoreRequests(requestsResult.hasMore);
      }
      applyCacheStatus(usersPage, activityPage);
    } catch {
      setMessage(
        isKm
          ? 'មិនអាចធ្វើបច្ចុប្បន្នភាពទិន្នន័យបានទេ។ កំពុងបង្ហាញទិន្នន័យដែលមានស្រាប់។'
          : 'Could not refresh right now. Showing previously loaded data.'
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void loadInitial();
  }, []);

  const appendLocalActivity = (action: UserActivity['action'], detail: string) => {
    const entry: UserActivity = {
      id: `local-${Date.now()}-${action}`,
      email: user.email ?? '',
      displayName: user.displayName ?? user.email ?? '',
      action,
      detail,
      occurredAt: null,
    };
    setActivity((current) => [entry, ...current]);
  };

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
      appendLocalActivity('shared_user', normalizedEmail);
      setEmail('');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not share access.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmRemove = async (targetEmail: string) => {
    setIsSaving(true);
    setMessage(null);
    try {
      await removeSharedUser(targetEmail);
      await recordActivity(user, 'revoked_user', targetEmail);
      setSharedUsers((current) => current.filter((item) => item.email !== targetEmail));
      appendLocalActivity('revoked_user', targetEmail);
      setPendingRemoveEmail(null);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not remove access.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleApproveRequest = async (request: AccessRequest) => {
    if (activeRequestEmail || isSaving) return;
    setActiveRequestEmail(request.email);
    setMessage(null);
    try {
      const sharedUser = await addSharedUser(request.email, user);
      await deleteAccessRequest(request.email);
      await recordActivity(user, 'shared_user', request.email);
      setSharedUsers((current) => {
        if (current.some((item) => item.email === sharedUser.email)) return current;
        return [...current, sharedUser].sort((a, b) => a.email.localeCompare(b.email));
      });
      setAccessRequests((current) => current.filter((item) => item.email !== request.email));
      appendLocalActivity('shared_user', request.email);
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : isKm
            ? 'មិនអាចអនុម័តសំណើបានទេ។'
            : 'Could not approve this request.'
      );
    } finally {
      setActiveRequestEmail(null);
    }
  };

  const handleDeclineRequest = async (request: AccessRequest) => {
    if (activeRequestEmail || isSaving) return;
    setActiveRequestEmail(request.email);
    setMessage(null);
    try {
      await deleteAccessRequest(request.email);
      setAccessRequests((current) => current.filter((item) => item.email !== request.email));
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : isKm
            ? 'មិនអាចបដិសេធសំណើបានទេ។'
            : 'Could not decline this request.'
      );
    } finally {
      setActiveRequestEmail(null);
    }
  };

  const handleLoadMoreRequests = async () => {
    if (!requestsCursor || isLoadingMoreRequests) return;
    setIsLoadingMoreRequests(true);
    setMessage(null);
    try {
      const nextPage = await listAccessRequestsPage(requestsCursor);
      setAccessRequests((current) => {
        const seen = new Set(current.map((item) => item.email));
        return [...current, ...nextPage.items.filter((item) => !seen.has(item.email))];
      });
      setRequestsCursor(nextPage.cursor);
      setHasMoreRequests(nextPage.hasMore);
    } catch {
      setMessage(
        isKm
          ? 'មិនអាចផ្ទុកសំណើបន្ថែមបានទេ។'
          : 'Could not load more requests. Check your connection and try again.'
      );
    } finally {
      setIsLoadingMoreRequests(false);
    }
  };

  const handleLoadMoreUsers = async () => {
    if (!usersCursor || isLoadingMoreUsers) return;
    setIsLoadingMoreUsers(true);
    setMessage(null);
    try {
      const nextPage = await listSharedUsersPage(usersCursor);
      setSharedUsers((current) => {
        const seen = new Set(current.map((item) => item.email));
        return [...current, ...nextPage.items.filter((item) => !seen.has(item.email))];
      });
      setUsersCursor(nextPage.cursor);
      setHasMoreUsers(nextPage.hasMore);
      if (nextPage.quotaLimited) setCacheNotice('quota');
      else if (nextPage.source === 'cache') setCacheNotice('offline');
    } catch {
      setMessage(
        isKm
          ? 'មិនអាចផ្ទុកអ្នកប្រើបន្ថែមបានទេ។'
          : 'Could not load more shared users. Check your connection and try again.'
      );
    } finally {
      setIsLoadingMoreUsers(false);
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
      if (nextPage.quotaLimited) setCacheNotice('quota');
      else if (nextPage.source === 'cache') setCacheNotice('offline');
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

  const activityRecords = useMemo<(UserActivity & ActivityRecordLike)[]>(
    () =>
      activity.map((item) => ({
        ...item,
        occurredAtMs: item.occurredAt ? item.occurredAt.toMillis() : null,
      })),
    [activity]
  );

  const uniqueUsersInActivity = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of activityRecords) {
      const key = item.email.trim().toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, item.displayName || item.email);
      }
    }
    return Array.from(map.entries()).map(([addr, name]) => ({ email: addr, name }));
  }, [activityRecords]);

  const filteredActivity = useMemo(
    () =>
      filterActivityItems(activityRecords, {
        category: actionFilter,
        email: userFilter,
        query: activitySearch,
      }),
    [activityRecords, actionFilter, userFilter, activitySearch]
  );

  const userSummaries = useMemo(
    () => summarizeActivityByUser(filteredActivity),
    [filteredActivity]
  );

  const summaryCounts = useMemo(() => {
    let views = 0;
    let completions = 0;
    const actors = new Set<string>();
    for (const item of activityRecords) {
      if (matchesActivityCategory(item.action, 'viewed')) views += 1;
      if (item.action === 'covered_reference') completions += 1;
      if (item.email) actors.add(item.email.toLowerCase());
    }
    return {
      total: activityRecords.length,
      views,
      completions,
      activeUsers: actors.size,
    };
  }, [activityRecords]);

  const handleExportCsv = () => {
    if (filteredActivity.length === 0) return;
    const csv = buildActivityCsv(
      filteredActivity,
      (action) => getActionLabel(action, language),
      (ms) => formatDate(ms ? new Date(ms) : null, language)
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `user-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isKm ? 'អ្នកប្រើដែលបានចែករំលែក និងសកម្មភាព' : 'Shared users and activity'}
      className="no-print animate-modal-backdrop fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-panel glass-modal w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl flex flex-col">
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
                ? 'មានតែអ្នកប៉ុណ្ណោះដែលអាចគ្រប់គ្រងការចូលប្រើ និងមើលសកម្មភាពលម្អិតរបស់អ្នកប្រើ។'
                : 'Only you can manage access and inspect who viewed items, clicked complete, and when.'}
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
          {cacheNotice && (
            <div
              role="status"
              className="rounded-lg border border-[#EADBC8] bg-[#FBF6F0] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#9C5918]"
            >
              <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                {cacheNotice === 'quota'
                  ? isKm
                    ? 'កំពុងបង្ហាញទិន្នន័យដែលបានរក្សាទុកក្នុងឧបករណ៍ ដោយសារសេវាទិន្នន័យឈានដល់កម្រិតប្រើប្រាស់ប្រចាំថ្ងៃ។'
                    : 'Showing saved device data because the daily Firestore limit was temporarily reached.'
                  : isKm
                    ? 'កំពុងបង្ហាញទិន្នន័យដែលបានរក្សាទុកក្នុងឧបករណ៍ (គ្មានអ៊ីនធឺណិត ឬការតភ្ជាប់យឺត)។'
                    : 'Showing saved device data while offline or reconnecting.'}
              </p>
            </div>
          )}

          {/* Pending Access Requests Section (shown when requests exist) */}
          {!isLoading && (accessRequests.length > 0 || hasMoreRequests) && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Clock3 className="w-4 h-4 text-[#9C5918]" />
                  <h2 className="text-sm font-semibold text-[#141413]">
                    {isKm ? 'សំណើសុំចូលប្រើដែលកំពុងរង់ចាំ' : 'Pending access requests'}
                  </h2>
                  <span className="font-mono text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded bg-[#FBF6F0] border border-[#EADBC8] text-[#9C5918]">
                    {accessRequests.length}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#EADBC8] bg-[#FCF9F4] divide-y divide-[#EADBC8]">
                {accessRequests.map((req) => {
                  const isBusy = activeRequestEmail === req.email;
                  return (
                    <div
                      key={req.email}
                      className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="font-medium text-[#141413] truncate">
                            {req.displayName || req.email}
                          </p>
                          {req.displayName && (
                            <p className="text-[11px] text-[#5A5851] truncate">{req.email}</p>
                          )}
                        </div>
                        {req.note && (
                          <p className="text-[#141413] bg-white border border-[#EADBC8] rounded-md px-2.5 py-1.5 leading-relaxed">
                            {req.note}
                          </p>
                        )}
                        <p className="text-[11px] text-[#5A5851]">
                          {isKm ? 'បានស្នើសុំ៖ ' : 'Requested: '}
                          {formatDate(req.requestedAt?.toDate() ?? null, language)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleDeclineRequest(req)}
                          disabled={isBusy || isSaving}
                          className="px-3 py-1.5 rounded-md border border-[#E4E2DC] bg-white text-[#5A5851] hover:text-[#9A4A2E] hover:border-[#D7BFB4] cursor-pointer disabled:opacity-50"
                        >
                          {isKm ? 'បដិសេធ' : 'Decline'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleApproveRequest(req)}
                          disabled={isBusy || isSaving}
                          className="px-3 py-1.5 rounded-md bg-[#0F5C5C] text-white hover:bg-[#0A4646] cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <UserPlus className="w-3.5 h-3.5" />
                          )}
                          <span>{isKm ? 'អនុម័ត' : 'Approve'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hasMoreRequests && (
                <button
                  type="button"
                  onClick={() => void handleLoadMoreRequests()}
                  disabled={isLoadingMoreRequests}
                  className="w-full px-4 py-2 text-xs font-medium text-[#9C5918] bg-[#FBF6F0] border border-[#EADBC8] rounded-md hover:bg-[#F6EDE0] cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  {isLoadingMoreRequests && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isKm ? 'ផ្ទុកសំណើបន្ថែម' : 'Load more requests'}</span>
                </button>
              )}
            </section>
          )}

          {/* Shared Users Section */}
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
                onClick={() => void handleRefresh()}
                disabled={isLoading || isRefreshing || isSaving}
                className="p-1.5 rounded text-[#5A5851] hover:bg-[#F2F1EC] cursor-pointer disabled:opacity-40"
                aria-label={isKm ? 'ផ្ទុកឡើងវិញ' : 'Refresh'}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading || isRefreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={isKm ? 'បញ្ចូលអ៊ីមែល Google របស់អ្នកប្រើ…' : 'Enter the user’s email address…'}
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
                ? 'អ្នកប្រើត្រូវចូលគណនីដោយប្រើអ៊ីមែលដែលបានផ្ទៀងផ្ទាត់ដូចគ្នានេះ។'
                : 'The user must sign in with this exact verified email address.'}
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
                sharedUsers.map((sharedUser) => {
                  const isConfirming = pendingRemoveEmail === sharedUser.email;
                  return (
                    <div key={sharedUser.email} className="px-4 py-3 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-[#141413] truncate">{sharedUser.email}</p>
                          <p className="mt-0.5 text-[#5A5851]">
                            {isKm ? 'បានចែករំលែក៖ ' : 'Shared: '}
                            {formatDate(sharedUser.invitedAt?.toDate() ?? null, language)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingRemoveEmail(isConfirming ? null : sharedUser.email)
                          }
                          disabled={isSaving}
                          className="p-2 rounded text-[#5A5851] hover:bg-[#FBF6F0] hover:text-[#9A4A2E] cursor-pointer disabled:opacity-40"
                          aria-label={isKm ? `ដកសិទ្ធិ ${sharedUser.email}` : `Remove ${sharedUser.email}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {isConfirming && (
                        <div className="rounded-lg border border-[#EADBC8] bg-[#FBF6F0] px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <p className="text-[#9C5918]">
                            {isKm
                              ? `ដកសិទ្ធិចូលប្រើរបស់ ${sharedUser.email} មែនទេ?`
                              : `Remove website access for ${sharedUser.email}?`}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setPendingRemoveEmail(null)}
                              disabled={isSaving}
                              className="px-2.5 py-1.5 rounded border border-[#E4E2DC] bg-white text-[#141413] hover:bg-[#F2F1EC] cursor-pointer disabled:opacity-50"
                            >
                              {isKm ? 'បោះបង់' : 'Cancel'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleConfirmRemove(sharedUser.email)}
                              disabled={isSaving}
                              className="px-2.5 py-1.5 rounded bg-[#9A4A2E] text-white hover:bg-[#7F3B23] cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                            >
                              {isSaving && <Loader2 className="w-3 h-3 animate-spin" />}
                              <span>{isKm ? 'ដកសិទ្ធិ' : 'Remove'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {hasMoreUsers && (
              <button
                type="button"
                onClick={() => void handleLoadMoreUsers()}
                disabled={isLoadingMoreUsers}
                className="w-full px-4 py-2.5 text-xs font-medium text-[#0F5C5C] bg-[#EEF5F5] border border-[#CFE0E0] rounded-md hover:bg-[#E1EFEF] cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {isLoadingMoreUsers && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isKm ? 'ផ្ទុកអ្នកប្រើបន្ថែម' : 'Load more users'}</span>
              </button>
            )}
          </section>

          {/* Detailed User Activity Section */}
          <section className="space-y-4 pt-5 border-t border-[#E4E2DC]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#0F5C5C]" />
                <h2 className="text-sm font-semibold text-[#141413]">
                  {isKm ? 'សកម្មភាពអ្នកប្រើលម្អិត' : 'Detailed user activity'}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-0.5 p-0.5 bg-[#F2F1EC] rounded-md" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activityTab === 'feed'}
                    onClick={() => setActivityTab('feed')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      activityTab === 'feed'
                        ? 'bg-white text-[#141413] shadow-xs'
                        : 'text-[#5A5851] hover:text-[#141413]'
                    }`}
                  >
                    {isKm ? 'បញ្ជីសកម្មភាព' : 'Timeline'}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activityTab === 'users'}
                    onClick={() => setActivityTab('users')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      activityTab === 'users'
                        ? 'bg-white text-[#141413] shadow-xs'
                        : 'text-[#5A5851] hover:text-[#141413]'
                    }`}
                  >
                    {isKm ? 'តាមអ្នកប្រើ' : 'By user'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredActivity.length === 0}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#141413] bg-white border border-[#E4E2DC] rounded-md hover:bg-[#F2F1EC] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isKm ? 'នាំចេញ CSV' : 'Export CSV'}</span>
                </button>
              </div>
            </div>

            {/* Compact unboxed summary counts from loaded events (zero extra reads) */}
            {!isLoading && activityRecords.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-[#E4E2DC] text-xs">
                <div>
                  <p className="font-mono text-lg font-medium tabular-nums text-[#141413]">
                    {summaryCounts.total}
                  </p>
                  <p className="text-[#5A5851]">
                    {isKm ? 'សកម្មភាពសរុប' : 'Events loaded'}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg font-medium tabular-nums text-[#1D5B79]">
                    {summaryCounts.views}
                  </p>
                  <p className="text-[#5A5851]">
                    {isKm ? 'ការមើល' : 'Views'}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg font-medium tabular-nums text-[#0F5C5C]">
                    {summaryCounts.completions}
                  </p>
                  <p className="text-[#5A5851]">
                    {isKm ? 'បានចុចបញ្ចប់' : 'Completed'}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-lg font-medium tabular-nums text-[#141413]">
                    {summaryCounts.activeUsers}
                  </p>
                  <p className="text-[#5A5851]">
                    {isKm ? 'អ្នកប្រើសកម្ម' : 'Active users'}
                  </p>
                </div>
              </div>
            )}

            {/* Local search & filter controls */}
            {!isLoading && activityRecords.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="relative sm:col-span-5">
                  <Search className="w-3.5 h-3.5 text-[#5A5851] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={activitySearch}
                    onChange={(event) => setActivitySearch(event.target.value)}
                    placeholder={isKm ? 'ស្វែងរកឈ្មោះ អ៊ីមែល ឬរូបភាព…' : 'Search user, email, or item…'}
                    aria-label={isKm ? 'ស្វែងរកសកម្មភាព' : 'Search activity'}
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#E4E2DC] rounded-md text-[#141413] placeholder:text-[#86837A]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <select
                    value={userFilter}
                    onChange={(event) => setUserFilter(event.target.value)}
                    aria-label={isKm ? 'តម្រងតាមអ្នកប្រើ' : 'Filter by user'}
                    className="w-full px-2.5 py-2 text-xs bg-white border border-[#E4E2DC] rounded-md text-[#141413]"
                  >
                    <option value="ALL">{isKm ? 'អ្នកប្រើទាំងអស់' : 'All users'}</option>
                    {uniqueUsersInActivity.map((entry) => (
                      <option key={entry.email} value={entry.email}>
                        {entry.name} ({entry.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={actionFilter}
                    onChange={(event) => setActionFilter(event.target.value as ActivityFilterCategory)}
                    aria-label={isKm ? 'តម្រងតាមសកម្មភាព' : 'Filter by action'}
                    className="w-full px-2.5 py-2 text-xs bg-white border border-[#E4E2DC] rounded-md text-[#141413]"
                  >
                    <option value="all">{isKm ? 'សកម្មភាពទាំងអស់' : 'All actions'}</option>
                    <option value="viewed">{isKm ? 'បានមើល' : 'Viewed'}</option>
                    <option value="completed">{isKm ? 'បានចុចបញ្ចប់ / បើកវិញ' : 'Completed / reopened'}</option>
                    <option value="signin">{isKm ? 'ការចូលគណនី' : 'Sign-ins'}</option>
                    <option value="access">{isKm ? 'ការផ្លាស់ប្តូរសិទ្ធិ' : 'Access changes'}</option>
                  </select>
                </div>
              </div>
            )}

            {/* Activity Timeline OR Per-User Summary */}
            <div className="rounded-xl border border-[#E4E2DC] divide-y divide-[#E4E2DC]">
              {isLoading ? (
                <div className="px-4 py-5 flex items-center gap-2 text-xs text-[#5A5851]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0F5C5C]" />
                  <span>{isKm ? 'កំពុងផ្ទុក…' : 'Loading…'}</span>
                </div>
              ) : filteredActivity.length === 0 ? (
                <p className="px-4 py-5 text-xs text-[#5A5851]">
                  {activityRecords.length === 0
                    ? isKm
                      ? 'មិនទាន់មានសកម្មភាពដែលបានកត់ត្រាទេ។'
                      : 'No activity has been recorded yet.'
                    : isKm
                      ? 'មិនមានសកម្មភាពត្រូវនឹងតម្រងទេ។'
                      : 'No activity matches your current filters.'}
                </p>
              ) : activityTab === 'users' ? (
                userSummaries.map((summary) => {
                  const lastDate = summary.lastActiveMs ? new Date(summary.lastActiveMs) : null;
                  const rel = formatRelativeTime(summary.lastActiveMs, language);
                  return (
                    <div
                      key={summary.email}
                      className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#141413] truncate">{summary.displayName}</p>
                        <p className="text-[11px] text-[#5A5851] truncate">{summary.email}</p>
                        <p className="mt-1 text-[11px] text-[#5A5851]">
                          {isKm ? 'សកម្មភាពចុងក្រោយ៖ ' : 'Last action: '}
                          {getActionLabel(summary.lastAction, language)}
                          {summary.lastDetail ? ` · ${summary.lastDetail}` : ''}
                        </p>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 tabular-nums">
                        <p className="text-[#141413] font-medium">
                          {summary.viewCount} {isKm ? 'បានមើល' : 'viewed'}
                          {' · '}
                          <span className="text-[#0F5C5C]">
                            {summary.completedCount} {isKm ? 'បានបញ្ចប់' : 'completed'}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#5A5851]">
                          {formatDate(lastDate, language)}
                          {rel ? ` · ${rel}` : ''}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                filteredActivity.map((item) => {
                  const { Icon, className } = getActionMeta(item.action);
                  const rel = formatRelativeTime(item.occurredAtMs, language);
                  return (
                    <div key={item.id} className="px-4 py-3 flex items-start gap-3 text-xs">
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${className}`} />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-x-1.5">
                          <span className="font-medium text-[#141413] truncate">
                            {item.displayName || item.email}
                          </span>
                          {item.displayName && item.email && (
                            <span className="text-[11px] text-[#5A5851] truncate">
                              ({item.email})
                            </span>
                          )}
                        </div>
                        <p className="text-[#141413]">
                          <span className="font-medium">{getActionLabel(item.action, language)}</span>
                          {item.detail ? (
                            <span className="text-[#5A5851]"> · {item.detail}</span>
                          ) : null}
                        </p>
                      </div>
                      <div className="text-[11px] text-[#5A5851] shrink-0 text-right tabular-nums">
                        <p>{formatDate(item.occurredAt?.toDate() ?? null, language)}</p>
                        {rel && <p className="text-[10px] opacity-80">{rel}</p>}
                      </div>
                    </div>
                  );
                })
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
