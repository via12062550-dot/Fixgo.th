import type {
  BookingRecord,
  BudgetState,
  CarePlan,
  MaintenanceReminder,
  MemberAccount,
  ReminderComputed,
  ReminderUrgency,
  TeamMember,
  ThemeMode,
} from '../types/fixgo';
import { INITIAL_REMINDERS, INITIAL_TEAM_MEMBERS } from '../data/fixgoData';

const STORAGE_KEYS = {
  reminders: 'fixgo_reminders_v1',
  bookings: 'fixgo_bookings_v1',
  budget: 'fixgo_budget_v1',
  accounts: 'fixgo_accounts_v1',
  activeAccountId: 'fixgo_active_account_id_v1',
  customCovers: 'fixgo_custom_covers_v1',
  shopParts: 'fixgo_shop_parts_v1',
  sampleProofs: 'fixgo_sample_proofs_v1',
  reviews: 'fixgo_reviews_v1',
  claims: 'fixgo_warranty_claims_v1',
  teamMembers: 'fixgo_team_members_v1',
  carePlan: 'fixgo_care_plan_v1',
  themeMode: 'fixgo_theme_mode_v1',
} as const;

export interface StorageResult {
  ok: boolean;
  quotaExceeded?: boolean;
  error?: string;
}

export function safeSetItem(key: string, value: string): StorageResult {
  try {
    window.localStorage.setItem(key, value);
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      ok: false,
      quotaExceeded: isQuota,
      error: isQuota
        ? 'พื้นที่จัดเก็บในเบราว์เซอร์เต็ม (ประมาณ 5 MB) กรุณาลบภาพหลักฐานเก่าหรือกดส่งออกข้อมูลสำรอง'
        : 'ไม่สามารถบันทึกข้อมูลลงเบราว์เซอร์นี้ได้',
    };
  }
}

export function getStorageUsageInfo(): { usedKb: number; limitKb: number; percent: number } {
  let bytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith('fixgo_')) continue;
      const val = window.localStorage.getItem(key) || '';
      bytes += (key.length + val.length) * 2;
    }
  } catch {
    return { usedKb: 0, limitKb: 5120, percent: 0 };
  }
  const usedKb = Math.round(bytes / 1024);
  const limitKb = 5120;
  const percent = Math.min(100, Math.round((usedKb / limitKb) * 100));
  return { usedKb, limitKb, percent };
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return '***';
  return `${digits.slice(0, 3)}-xxx-${digits.slice(-4)}`;
}

export function exportAllFixgoData(): string {
  const dump: Record<string, unknown> = {};
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        try {
          dump[key] = JSON.parse(raw);
        } catch {
          dump[key] = raw;
        }
      }
    });
  } catch {
    // Ignore read errors
  }
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'FIXGO Thailand',
      data: dump,
    },
    null,
    2
  );
}

export function clearAllFixgoData(): void {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore errors
  }
}

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addMonthsIso(dateIso: string, months: number): string {
  const parsed = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return getTodayIso();
  }
  const target = new Date(parsed);
  target.setMonth(target.getMonth() + months);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffDaysFromToday(targetIso: string): number {
  const today = new Date(`${getTodayIso()}T00:00:00`).getTime();
  const target = new Date(`${targetIso}T00:00:00`).getTime();
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function formatThaiDate(dateIso: string): string {
  const parsed = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateIso;
  return parsed.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function computeReminder(reminder: MaintenanceReminder): ReminderComputed {
  const nextDueDate = addMonthsIso(reminder.lastServiceDate, reminder.intervalMonths);
  const daysUntilDue = diffDaysFromToday(nextDueDate);

  const startMs = new Date(`${reminder.lastServiceDate}T00:00:00`).getTime();
  const endMs = new Date(`${nextDueDate}T00:00:00`).getTime();
  const todayMs = new Date(`${getTodayIso()}T00:00:00`).getTime();

  const totalSpan = Math.max(1, endMs - startMs);
  const elapsed = Math.max(0, todayMs - startMs);
  const progressPercent = Math.min(100, Math.round((elapsed / totalSpan) * 100));

  let urgency: ReminderUrgency = 'upcoming';
  if (daysUntilDue < 0) {
    urgency = 'overdue';
  } else if (daysUntilDue <= 30) {
    urgency = 'due_soon';
  }

  return {
    reminder,
    nextDueDate,
    daysUntilDue,
    urgency,
    progressPercent,
  };
}

export function formatDueLabel(daysUntilDue: number): string {
  if (daysUntilDue < 0) {
    return `เลยกำหนด ${Math.abs(daysUntilDue)} วัน`;
  }
  if (daysUntilDue === 0) {
    return 'ถึงกำหนดวันนี้';
  }
  if (daysUntilDue <= 30) {
    return `อีก ${daysUntilDue} วัน`;
  }
  const approxMonths = Math.round(daysUntilDue / 30);
  return `อีกประมาณ ${approxMonths} เดือน (${daysUntilDue} วัน)`;
}

export function formatBaht(amount: number): string {
  return `฿${amount.toLocaleString('th-TH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function loadReminders(): MaintenanceReminder[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.reminders);
    if (!raw) return INITIAL_REMINDERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_REMINDERS;
  } catch {
    return INITIAL_REMINDERS;
  }
}

export function saveReminders(items: MaintenanceReminder[]): StorageResult {
  return safeSetItem(STORAGE_KEYS.reminders, JSON.stringify(items));
}

export function loadBookings(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.bookings);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(items: BookingRecord[]): StorageResult {
  return safeSetItem(STORAGE_KEYS.bookings, JSON.stringify(items));
}

export const DEFAULT_BUDGET: BudgetState = {
  monthlyBudget: 5000,
  spentAmount: 0,
  techGrossIncome: 14500,
  techExpenses: 2800,
};

export function loadBudget(): BudgetState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.budget);
    if (!raw) return DEFAULT_BUDGET;
    const parsed = JSON.parse(raw);
    return {
      monthlyBudget: Number(parsed.monthlyBudget) || 0,
      spentAmount: Number(parsed.spentAmount) || 0,
      techGrossIncome: Number(parsed.techGrossIncome) || 0,
      techExpenses: Number(parsed.techExpenses) || 0,
    };
  } catch {
    return DEFAULT_BUDGET;
  }
}

export function saveBudget(state: BudgetState): StorageResult {
  return safeSetItem(STORAGE_KEYS.budget, JSON.stringify(state));
}

export function generateJobId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  try {
    const arr = new Uint8Array(6);
    window.crypto.getRandomValues(arr);
    for (let i = 0; i < arr.length; i++) {
      suffix += chars[arr[i] % chars.length];
    }
  } catch {
    for (let i = 0; i < 6; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `FG-2612-${suffix}`;
}

export function loadAccounts(): MemberAccount[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.accounts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAccounts(items: MemberAccount[]): StorageResult {
  return safeSetItem(STORAGE_KEYS.accounts, JSON.stringify(items));
}

export function loadActiveAccountId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.activeAccountId);
  } catch {
    return null;
  }
}

export function saveActiveAccountId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(STORAGE_KEYS.activeAccountId, id);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.activeAccountId);
    }
  } catch {
    // Ignore storage errors
  }
}

export interface CustomCovers {
  customer?: string;
  technician?: string;
  shop?: string;
}

export function loadCustomCovers(): CustomCovers {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.customCovers);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCustomCovers(covers: CustomCovers): StorageResult {
  return safeSetItem(STORAGE_KEYS.customCovers, JSON.stringify(covers));
}

export function resizeImageToDataUrl(file: File, maxWidth = 960, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, WebP)'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้อง'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(200, Math.round(img.width * scale));
        const height = Math.max(120, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function loadTeamMembers(): TeamMember[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.teamMembers);
    if (!raw) return INITIAL_TEAM_MEMBERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TEAM_MEMBERS;
  } catch {
    return INITIAL_TEAM_MEMBERS;
  }
}

export function saveTeamMembers(members: TeamMember[]): StorageResult {
  return safeSetItem(STORAGE_KEYS.teamMembers, JSON.stringify(members));
}

export function loadCarePlan(): CarePlan['id'] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.carePlan);
    if (raw === 'once' || raw === 'home' || raw === 'pro') return raw;
    return 'once';
  } catch {
    return 'once';
  }
}

export function saveCarePlan(planId: CarePlan['id']): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.carePlan, planId);
  } catch {
    // Ignore storage errors
  }
}

export function loadThemeMode(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.themeMode);
    if (raw === 'light' || raw === 'dark') return raw;
    return 'dark';
  } catch {
    return 'dark';
  }
}

export function saveThemeMode(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.themeMode, mode);
  } catch {
    // Ignore storage errors
  }
}

