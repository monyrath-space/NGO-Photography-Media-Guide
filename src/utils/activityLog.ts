export type ActivityAction =
  | 'signed_in'
  | 'opened_view'
  | 'viewed_project'
  | 'viewed_reference'
  | 'covered_reference'
  | 'uncovered_reference'
  | 'shared_user'
  | 'revoked_user';

export type ActivityFilterCategory = 'all' | 'viewed' | 'completed' | 'signin' | 'access';

export interface ActivityRecordLike {
  id: string;
  email: string;
  displayName: string;
  action: ActivityAction;
  detail: string | null;
  occurredAtMs: number | null;
}

export interface UserActivitySummary {
  email: string;
  displayName: string;
  totalEvents: number;
  viewCount: number;
  completedCount: number;
  lastActiveMs: number | null;
  lastAction: ActivityAction;
  lastDetail: string | null;
}

const MAX_THROTTLE_KEYS = 120;

export function buildActivityThrottleKey(
  email: string,
  action: ActivityAction,
  detail: string | null
): string {
  const normalizedEmail = email.trim().toLowerCase();
  if (action === 'signed_in' || action === 'shared_user' || action === 'revoked_user') {
    return `${normalizedEmail}:${action}`;
  }
  const normalizedDetail = (detail ?? '').trim().toLowerCase().slice(0, 64);
  return `${normalizedEmail}:${action}:${normalizedDetail}`;
}

export function pruneThrottleMap(
  entries: Record<string, number>,
  maxKeys = MAX_THROTTLE_KEYS
): Record<string, number> {
  const pairs = Object.entries(entries).filter(
    ([, timestamp]) => typeof timestamp === 'number' && Number.isFinite(timestamp)
  );
  if (pairs.length <= maxKeys) {
    return Object.fromEntries(pairs);
  }
  pairs.sort((a, b) => b[1] - a[1]);
  return Object.fromEntries(pairs.slice(0, maxKeys));
}

export function formatReferenceActivityDetail(
  projectId: string,
  order: number,
  titleEn: string,
  maxLength = 120
): string {
  const padded = String(order).padStart(2, '0');
  const raw = `${projectId.toUpperCase()} ${padded} · ${titleEn.trim()}`;
  return raw.slice(0, maxLength);
}

export function formatProjectActivityDetail(
  shortName: string,
  nameEn: string,
  maxLength = 120
): string {
  const raw = `${shortName} — ${nameEn.trim()}`;
  return raw.slice(0, maxLength);
}

export function formatViewActivityDetail(view: string): string {
  const map: Record<string, string> = {
    dashboard: 'Projects overview',
    library: 'Reference Library',
    guide: 'Composition Guide',
    ethics: 'Ethics & Safeguarding',
    admin: 'Admin Dashboard',
  };
  return map[view] ?? view;
}

export function matchesActivityCategory(
  action: ActivityAction,
  category: ActivityFilterCategory
): boolean {
  if (category === 'all') return true;
  if (category === 'viewed') {
    return action === 'opened_view' || action === 'viewed_project' || action === 'viewed_reference';
  }
  if (category === 'completed') {
    return action === 'covered_reference' || action === 'uncovered_reference';
  }
  if (category === 'signin') {
    return action === 'signed_in';
  }
  return action === 'shared_user' || action === 'revoked_user';
}

export function filterActivityItems<T extends ActivityRecordLike>(
  items: T[],
  options: {
    category?: ActivityFilterCategory;
    email?: string;
    query?: string;
  }
): T[] {
  const category = options.category ?? 'all';
  const emailFilter = (options.email ?? 'ALL').trim().toLowerCase();
  const q = (options.query ?? '').trim().toLowerCase();

  return items.filter((item) => {
    if (!matchesActivityCategory(item.action, category)) return false;
    if (emailFilter !== 'all' && item.email.trim().toLowerCase() !== emailFilter) {
      return false;
    }
    if (!q) return true;
    const haystack = [item.displayName, item.email, item.action, item.detail ?? '']
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function summarizeActivityByUser(items: ActivityRecordLike[]): UserActivitySummary[] {
  const byEmail = new Map<string, UserActivitySummary>();

  for (const item of items) {
    const emailKey = item.email.trim().toLowerCase() || 'unknown';
    const existing = byEmail.get(emailKey);
    const isView = matchesActivityCategory(item.action, 'viewed');
    const isCompleted = item.action === 'covered_reference';

    if (!existing) {
      byEmail.set(emailKey, {
        email: item.email,
        displayName: item.displayName || item.email,
        totalEvents: 1,
        viewCount: isView ? 1 : 0,
        completedCount: isCompleted ? 1 : 0,
        lastActiveMs: item.occurredAtMs,
        lastAction: item.action,
        lastDetail: item.detail,
      });
      continue;
    }

    existing.totalEvents += 1;
    if (isView) existing.viewCount += 1;
    if (isCompleted) existing.completedCount += 1;
    if (!existing.displayName && item.displayName) {
      existing.displayName = item.displayName;
    }

    const currentMs = existing.lastActiveMs ?? -1;
    const itemMs = item.occurredAtMs ?? -1;
    if (itemMs > currentMs) {
      existing.lastActiveMs = item.occurredAtMs;
      existing.lastAction = item.action;
      existing.lastDetail = item.detail;
    }
  }

  return Array.from(byEmail.values()).sort((a, b) => {
    const timeA = a.lastActiveMs ?? -1;
    const timeB = b.lastActiveMs ?? -1;
    return timeB - timeA;
  });
}

export function escapeCsvCell(value: string | null | undefined): string {
  const raw = String(value ?? '');
  // Neutralize spreadsheet formula injection characters before quoting.
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildActivityCsv(
  items: ActivityRecordLike[],
  getActionLabel: (action: ActivityAction) => string,
  formatTimestamp: (ms: number | null) => string
): string {
  const headers = ['Date & Time', 'User Name', 'Email', 'Action', 'Details'];
  const rows = items.map((item) => [
    escapeCsvCell(formatTimestamp(item.occurredAtMs)),
    escapeCsvCell(item.displayName || item.email),
    escapeCsvCell(item.email),
    escapeCsvCell(getActionLabel(item.action)),
    escapeCsvCell(item.detail ?? ''),
  ]);
  return [headers.map((h) => escapeCsvCell(h)).join(','), ...rows.map((r) => r.join(','))].join(
    '\n'
  );
}
