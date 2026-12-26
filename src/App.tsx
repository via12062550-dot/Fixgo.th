import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, MapPin, RotateCcw, Sparkles } from 'lucide-react';
import AdminConsoleView from './components/AdminConsoleView';
import AiAnalyzer, { type AiAnalyzerTab } from './components/AiAnalyzer';
import AppShell from './components/AppShell';
import AuthModal, { type AuthMode } from './components/AuthModal';
import BookingModal from './components/BookingModal';
import NotificationsDrawer from './components/NotificationsDrawer';
import OrderTracking from './components/OrderTracking';
import OverviewHub from './components/OverviewHub';
import PhotoProofModal, { PhotoLightbox } from './components/PhotoProofModal';
import ServicesTeamView from './components/ServicesTeamView';
import ShopPartsView from './components/ShopPartsView';
import SmartReminders from './components/SmartReminders';
import WalletAnalyticsView from './components/WalletAnalyticsView';
import {
  FIXGO_SERVICES,
  GPS_PINS,
  INITIAL_INCOMING_REQUESTS,
  INITIAL_REMINDERS,
  SAMPLE_BOOKING,
  SHOP_PARTS_SEED,
} from './data/fixgoData';
import type {
  AppNotification,
  AppView,
  BookingRecord,
  BookingStatus,
  BudgetState,
  CarePlan,
  CurrencyCode,
  IncomingJobRequest,
  JobPhotoProof,
  MaintenanceReminder,
  MemberAccount,
  MemberRole,
  RoleView,
  ShopPartItem,
  TeamMember,
  ThemeMode,
  UiLang,
} from './types/fixgo';
import {
  clearAllFixgoData,
  computeReminder,
  exportAllFixgoData,
  formatBaht,
  generateJobId,
  getStorageUsageInfo,
  getTodayIso,
  loadAccounts,
  loadActiveAccountId,
  loadBookings,
  loadBudget,
  loadCarePlan,
  loadCustomCovers,
  loadReminders,
  loadTeamMembers,
  loadThemeMode,
  resizeImageToDataUrl,
  safeSetItem,
  saveAccounts,
  saveActiveAccountId,
  saveBookings,
  saveBudget,
  saveCarePlan,
  saveCustomCovers,
  saveReminders,
  saveTeamMembers,
  saveThemeMode,
  type CustomCovers,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [roleView, setRoleView] = useState<RoleView>('customer');
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [lang, setLang] = useState<UiLang>('th');
  const [currency, setCurrency] = useState<CurrencyCode>('THB');
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [reminders, setReminders] = useState<MaintenanceReminder[]>(() => loadReminders());
  const [bookings, setBookings] = useState<BookingRecord[]>(() => loadBookings());
  const [budget, setBudget] = useState<BudgetState>(() => loadBudget());
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => loadTeamMembers());
  const [selectedCarePlan, setSelectedCarePlan] = useState<CarePlan['id']>(() => loadCarePlan());

  const [shopParts, setShopParts] = useState<ShopPartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('fixgo_shop_parts_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to seed
    }
    return SHOP_PARTS_SEED;
  });

  const [techOnline, setTechOnline] = useState(true);
  const [incomingRequests, setIncomingRequests] = useState<IncomingJobRequest[]>(
    INITIAL_INCOMING_REQUESTS
  );

  const [trackedJobId, setTrackedJobId] = useState<string>(SAMPLE_BOOKING.id);
  const [aiTab, setAiTab] = useState<AiAnalyzerTab>('problem');
  const [reminderSubTab, setReminderSubTab] = useState<'reminders' | 'ai'>('reminders');

  const [sampleProofs, setSampleProofs] = useState<JobPhotoProof[]>(() => {
    try {
      const raw = window.localStorage.getItem('fixgo_sample_proofs_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [proofTargetBooking, setProofTargetBooking] = useState<BookingRecord | null>(null);
  const [lightboxProof, setLightboxProof] = useState<JobPhotoProof | null>(null);

  const [accounts, setAccounts] = useState<MemberAccount[]>(() => loadAccounts());
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() =>
    loadActiveAccountId()
  );
  const [customCovers, setCustomCovers] = useState<CustomCovers>(() => loadCustomCovers());
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authRole, setAuthRole] = useState<MemberRole>('customer');
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [storageUsage, setStorageUsage] = useState(() => getStorageUsageInfo());

  const [modalOpen, setModalOpen] = useState(false);
  const [modalPreset, setModalPreset] = useState<{
    serviceId?: string;
    technicianId?: string;
    problemDetail?: string;
  }>({});

  // Sync Tailwind v4 class-based dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveThemeMode(theme);
  }, [theme]);

  // Live 1-second countdown for incoming technician job requests
  useEffect(() => {
    if (incomingRequests.length === 0) return;
    const timer = window.setInterval(() => {
      setIncomingRequests((prev) =>
        prev
          .map((req) => ({ ...req, expiresInSeconds: Math.max(0, req.expiresInSeconds - 1) }))
          .filter((req) => req.expiresInSeconds > 0)
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [incomingRequests.length]);

  const checkStorageResult = (res: { ok: boolean; error?: string }) => {
    setStorageUsage(getStorageUsageInfo());
    if (!res.ok && res.error) {
      setStorageWarning(res.error);
    }
  };

  useEffect(() => {
    checkStorageResult(saveReminders(reminders));
  }, [reminders]);

  useEffect(() => {
    checkStorageResult(saveBookings(bookings));
  }, [bookings]);

  useEffect(() => {
    checkStorageResult(saveBudget(budget));
  }, [budget]);

  useEffect(() => {
    checkStorageResult(saveAccounts(accounts));
  }, [accounts]);

  useEffect(() => {
    saveActiveAccountId(activeAccountId);
  }, [activeAccountId]);

  useEffect(() => {
    checkStorageResult(saveCustomCovers(customCovers));
  }, [customCovers]);

  useEffect(() => {
    checkStorageResult(saveTeamMembers(teamMembers));
  }, [teamMembers]);

  useEffect(() => {
    saveCarePlan(selectedCarePlan);
  }, [selectedCarePlan]);

  useEffect(() => {
    checkStorageResult(safeSetItem('fixgo_shop_parts_v1', JSON.stringify(shopParts)));
  }, [shopParts]);

  const activeAccount = useMemo(
    () => accounts.find((acc) => acc.id === activeAccountId) || null,
    [accounts, activeAccountId]
  );

  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#reminders') {
      setActiveView('reminders');
      setReminderSubTab('reminders');
    } else if (hash === '#ai-analyzer') {
      setActiveView('reminders');
      setReminderSubTab('ai');
    } else if (hash === '#tracking') {
      setActiveView('bookings');
    } else if (hash === '#wallet') {
      setActiveView('analytics');
    }
  }, []);

  const urgentReminderCount = useMemo(() => {
    return reminders
      .map(computeReminder)
      .filter((item) => item.urgency === 'overdue' || item.urgency === 'due_soon').length;
  }, [reminders]);

  const notifications: AppNotification[] = useMemo(() => {
    const list: AppNotification[] = [];
    if (urgentReminderCount > 0) {
      list.push({
        id: 'notif-reminders',
        title: `รอบซ่อมใกล้ถึงหรือเลยกำหนด ${urgentReminderCount} รายการ`,
        detail: 'เปิดหน้าแจ้งเตือนเพื่อจองช่างล่วงหน้าหรือให้ AI ช่วยจัดลำดับความสำคัญ',
        timeLabel: 'ตอนนี้',
        targetView: 'reminders',
        severity: 'warning',
      });
    }
    incomingRequests.forEach((req) => {
      list.push({
        id: `notif-${req.id}`,
        title: `คำขอช่างใหม่: ${req.serviceName}`,
        detail: `${req.area} · เหลือเวลาตอบรับ ${Math.floor(req.expiresInSeconds / 60)}:${String(req.expiresInSeconds % 60).padStart(2, '0')}`,
        timeLabel: 'ด่วน',
        targetView: 'overview',
        severity: 'urgent',
      });
    });
    bookings
      .filter((b) => b.status === 'disputed')
      .forEach((b) => {
        list.push({
          id: `notif-dispute-${b.id}`,
          title: `ข้อพิพาทค้างตรวจสอบ (${b.id})`,
          detail: b.disputeReason || b.serviceName,
          timeLabel: 'รอแอดมิน',
          targetView: 'admin',
          severity: 'urgent',
        });
      });
    const lowStock = shopParts.filter((p) => p.stock <= 5).length;
    if (lowStock > 0) {
      list.push({
        id: 'notif-stock',
        title: `อะไหล่ใกล้หมดสต็อก ${lowStock} รายการ`,
        detail: 'ตรวจสอบและเติมสต็อกในหน้าร้านค้าอะไหล่เพื่อรองรับงานซ่อม',
        timeLabel: 'สต็อก',
        targetView: 'shop',
        severity: 'warning',
      });
    }
    return list;
  }, [urgentReminderCount, incomingRequests, bookings, shopParts]);

  const openBooking = (preset?: {
    serviceId?: string;
    technicianId?: string;
    problemDetail?: string;
  }) => {
    setModalPreset(preset || {});
    setModalOpen(true);
  };

  const handleAddReminder = (item: MaintenanceReminder) => {
    setReminders((prev) => [item, ...prev]);
  };

  const handleMarkReminderDone = (id: string) => {
    const today = getTodayIso();
    setReminders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, lastServiceDate: today } : item))
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetReminders = () => {
    setReminders(INITIAL_REMINDERS);
  };

  const handleBookingCreated = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  };

  const handleAcceptRequest = (req: IncomingJobRequest) => {
    const svc = FIXGO_SERVICES.find((s) => s.id === req.serviceId);
    const created: BookingRecord = {
      id: generateJobId(),
      createdAt: new Date().toISOString(),
      serviceId: req.serviceId,
      serviceName: svc?.nameTh || req.serviceName,
      technicianName: activeAccount?.fullName || 'คุณศิริ (โหมดช่าง)',
      customerName: req.customerLabel,
      phone: '0812345678',
      area: req.area,
      preferredDate: getTodayIso(),
      preferredSlot: req.preferredSlot,
      problemDetail: req.note,
      estimatedLabor: Math.round(req.estimatedPayoutThb / 0.9),
      status: 'matched',
    };
    setBookings((prev) => [created, ...prev]);
    setIncomingRequests((prev) => prev.filter((r) => r.id !== req.id));
    setTrackedJobId(created.id);
    setActiveView('bookings');
  };

  const handleRejectRequest = (id: string) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSavePhotoProof = (
    bookingId: string,
    proof: JobPhotoProof,
    advanceStatus: boolean
  ) => {
    if (bookingId === SAMPLE_BOOKING.id) {
      setSampleProofs((prev) => {
        const next = [proof, ...prev];
        checkStorageResult(safeSetItem('fixgo_sample_proofs_v1', JSON.stringify(next)));
        return next;
      });
    } else {
      setBookings((prev) =>
        prev.map((job) =>
          job.id === bookingId
            ? {
                ...job,
                status: advanceStatus ? proof.status : job.status,
                proofs: [proof, ...(job.proofs || [])],
              }
            : job
        )
      );
    }
    setTrackedJobId(bookingId);
  };

  const handleDeletePhotoProof = (bookingId: string, proofId: string) => {
    if (bookingId === SAMPLE_BOOKING.id) {
      setSampleProofs((prev) => {
        const next = prev.filter((p) => p.id !== proofId);
        checkStorageResult(safeSetItem('fixgo_sample_proofs_v1', JSON.stringify(next)));
        return next;
      });
    } else {
      setBookings((prev) =>
        prev.map((job) =>
          job.id === bookingId
            ? { ...job, proofs: (job.proofs || []).filter((p) => p.id !== proofId) }
            : job
        )
      );
    }
    setStorageWarning(null);
  };

  const handleApproveQuote = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((job) =>
        job.id === bookingId ? { ...job, status: 'in_progress', quoteApproved: true } : job
      )
    );
  };

  const handleCancelBooking = (bookingId: string, reason: string) => {
    setBookings((prev) =>
      prev.map((job) =>
        job.id === bookingId ? { ...job, status: 'cancelled', cancelReason: reason } : job
      )
    );
  };

  const handleOpenDispute = (bookingId: string, reason: string) => {
    setBookings((prev) =>
      prev.map((job) =>
        job.id === bookingId ? { ...job, status: 'disputed', disputeReason: reason } : job
      )
    );
  };

  const handleResolveDispute = (bookingId: string, outcome: 'refund' | 'release') => {
    setBookings((prev) =>
      prev.map((job) =>
        job.id === bookingId
          ? {
              ...job,
              status: outcome === 'refund' ? 'cancelled' : 'completed',
              cancelReason:
                outcome === 'refund' ? 'คืนเงินจำลองหลังทีมงานตรวจสอบข้อพิพาท' : undefined,
            }
          : job
      )
    );
  };

  const handleTrackBooking = (record: BookingRecord) => {
    setTrackedJobId(record.id);
    setActiveView('bookings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportBackup = () => {
    const json = exportAllFixgoData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fixgo-backup-${getTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAllData = () => {
    clearAllFixgoData();
    setReminders(INITIAL_REMINDERS);
    setBookings([]);
    setAccounts([]);
    setActiveAccountId(null);
    setCustomCovers({});
    setSampleProofs([]);
    setShopParts(SHOP_PARTS_SEED);
    setStorageWarning(null);
    setStorageUsage(getStorageUsageInfo());
  };

  const openAuth = (mode: AuthMode, role: MemberRole = 'customer') => {
    setAuthMode(mode);
    setAuthRole(role);
    setAuthOpen(true);
  };

  const handleRegisterComplete = (account: MemberAccount) => {
    setAccounts((prev) => {
      const idx = prev.findIndex((a) => a.phone === account.phone);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = account;
        return next;
      }
      return [account, ...prev];
    });
    setActiveAccountId(account.id);
  };

  const handleSubmitKyc = (accountId: string, idLast4: string, docPreview?: string) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              idLast4,
              kycDocPreview: docPreview || acc.kycDocPreview,
              kycStatus: 'pending',
            }
          : acc
      )
    );
  };

  const handleApproveKyc = (accountId: string) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, kycStatus: 'verified' } : acc
      )
    );
  };

  const handleUpdateCoverImage = async (
    slot: 'customer' | 'technician' | 'shop',
    file: File
  ) => {
    try {
      const url = await resizeImageToDataUrl(file, 1080, 0.72);
      setCustomCovers((prev) => ({ ...prev, [slot]: url }));
      if (activeAccount && activeAccount.role === slot) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === activeAccount.id
              ? slot === 'shop'
                ? { ...acc, storefrontImageUrl: url }
                : { ...acc, coverImageUrl: url }
              : acc
          )
        );
      }
    } catch {
      // Ignore invalid image file silently
    }
  };

  const handleUpdateStock = (id: string, delta: number) => {
    setShopParts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStock = Math.max(0, item.stock + delta);
        return {
          ...item,
          stock: nextStock,
          status: nextStock <= 5 ? 'low_stock' : 'in_stock',
        };
      })
    );
  };

  const handleAddPart = (part: ShopPartItem) => {
    setShopParts((prev) => [part, ...prev]);
  };

  return (
    <AppShell
      activeView={activeView}
      onViewChange={setActiveView}
      roleView={roleView}
      onRoleChange={setRoleView}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      lang={lang}
      onLangChange={setLang}
      currency={currency}
      onCurrencyChange={setCurrency}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      unreadNotifications={notifications.length}
      onOpenNotifications={() => setNotificationsOpen(true)}
      activeAccount={activeAccount}
      onOpenAuth={() => openAuth(activeAccount ? 'kyc' : 'login', 'customer')}
      onOpenBooking={() => openBooking()}
    >
      {storageWarning && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-center text-xs text-amber-800 dark:text-amber-200"
        >
          <span>{storageWarning}</span>
          <button
            type="button"
            onClick={() => setStorageWarning(null)}
            className="ml-3 underline cursor-pointer"
          >
            ปิดแจ้งเตือน
          </button>
        </div>
      )}

      {/* VIEW: Overview Hub (Role-Aware!) */}
      {activeView === 'overview' && (
        <OverviewHub
          roleView={roleView}
          lang={lang}
          currency={currency}
          activeAccount={activeAccount}
          bookings={bookings}
          budget={budget}
          urgentReminderCount={urgentReminderCount}
          techOnline={techOnline}
          onToggleTechOnline={() => setTechOnline((v) => !v)}
          incomingRequests={incomingRequests}
          onAcceptRequest={handleAcceptRequest}
          onRejectRequest={handleRejectRequest}
          selectedCarePlan={selectedCarePlan}
          onSelectCarePlan={setSelectedCarePlan}
          shopParts={shopParts}
          onOpenBooking={openBooking}
          onNavigate={setActiveView}
          onTrackBooking={handleTrackBooking}
        />
      )}

      {/* VIEW: Services & Team Roster */}
      {activeView === 'services' && (
        <ServicesTeamView
          lang={lang}
          currency={currency}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          teamMembers={teamMembers}
          onToggleMemberOnline={(id) =>
            setTeamMembers((prev) =>
              prev.map((m) => (m.id === id ? { ...m, online: !m.online } : m))
            )
          }
          onAddTeamMember={(member) => setTeamMembers((prev) => [member, ...prev])}
          onRemoveTeamMember={(id) =>
            setTeamMembers((prev) => prev.filter((m) => m.id !== id))
          }
          onOpenBooking={openBooking}
        />
      )}

      {/* VIEW: Bookings, Live GPS Preview & Timestamp Order Tracking */}
      {activeView === 'bookings' && (
        <div className="space-y-6">
          {/* Quick GPS Matching Preview + Recent Bookings */}
          <section className="grid gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-hairline bg-surface p-5 lg:col-span-7">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-accent-text" />
                  <h2 className="font-display text-base font-semibold text-ink">
                    {lang === 'th' ? 'แผนที่ตำแหน่งช่างใกล้พื้นที่ (จำลอง)' : 'Nearby Technician GPS (Demo)'}
                  </h2>
                </div>
                <span className="text-xs text-ink-muted">
                  {lang === 'th' ? 'กรุงเทพมหานคร' : 'Bangkok Metro'}
                </span>
              </div>
              <div className="relative h-56 overflow-hidden rounded-xl border border-hairline bg-canvas">
                {/* Clean geometric grid map */}
                <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
                  {[20, 40, 60, 80].map((v) => (
                    <g key={v}>
                      <line x1={v} x2={v} y1={0} y2={100} stroke="currentColor" strokeOpacity={0.08} strokeWidth={0.4} />
                      <line x1={0} x2={100} y1={v} y2={v} stroke="currentColor" strokeOpacity={0.08} strokeWidth={0.4} />
                    </g>
                  ))}
                  <path
                    d="M 10 85 Q 35 55 50 50 T 90 18"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={0.8}
                    strokeDasharray="2 2"
                  />
                </svg>
                {GPS_PINS.map((pin) => (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => openBooking({ technicianId: pin.id })}
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-hairline bg-surface px-2 py-1 text-[10px] font-medium text-ink shadow-sm transition-transform hover:scale-105 cursor-pointer"
                  >
                    <span className={pin.status === 'available' ? 'text-emerald-500' : 'text-amber-500'}>
                      ●{' '}
                    </span>
                    {pin.label} · {pin.etaMin}m
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-hairline bg-surface p-5 lg:col-span-5">
              <h2 className="font-display mb-3 text-base font-semibold text-ink">
                {lang === 'th' ? 'งานล่าสุดของคุณ' : 'Your Recent Bookings'}
              </h2>
              {bookings.length === 0 ? (
                <div className="py-10 text-center text-xs text-ink-muted">
                  <p>{lang === 'th' ? 'ยังไม่มีรายการจองจริงที่สร้างไว้' : 'No custom bookings yet.'}</p>
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="mt-3 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-[#10141c] cursor-pointer"
                  >
                    {lang === 'th' ? 'เรียกช่างรายการแรก' : 'Create First Booking'}
                  </button>
                </div>
              ) : (
                <ul className="max-h-56 divide-y divide-hairline overflow-y-auto">
                  {bookings.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setTrackedJobId(b.id)}
                        className="min-w-0 text-left cursor-pointer"
                      >
                        <div className="truncate font-semibold text-ink">{b.serviceName}</div>
                        <div className="truncate text-ink-muted tabular-nums">
                          {b.id} · {b.preferredDate} {b.preferredSlot || ''}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openBooking({
                            serviceId: b.serviceId,
                            problemDetail: b.problemDetail,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-hairline bg-canvas px-2 py-1 text-[11px] text-ink hover:border-accent-text shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {lang === 'th' ? 'จองซ้ำ' : 'Again'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <OrderTracking
            bookings={bookings}
            sampleProofs={sampleProofs}
            trackedJobId={trackedJobId}
            onTrackedJobIdChange={setTrackedJobId}
            onOpenPhotoProof={(booking) => setProofTargetBooking(booking)}
            onViewProof={(proof) => setLightboxProof(proof)}
            onDeleteProof={handleDeletePhotoProof}
            onApproveQuote={handleApproveQuote}
            onCancelBooking={handleCancelBooking}
            onOpenDispute={handleOpenDispute}
          />
        </div>
      )}

      {/* VIEW: Smart Reminders & Gemini AI Analyzer */}
      {activeView === 'reminders' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface p-1 w-fit">
            <button
              type="button"
              onClick={() => setReminderSubTab('reminders')}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                reminderSubTab === 'reminders'
                  ? 'bg-accent text-[#10141c]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              {lang === 'th' ? 'รอบแจ้งเตือนซ่อม' : 'Smart Reminders'}
            </button>
            <button
              type="button"
              onClick={() => setReminderSubTab('ai')}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                reminderSubTab === 'ai'
                  ? 'bg-accent text-[#10141c]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {lang === 'th' ? 'วิเคราะห์อาการ & คำนวณด้วย AI' : 'AI Problem Analyzer'}
            </button>
          </div>

          {reminderSubTab === 'reminders' ? (
            <SmartReminders
              reminders={reminders}
              onAddReminder={handleAddReminder}
              onMarkDone={handleMarkReminderDone}
              onDeleteReminder={handleDeleteReminder}
              onResetDefaults={handleResetReminders}
              onBookForReminder={(rem) =>
                openBooking({
                  serviceId: rem.linkedServiceId,
                  problemDetail: `${rem.title} สำหรับ ${rem.assetName}${rem.note ? ` (${rem.note})` : ''}`,
                })
              }
              onOpenAiReminderAnalysis={() => {
                setAiTab('reminders');
                setReminderSubTab('ai');
              }}
            />
          ) : (
            <AiAnalyzer
              activeTab={aiTab}
              onTabChange={setAiTab}
              reminders={reminders}
              monthlyBudget={budget.monthlyBudget}
              onBookFromAnalysis={(result, problemText) =>
                openBooking({
                  serviceId: result.recommendedServiceId,
                  problemDetail: `${problemText}\n(ประเมินเบื้องต้น ${formatBaht(result.totalMin)}–${formatBaht(result.totalMax)})`,
                })
              }
              onAddReminderFromAnalysis={handleAddReminder}
            />
          )}
        </div>
      )}

      {/* VIEW: Wallet, Escrow & Analytics */}
      {activeView === 'analytics' && (
        <WalletAnalyticsView
          lang={lang}
          currency={currency}
          budget={budget}
          bookings={bookings}
          onBudgetChange={setBudget}
        />
      )}

      {/* VIEW: Shop Parts Manager */}
      {activeView === 'shop' && (
        <ShopPartsView
          lang={lang}
          currency={currency}
          parts={shopParts}
          customCovers={customCovers}
          onUpdateStock={handleUpdateStock}
          onAddPart={handleAddPart}
          onUpdateCover={(file) => handleUpdateCoverImage('shop', file)}
        />
      )}

      {/* VIEW: Admin Console, Trust/Warranty & Roadmap */}
      {activeView === 'admin' && (
        <AdminConsoleView
          lang={lang}
          currency={currency}
          bookings={bookings}
          accounts={accounts}
          storageUsage={storageUsage}
          onLangChange={setLang}
          onApproveKyc={handleApproveKyc}
          onResolveDispute={handleResolveDispute}
          onTrackBooking={handleTrackBooking}
          onExportBackup={handleExportBackup}
          onClearAllData={handleClearAllData}
        />
      )}

      {/* Global Overlays & Modals */}
      <NotificationsDrawer
        isOpen={notificationsOpen}
        lang={lang}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onSelectNotification={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <BookingModal
        isOpen={modalOpen}
        initialServiceId={modalPreset.serviceId}
        initialTechnicianId={modalPreset.technicianId}
        initialProblemDetail={modalPreset.problemDetail}
        onClose={() => setModalOpen(false)}
        onBookingCreated={handleBookingCreated}
        onTrackBooking={handleTrackBooking}
      />

      <PhotoProofModal
        booking={proofTargetBooking}
        onClose={() => setProofTargetBooking(null)}
        onSaveProof={handleSavePhotoProof}
      />

      <PhotoLightbox
        proof={lightboxProof}
        onClose={() => setLightboxProof(null)}
      />

      <AuthModal
        isOpen={authOpen}
        initialMode={authMode}
        initialRole={authRole}
        accounts={accounts}
        activeAccount={activeAccount}
        onClose={() => setAuthOpen(false)}
        onRegisterComplete={handleRegisterComplete}
        onLoginSuccess={(acc) => setActiveAccountId(acc.id)}
        onLogout={() => setActiveAccountId(null)}
        onSubmitKyc={handleSubmitKyc}
      />
    </AppShell>
  );
}
