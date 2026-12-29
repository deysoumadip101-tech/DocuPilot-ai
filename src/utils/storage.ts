import type {
  BusinessProfile,
  ChatMessage,
  ComplianceAssessment,
  HistoryEntry,
  LocalUser,
} from '../types/compliance';

const STORAGE_KEY = 'regcompass_workspace_v1';
const USER_HISTORY_STORAGE_KEY = 'docupilot_user_history_v1';
const ACTIVE_HISTORY_KEY = 'docupilot_active_history_v1';
const MAX_HISTORY_ENTRIES = 50;

export interface PersistedWorkspace {
  user: LocalUser | null;
  profile: BusinessProfile | null;
  assessment: ComplianceAssessment | null;
  checklistChecks: Record<string, boolean>;
  chatMessages: ChatMessage[];
  activeHistoryId?: string | null;
}

export function normalizeUserEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function sanitizeChecklistChecks(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const clean: Record<string, boolean> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof val === 'boolean') {
      clean[key] = val;
    }
  }
  return clean;
}

export function sanitizeHistoryEntries(raw: unknown): HistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: HistoryEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Partial<HistoryEntry>;
    if (
      typeof candidate.id !== 'string' ||
      !candidate.id ||
      typeof candidate.userEmail !== 'string' ||
      !candidate.profile ||
      typeof candidate.profile !== 'object' ||
      !candidate.assessment ||
      typeof candidate.assessment !== 'object'
    ) {
      continue;
    }
    const now = new Date().toISOString();
    valid.push({
      id: candidate.id,
      userEmail: normalizeUserEmail(candidate.userEmail),
      profile: candidate.profile,
      assessment: candidate.assessment,
      checklistChecks: sanitizeChecklistChecks(candidate.checklistChecks),
      chatMessages: Array.isArray(candidate.chatMessages) ? candidate.chatMessages : [],
      createdAt: typeof candidate.createdAt === 'string' ? candidate.createdAt : now,
      updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : now,
    });
  }
  return valid
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, MAX_HISTORY_ENTRIES);
}

export function upsertHistoryEntry(
  entries: HistoryEntry[],
  nextEntry: HistoryEntry
): HistoryEntry[] {
  const normalized: HistoryEntry = {
    ...nextEntry,
    userEmail: normalizeUserEmail(nextEntry.userEmail),
    checklistChecks: sanitizeChecklistChecks(nextEntry.checklistChecks),
  };
  const rest = entries.filter((item) => item.id !== normalized.id);
  return [normalized, ...rest]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, MAX_HISTORY_ENTRIES);
}

export function removeHistoryEntry(
  entries: HistoryEntry[],
  entryId: string
): HistoryEntry[] {
  return entries.filter((item) => item.id !== entryId);
}

function readHistoryMap(): Record<string, HistoryEntry[]> {
  try {
    const raw = window.localStorage.getItem(USER_HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const map: Record<string, HistoryEntry[]> = {};
    for (const [email, list] of Object.entries(parsed as Record<string, unknown>)) {
      const key = normalizeUserEmail(email);
      if (key) {
        map[key] = sanitizeHistoryEntries(list);
      }
    }
    return map;
  } catch {
    return {};
  }
}

export function loadUserHistory(email: string): HistoryEntry[] {
  const key = normalizeUserEmail(email);
  if (!key) return [];
  const map = readHistoryMap();
  return map[key] ?? [];
}

export function saveUserHistory(email: string, entries: HistoryEntry[]): void {
  const key = normalizeUserEmail(email);
  if (!key) return;
  try {
    const map = readHistoryMap();
    map[key] = sanitizeHistoryEntries(entries);
    window.localStorage.setItem(USER_HISTORY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function loadLastActiveEntryId(email: string): string | null {
  const key = normalizeUserEmail(email);
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_HISTORY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const value = parsed?.[key];
    return typeof value === 'string' && value ? value : null;
  } catch {
    return null;
  }
}

export function saveLastActiveEntryId(email: string, entryId: string | null): void {
  const key = normalizeUserEmail(email);
  if (!key) return;
  try {
    const raw = window.localStorage.getItem(ACTIVE_HISTORY_KEY);
    const parsed: Record<string, string> =
      raw && typeof JSON.parse(raw) === 'object' ? (JSON.parse(raw) as Record<string, string>) : {};
    if (entryId) {
      parsed[key] = entryId;
    } else {
      delete parsed[key];
    }
    window.localStorage.setItem(ACTIVE_HISTORY_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadWorkspace(): PersistedWorkspace {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        user: null,
        profile: null,
        assessment: null,
        checklistChecks: {},
        chatMessages: [],
        activeHistoryId: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    return {
      user: parsed.user ?? null,
      profile: parsed.profile ?? null,
      assessment: parsed.assessment ?? null,
      checklistChecks: sanitizeChecklistChecks(parsed.checklistChecks),
      chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : [],
      activeHistoryId:
        typeof parsed.activeHistoryId === 'string' ? parsed.activeHistoryId : null,
    };
  } catch {
    return {
      user: null,
      profile: null,
      assessment: null,
      checklistChecks: {},
      chatMessages: [],
      activeHistoryId: null,
    };
  }
}

export function saveWorkspace(data: PersistedWorkspace): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function clearWorkspace(): void {
  try {
    // Only clears the active signed-in session; per-user saved history stays intact.
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore gracefully
  }
}

export function exportWorkspaceAsJson(
  profile: BusinessProfile,
  assessment: ComplianceAssessment,
  checklistChecks: Record<string, boolean>
): void {
  const payload = {
    app: 'DocuPilot',
    exportedAt: new Date().toISOString(),
    disclaimer:
      'Independent informational guidance only. Not submitted to any government department.',
    profile,
    assessment,
    checklistChecks,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const safeName =
    profile.businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'business';
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `docupilot-${safeName}-backup.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
