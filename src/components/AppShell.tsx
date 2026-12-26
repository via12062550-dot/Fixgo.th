import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Moon,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Sun,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AppView,
  CurrencyCode,
  MemberAccount,
  RoleView,
  ThemeMode,
  UiLang,
} from '../types/fixgo';

interface AppShellProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  roleView: RoleView;
  onRoleChange: (role: RoleView) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: UiLang;
  onLangChange: (lang: UiLang) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadNotifications: number;
  onOpenNotifications: () => void;
  activeAccount: MemberAccount | null;
  onOpenAuth: () => void;
  onOpenBooking: () => void;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: AppView;
  labelTh: string;
  labelEn: string;
  shortTh: string;
  shortEn: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'overview',
    labelTh: 'หน้าหลัก',
    labelEn: 'Overview',
    shortTh: 'หน้าหลัก',
    shortEn: 'Home',
    icon: LayoutDashboard,
  },
  {
    id: 'services',
    labelTh: 'บริการและช่าง',
    labelEn: 'Services & Team',
    shortTh: 'บริการ',
    shortEn: 'Services',
    icon: Wrench,
  },
  {
    id: 'bookings',
    labelTh: 'งานและติดตาม',
    labelEn: 'Bookings',
    shortTh: 'งาน',
    shortEn: 'Jobs',
    icon: ClipboardList,
  },
  {
    id: 'reminders',
    labelTh: 'แจ้งเตือน & AI',
    labelEn: 'Reminders & AI',
    shortTh: 'แจ้งเตือน',
    shortEn: 'AI',
    icon: CalendarClock,
  },
  {
    id: 'analytics',
    labelTh: 'กระเป๋าเงิน & สถิติ',
    labelEn: 'Wallet & Stats',
    shortTh: 'สถิติ',
    shortEn: 'Stats',
    icon: BarChart3,
  },
  {
    id: 'shop',
    labelTh: 'ร้านค้าอะไหล่',
    labelEn: 'Shop Parts',
    shortTh: 'อะไหล่',
    shortEn: 'Shop',
    icon: Package,
  },
  {
    id: 'admin',
    labelTh: 'แอดมิน & นโยบาย',
    labelEn: 'Admin & Trust',
    shortTh: 'จัดการ',
    shortEn: 'Admin',
    icon: ShieldCheck,
  },
];

const ROLE_OPTIONS: { id: RoleView; labelTh: string; labelEn: string }[] = [
  { id: 'customer', labelTh: 'ลูกค้า', labelEn: 'Customer' },
  { id: 'technician', labelTh: 'ช่าง', labelEn: 'Technician' },
  { id: 'shop', labelTh: 'ร้านค้า', labelEn: 'Shop' },
  { id: 'admin', labelTh: 'แอดมิน', labelEn: 'Admin' },
];

export default function AppShell({
  activeView,
  onViewChange,
  roleView,
  onRoleChange,
  theme,
  onToggleTheme,
  lang,
  onLangChange,
  currency,
  onCurrencyChange,
  searchQuery,
  onSearchChange,
  unreadNotifications,
  onOpenNotifications,
  activeAccount,
  onOpenAuth,
  onOpenBooking,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeView) || NAV_ITEMS[0];
  const mobileBottomItems = [
    NAV_ITEMS[0],
    NAV_ITEMS[1],
    NAV_ITEMS[2],
    NAV_ITEMS[3],
    NAV_ITEMS[4],
  ];

  const handleSelectView = (view: AppView) => {
    onViewChange(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
        <button
          type="button"
          onClick={() => handleSelectView('overview')}
          className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
        >
          FIXGO
        </button>
        <button
          type="button"
          aria-label={lang === 'th' ? 'ปิดเมนู' : 'Close menu'}
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-raised hover:text-ink lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role Switcher */}
      <div className="border-b border-hairline px-4 py-4">
        <p className="mb-2 px-1 text-xs text-ink-muted">
          {lang === 'th' ? 'มุมมองระบบ' : 'Workspace Role'}
        </p>
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-hairline bg-canvas p-1">
          {ROLE_OPTIONS.map((role) => {
            const active = roleView === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => {
                  onRoleChange(role.id);
                  if (role.id === 'shop' && activeView === 'overview') {
                    handleSelectView('shop');
                  } else if (role.id === 'admin' && activeView === 'overview') {
                    handleSelectView('admin');
                  } else if (activeView !== 'overview') {
                    handleSelectView('overview');
                  }
                }}
                className={`rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent text-[#10141c]'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {lang === 'th' ? role.labelTh : role.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Navigation */}
      <nav aria-label={lang === 'th' ? 'เมนูหลัก' : 'Main navigation'} className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelectView(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-surface-raised text-accent-text'
                      : 'text-ink-muted hover:bg-surface-raised hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{lang === 'th' ? item.labelTh : item.labelEn}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Compact Controls Footer */}
      <div className="space-y-3 border-t border-hairline px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-hairline bg-canvas px-2.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                <span>{lang === 'th' ? 'โหมดสว่าง' : 'Light'}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span>{lang === 'th' ? 'โหมดมืด' : 'Dark'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onLangChange(lang === 'th' ? 'en' : 'th')}
            className="rounded-lg border border-hairline bg-canvas px-2.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'th' ? 'TH / EN' : 'EN / TH'}
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-hairline bg-canvas p-1">
          {(['THB', 'USD', 'SGD'] as CurrencyCode[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onCurrencyChange(code)}
              className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors cursor-pointer ${
                currency === code
                  ? 'bg-surface-raised text-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {code}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onOpenAuth();
          }}
          className="flex w-full items-center gap-2.5 rounded-lg border border-hairline bg-canvas px-3 py-2 text-left text-xs text-ink transition-colors hover:border-accent-text cursor-pointer"
        >
          <User className="h-4 w-4 shrink-0 text-accent-text" />
          <span className="min-w-0 truncate">
            {activeAccount
              ? activeAccount.fullName
              : lang === 'th'
                ? 'เข้าสู่ระบบ / ขอ OTP'
                : 'Sign In / OTP'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] border-r border-hairline bg-surface lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative h-full w-[268px] border-r border-hairline bg-surface">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-[252px]">
        {/* Compact Single-Line Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-hairline bg-surface/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={lang === 'th' ? 'เปิดเมนู' : 'Open menu'}
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-hairline p-2 text-ink hover:bg-surface-raised lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-ink sm:text-base">
                {lang === 'th' ? currentNav.labelTh : currentNav.labelEn}
              </div>
              <div className="hidden truncate text-xs text-ink-muted sm:block">
                FIXGO · {ROLE_OPTIONS.find((r) => r.id === roleView)?.[lang === 'th' ? 'labelTh' : 'labelEn']}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (e.target.value.trim() && activeView === 'overview') {
                    onViewChange('services');
                  }
                }}
                placeholder={lang === 'th' ? 'ค้นหาช่าง บริการ หรือเลขงาน...' : 'Search services or jobs...'}
                className="w-56 rounded-lg border border-hairline bg-canvas py-2 pr-3 pl-9 text-xs text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none xl:w-72"
              />
            </div>

            <button
              type="button"
              aria-label={lang === 'th' ? 'การแจ้งเตือน' : 'Notifications'}
              onClick={onOpenNotifications}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-canvas text-ink transition-colors hover:border-accent-text shrink-0 cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-[#10141c] tabular-nums">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-accent-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{lang === 'th' ? 'เรียกช่าง' : 'Book Now'}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="mx-auto w-full max-w-[1320px] px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (Compact <= 64px height) */}
      <nav
        aria-label={lang === 'th' ? 'เมนูด้านล่าง' : 'Bottom navigation'}
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-hairline bg-surface px-1 lg:hidden"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectView(item.id)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-accent-text' : 'text-ink-muted'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{lang === 'th' ? item.shortTh : item.shortEn}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
