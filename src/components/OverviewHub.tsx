import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Star,
  Timer,
} from 'lucide-react';
import {
  CARE_PLANS,
  DAILY_EARNINGS_SERIES,
  FIXGO_IMAGES,
  FIXGO_TECHNICIANS,
  formatMoney,
  TECH_PERFORMANCE_METRICS,
  TECHNICIAN_CATEGORIES,
  TOP_BOOKING_SERVICES,
  WEEKLY_ORDER_STATS,
} from '../data/fixgoData';
import type {
  AppView,
  BookingRecord,
  BudgetState,
  CarePlan,
  CurrencyCode,
  IncomingJobRequest,
  MemberAccount,
  RoleView,
  ShopPartItem,
  UiLang,
} from '../types/fixgo';
import {
  EarningsBarChart,
  OrderStatsGroupedChart,
  OrderStatusDonut,
  PerformanceSlaBars,
  TopServicesBars,
} from './AnalyticsCharts';
import ImageWithFallback from './ImageWithFallback';

interface OverviewHubProps {
  roleView: RoleView;
  lang: UiLang;
  currency: CurrencyCode;
  activeAccount: MemberAccount | null;
  bookings: BookingRecord[];
  budget: BudgetState;
  urgentReminderCount: number;
  techOnline: boolean;
  onToggleTechOnline: () => void;
  incomingRequests: IncomingJobRequest[];
  onAcceptRequest: (req: IncomingJobRequest) => void;
  onRejectRequest: (id: string) => void;
  selectedCarePlan: CarePlan['id'];
  onSelectCarePlan: (id: CarePlan['id']) => void;
  shopParts: ShopPartItem[];
  onOpenBooking: (preset?: { serviceId?: string; technicianId?: string; problemDetail?: string }) => void;
  onNavigate: (view: AppView) => void;
  onTrackBooking: (booking: BookingRecord) => void;
}

function formatCountdown(seconds: number): string {
  const s = Math.max(0, seconds);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function OverviewHub({
  roleView,
  lang,
  currency,
  activeAccount,
  bookings,
  budget,
  urgentReminderCount,
  techOnline,
  onToggleTechOnline,
  incomingRequests,
  onAcceptRequest,
  onRejectRequest,
  selectedCarePlan,
  onSelectCarePlan,
  shopParts,
  onOpenBooking,
  onNavigate,
  onTrackBooking,
}: OverviewHubProps) {
  const displayName =
    activeAccount?.fullName || (lang === 'th' ? 'คุณผู้ใช้งาน' : 'Member');

  const activeJobsCount = bookings.filter(
    (b) => b.status === 'matched' || b.status === 'quoted' || b.status === 'in_progress'
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;
  const disputedCount = bookings.filter((b) => b.status === 'disputed').length;
  const lowStockCount = shopParts.filter((p) => p.stock <= 5).length;

  const statusSegments = [
    {
      label: lang === 'th' ? 'เสร็จสิ้น' : 'Completed',
      value: Math.max(12, completedCount + 12),
      color: '#34d399',
    },
    {
      label: lang === 'th' ? 'กำลังดำเนินการ' : 'In Progress',
      value: Math.max(5, activeJobsCount + 5),
      color: '#38bdf8',
    },
    {
      label: lang === 'th' ? 'รอใบเสนอราคา' : 'Pending Quote',
      value: 4,
      color: '#fbbf24',
    },
    {
      label: lang === 'th' ? 'ยกเลิก / ข้อพิพาท' : 'Cancelled / Dispute',
      value: Math.max(1, disputedCount + 1),
      color: '#f87171',
    },
  ];

  // TECHNICIAN CONSOLE VIEW
  if (roleView === 'technician') {
    const netMonthly = Math.max(0, Math.round(budget.techGrossIncome * 0.9));
    return (
      <div className="space-y-6">
        {/* Top Banner with Online Toggle */}
        <section className="flex flex-col gap-5 rounded-2xl border border-hairline bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-accent-text">
              FIXGO Technician · {lang === 'th' ? 'ศูนย์รับงานช่าง' : 'Technician Hub'}
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-ink sm:text-3xl">
              {lang === 'th' ? `สวัสดี ${displayName}` : `Welcome back, ${displayName}`}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {techOnline
                ? lang === 'th'
                  ? 'สถานะออนไลน์: พร้อมรับคำขอซ่อมใกล้พื้นที่ของคุณ'
                  : 'You are online and receiving nearby repair requests.'
                : lang === 'th'
                  ? 'สถานะพักรับงาน: เปิดสวิตช์เมื่อพร้อมออกให้บริการ'
                  : 'Offline mode: toggle online to receive jobs.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onToggleTechOnline}
              role="switch"
              aria-checked={techOnline}
              className={`inline-flex items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                techOnline
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-500'
                  : 'border-hairline bg-canvas text-ink-muted'
              }`}
            >
              <span>{techOnline ? (lang === 'th' ? 'พร้อมรับงาน' : 'Available') : lang === 'th' ? 'พักรับงาน' : 'Offline'}</span>
              <span
                className={`relative h-5 w-9 rounded-full transition-colors ${
                  techOnline ? 'bg-emerald-500' : 'bg-hairline'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                    techOnline ? 'left-4.5' : 'left-0.5'
                  }`}
                />
              </span>
            </button>
          </div>
        </section>

        {/* Technician KPI Strip */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'คำขอใหม่รอตอบรับ' : 'Pending Requests'}</div>
            <div className="font-display mt-2 text-2xl font-bold text-accent-text tabular-nums">
              {incomingRequests.length}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'งานกำลังดำเนินการ' : 'Ongoing Jobs'}</div>
            <div className="font-display mt-2 text-2xl font-bold text-ink tabular-nums">
              {activeJobsCount + 1}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'งานสำเร็จทั้งหมด' : 'Completed Jobs'}</div>
            <div className="font-display mt-2 text-2xl font-bold text-emerald-500 tabular-nums">
              {completedCount + 128}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'รายได้สุทธิเดือนนี้ (หลัง 10%)' : 'Net Earnings (90%)'}</div>
            <div className="font-display mt-2 text-2xl font-bold text-ink tabular-nums">
              {formatMoney(netMonthly, currency)}
            </div>
          </div>
        </section>

        {/* Incoming Job Requests with Live Countdown */}
        <section className="rounded-2xl border border-hairline bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                {lang === 'th' ? 'งานใหม่รอการตอบรับ (นับถอยหลัง)' : 'Incoming Job Requests'}
              </h2>
              <p className="text-xs text-ink-muted">
                {lang === 'th'
                  ? 'กดรับงานก่อนหมดเวลา เพื่อส่งใบเสนอราคาและเริ่มเดินทาง'
                  : 'Accept before the timer expires to claim the booking.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline cursor-pointer"
            >
              {lang === 'th' ? 'ดูตารางงานทั้งหมด' : 'View all bookings'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {incomingRequests.length === 0 ? (
            <div className="mt-5 rounded-xl border border-hairline bg-canvas px-5 py-8 text-center text-sm text-ink-muted">
              {lang === 'th'
                ? 'ไม่มีคำขอใหม่ที่รอตอบรับในขณะนี้ ระบบจะแจ้งเตือนเมื่อมีลูกค้าเรียกช่างในพื้นที่ของคุณ'
                : 'No pending incoming requests right now.'}
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {incomingRequests.map((req) => (
                <article
                  key={req.id}
                  className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-ink-muted tabular-nums">{req.id}</span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-500 tabular-nums">
                        <Timer className="h-3.5 w-3.5" />
                        {lang === 'th' ? 'เหลือเวลา' : 'Left'} {formatCountdown(req.expiresInSeconds)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-ink">{req.serviceName}</h3>
                    <p className="mt-1 text-xs text-ink-muted">{req.customerLabel}</p>
                    <p className="mt-2 text-xs text-ink-muted">{req.note}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {req.area} ({req.distanceKm} กม.)
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {req.preferredSlot}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline pt-4">
                    <div>
                      <div className="text-[11px] text-ink-muted">
                        {lang === 'th' ? 'ยอดรับสุทธิโดยประมาณ' : 'Est. net payout'}
                      </div>
                      <div className="font-display text-lg font-bold text-ink tabular-nums">
                        {formatMoney(req.estimatedPayoutThb, currency)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRejectRequest(req.id)}
                        className="rounded-lg border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink-muted transition-colors hover:border-red-500 hover:text-red-500 cursor-pointer"
                      >
                        {lang === 'th' ? 'ปฏิเสธ' : 'Reject'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAcceptRequest(req)}
                        className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-[#10141c] transition-colors hover:bg-accent-hover cursor-pointer"
                      >
                        {lang === 'th' ? 'รับงานนี้' : 'Accept'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Weekly Earnings & SLA Metrics */}
        <section className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                {lang === 'th' ? 'รายได้รายสัปดาห์ (ข้อมูลสาธิต)' : 'Weekly Earnings (Demo)'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-xs font-medium text-accent-text hover:underline cursor-pointer"
              >
                {lang === 'th' ? 'เปิดกระเป๋าเงิน' : 'Open Wallet'}
              </button>
            </div>
            <EarningsBarChart data={DAILY_EARNINGS_SERIES} currency={currency} lang={lang} />
          </div>

          <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-5">
            <h2 className="font-display mb-4 text-lg font-semibold text-ink">
              {lang === 'th' ? 'มาตรฐานคุณภาพช่าง (SLA)' : 'Performance Metrics'}
            </h2>
            <PerformanceSlaBars metrics={TECH_PERFORMANCE_METRICS} lang={lang} />
            <div className="mt-5 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="w-full rounded-lg border border-hairline bg-canvas px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-accent-text cursor-pointer"
              >
                {lang === 'th' ? 'จัดการทีมช่างของฉัน' : 'Manage My Team'}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ADMIN COMMAND CENTER VIEW (CoolFix + HomeLand style)
  if (roleView === 'admin') {
    const todayRevenue = bookings.reduce((s, b) => s + b.estimatedLabor, 0) + 14850;
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: lang === 'th' ? 'งานใหม่ทั้งหมด' : 'New Orders', val: bookings.length + 24, tone: 'text-sky-500' },
            { label: lang === 'th' ? 'กำลังดำเนินการ' : 'Active Orders', val: activeJobsCount + 12, tone: 'text-amber-500' },
            { label: lang === 'th' ? 'ข้อพิพาทค้างตรวจ' : 'Open Disputes', val: disputedCount, tone: disputedCount > 0 ? 'text-red-500' : 'text-ink' },
            { label: lang === 'th' ? 'งานเสร็จสิ้น' : 'Completed', val: completedCount + 32, tone: 'text-emerald-500' },
            { label: lang === 'th' ? 'ยอดพักเงินวันนี้' : 'Escrow Today', val: formatMoney(todayRevenue, currency), tone: 'text-accent-text' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl border border-hairline bg-surface p-5">
              <div className="text-xs text-ink-muted">{kpi.label}</div>
              <div className={`font-display mt-2 text-2xl font-bold tabular-nums ${kpi.tone}`}>
                {kpi.val}
              </div>
            </div>
          ))}
        </div>

        <section className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-8">
            <h2 className="font-display mb-4 text-lg font-semibold text-ink">
              {lang === 'th' ? 'สถิติคำขอซ่อมรายวัน' : 'Order Statistics'}
            </h2>
            <OrderStatsGroupedChart data={WEEKLY_ORDER_STATS} lang={lang} />
          </div>

          <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-4">
            <h2 className="font-display mb-4 text-lg font-semibold text-ink">
              {lang === 'th' ? 'ช่างผลงานสูงสุด' : 'Top Technicians'}
            </h2>
            <ul className="divide-y divide-hairline">
              {FIXGO_TECHNICIANS.map((tech) => (
                <li key={tech.id} className="flex items-center justify-between py-3 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-ink">{tech.displayName}</div>
                    <div className="truncate text-xs text-ink-muted">
                      {tech.specialty} · {tech.serviceArea.split(',')[0]}
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="font-semibold text-ink">{tech.jobsCompleted}</div>
                    <div className="text-[11px] text-amber-500">★ {tech.rating.toFixed(1)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-6">
            <h2 className="font-display mb-4 text-lg font-semibold text-ink">
              {lang === 'th' ? 'สัดส่วนสถานะงาน' : 'Order Status Mix'}
            </h2>
            <OrderStatusDonut
              segments={statusSegments}
              centerLabel={String(statusSegments.reduce((s, x) => s + x.value, 0))}
              centerSub={lang === 'th' ? 'งานทั้งหมด' : 'Total jobs'}
            />
          </div>

          <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-6">
            <h2 className="font-display mb-4 text-lg font-semibold text-ink">
              {lang === 'th' ? 'หมวดบริการยอดนิยม' : 'Top Booking Services'}
            </h2>
            <TopServicesBars items={TOP_BOOKING_SERVICES} />
          </div>
        </section>
      </div>
    );
  }

  // SHOP HUB VIEW
  if (roleView === 'shop') {
    const stockValue = shopParts.reduce((s, p) => s + p.stock * p.priceThb, 0);
    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-2xl border border-hairline bg-surface">
          <div className="relative h-44 w-full sm:h-52">
            <ImageWithFallback
              src={FIXGO_IMAGES.coverShop}
              alt="หน้าร้านค้าอะไหล่ FIXGO"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="text-xs font-medium text-[#c7f36b]">FIXGO Shop · {lang === 'th' ? 'พาร์ทเนอร์อะไหล่แท้' : 'Parts Partner'}</p>
              <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
                {lang === 'th' ? 'ศูนย์จัดการสต็อกและคำสั่งซื้ออะไหล่' : 'Spare Parts & Fulfillment Hub'}
              </h1>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'รายการสินค้า (SKU)' : 'Total SKUs'}</div>
            <div className="font-display mt-2 text-2xl font-bold text-ink tabular-nums">{shopParts.length}</div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'สินค้าใกล้หมด (<=5)' : 'Low Stock Alerts'}</div>
            <div className={`font-display mt-2 text-2xl font-bold tabular-nums ${lowStockCount > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
              {lowStockCount}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'มูลค่าสต็อกคงเหลือ' : 'Inventory Value'}</div>
            <div className="font-display mt-2 text-2xl font-bold text-ink tabular-nums">
              {formatMoney(stockValue, currency)}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'สถานะเชื่อมงานซ่อม' : 'Service Sync'}</div>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent-text hover:underline cursor-pointer"
            >
              {lang === 'th' ? 'จัดการสต็อกทันที' : 'Manage Inventory'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT: CUSTOMER SUPER-APP OVERVIEW HUB
  return (
    <div className="space-y-8">
      {/* Compact Hero Greeting Banner */}
      <section className="grid gap-6 overflow-hidden rounded-2xl border border-hairline bg-surface lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
          <p className="text-xs font-medium text-accent-text">
            {lang === 'th'
              ? 'แพลตฟอร์มเรียกช่างใกล้คุณ · กรุงเทพมหานคร'
              : 'On-Demand Home & Auto Services · Bangkok'}
          </p>
          <h1
            className="font-display mt-2 font-bold tracking-tight text-ink"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)', lineHeight: 1.12, textWrap: 'balance' }}
          >
            {lang === 'th'
              ? `สวัสดี ${displayName} วันนี้ต้องการเรียกช่างด้านไหน?`
              : `Hello ${displayName}, what can we fix today?`}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {lang === 'th'
              ? 'เรียกช่างได้ทุกประเภท เห็นใบเสนอราคาก่อนเริ่มงาน ยืนยันด้วยภาพ Timestamp และติดตามสถานะจนจบงาน'
              : 'Book verified pros across 8 categories with upfront quotes, timestamp photo proofs, and 30-day warranty.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-accent-hover cursor-pointer"
            >
              {lang === 'th' ? 'เรียกช่างทันที' : 'Book a Technician'}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-4 py-2.5 text-sm font-medium text-ink whitespace-nowrap shrink-0 transition-colors hover:border-accent-text cursor-pointer"
            >
              <CalendarClock className="h-4 w-4 text-accent-text" />
              {lang === 'th'
                ? `แจ้งเตือนซ่อม & AI (${urgentReminderCount})`
                : `Reminders & AI (${urgentReminderCount})`}
            </button>
          </div>
        </div>

        <div className="relative min-h-[220px] lg:col-span-5">
          <ImageWithFallback
            src={FIXGO_IMAGES.heroTechnician}
            alt="ช่างมืออาชีพ FIXGO พร้อมให้บริการในกรุงเทพฯ"
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent lg:bg-gradient-to-r lg:from-surface/60 lg:via-transparent lg:to-transparent" />
        </div>
      </section>

      {/* 8 Core Thai Technician Categories Photo Grid (from user brief!) */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">
              {lang === 'th' ? 'ลูกค้าสามารถเรียกช่างได้ทุกประเภท' : 'All Service Categories'}
            </h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              {lang === 'th'
                ? 'เลือกหมวดบริการเพื่อดูรายละเอียดราคาและจองคิวช่างที่พร้อมรับงาน'
                : 'Choose a trade to inspect starting rates and book available technicians.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-1 text-xs font-medium text-accent-text whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            {lang === 'th' ? 'ดูทั้งหมด' : 'See all'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {TECHNICIAN_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onOpenBooking({ serviceId: cat.serviceId })}
              className="group overflow-hidden rounded-xl border border-hairline bg-surface text-left transition-colors hover:border-accent-text cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-raised">
                <ImageWithFallback
                  src={cat.image}
                  alt={cat.nameTh}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 to-transparent" />
                <span className="absolute right-2.5 bottom-2 text-[11px] font-medium text-white tabular-nums">
                  {lang === 'th' ? `เริ่ม ${formatMoney(cat.startingPriceThb, currency)}` : `From ${formatMoney(cat.startingPriceThb, currency)}`}
                </span>
              </div>
              <div className="p-3.5">
                <div className="text-sm font-semibold text-ink sm:text-base">
                  {lang === 'th' ? cat.nameTh : cat.nameEn}
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                  {lang === 'th' ? cat.subtitleTh : cat.subtitleEn}
                </p>
                <div className="mt-2 text-[11px] text-ink-muted tabular-nums">
                  {lang === 'th' ? `ช่างในระบบ ${cat.techCount} คน` : `${cat.techCount} verified techs`}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Technicians + Book Again / Spending Donut */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              {lang === 'th' ? 'ช่างแนะนำใกล้พื้นที่คุณ' : 'Featured Technicians'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="text-xs font-medium text-accent-text hover:underline cursor-pointer"
            >
              {lang === 'th' ? 'ดูทีมช่างทั้งหมด' : 'View directory'}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {FIXGO_TECHNICIANS.map((tech) => (
              <article
                key={tech.id}
                className="flex flex-col justify-between rounded-xl border border-hairline bg-surface p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-ink-muted">{tech.specialty}</span>
                    <span className={tech.availability === 'available' ? 'font-medium text-emerald-500' : 'text-amber-500'}>
                      {tech.availability === 'available'
                        ? lang === 'th' ? 'พร้อมรับงาน' : 'Available'
                        : lang === 'th' ? 'ติดงานอยู่' : 'Busy'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-ink">{tech.displayName}</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">{tech.serviceArea}</p>
                  <div className="mt-2.5 flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {tech.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{tech.jobsCompleted} {lang === 'th' ? 'งาน' : 'jobs'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 text-emerald-500">
                      <ShieldCheck className="h-3.5 w-3.5" /> KYC
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBooking({ technicianId: tech.id })}
                  className="mt-4 w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text hover:text-accent-text cursor-pointer"
                >
                  {lang === 'th' ? 'เรียกช่างท่านนี้' : 'Book Technician'}
                </button>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-hairline bg-surface p-5">
            <h2 className="font-display mb-4 text-lg font-semibold text-ink">
              {lang === 'th' ? 'สรุปสถานะงานซ่อม' : 'Order Statistics'}
            </h2>
            <OrderStatusDonut
              segments={statusSegments}
              centerLabel={String(bookings.length + 1)}
              centerSub={lang === 'th' ? 'งานของคุณ' : 'Your orders'}
            />
          </div>

          <div className="rounded-xl border border-hairline bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ink">
                {lang === 'th' ? 'จองซ้ำจากประวัติล่าสุด' : 'Book Again'}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('bookings')}
                className="text-xs font-medium text-accent-text hover:underline cursor-pointer"
              >
                {lang === 'th' ? 'ติดตามงาน' : 'Track'}
              </button>
            </div>
            {bookings.length === 0 ? (
              <div className="text-xs text-ink-muted">
                {lang === 'th'
                  ? 'ยังไม่มีประวัติการจองจริง — กดเรียกช่างเพื่อเริ่มต้นบันทึกงานแรกของคุณ'
                  : 'No custom bookings yet. Book your first service to see history here.'}
              </div>
            ) : (
              <ul className="divide-y divide-hairline">
                {bookings.slice(0, 2).map((job) => (
                  <li key={job.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onTrackBooking(job)}
                      className="min-w-0 text-left cursor-pointer"
                    >
                      <div className="truncate font-medium text-ink">{job.serviceName}</div>
                      <div className="truncate text-ink-muted tabular-nums">
                        {job.id} · {job.preferredDate}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking({
                          serviceId: job.serviceId,
                          problemDetail: job.problemDetail,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-hairline bg-canvas px-2.5 py-1.5 font-medium text-ink hover:border-accent-text shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {lang === 'th' ? 'จองซ้ำ' : 'Re-book'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* FIXGO Care Subscription Plans */}
      <section className="border-t border-hairline pt-8">
        <div className="mb-5">
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">
            {lang === 'th' ? 'แพ็กเกจดูแลบ้านและธุรกิจ (FIXGO Care)' : 'Service Plans & Subscriptions'}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {lang === 'th'
              ? 'เลือกเรียกใช้ครั้งต่อครั้ง หรือสมัครแพ็กเกจรายเดือนเพื่อรับโควตาตรวจเช็กและส่วนลดค่าแรง (สาธิต)'
              : 'Choose pay-per-job or a monthly care plan with scheduled check-ups (demo selection).'}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {CARE_PLANS.map((plan) => {
            const active = selectedCarePlan === plan.id;
            return (
              <article
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors ${
                  active
                    ? 'border-accent-text bg-surface'
                    : 'border-hairline bg-surface'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-ink-muted">{plan.inspectionQuota}</span>
                    {plan.recommended && (
                      <span className="font-medium text-accent-text">
                        {lang === 'th' ? 'แนะนำ' : 'Popular'}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold text-ink">
                    {lang === 'th' ? plan.nameTh : plan.nameEn}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted">{plan.audienceTh}</p>

                  <div className="mt-4 flex items-baseline gap-1 tabular-nums">
                    <span className="font-display text-3xl font-bold text-ink">
                      {plan.priceMonthlyThb === 0
                        ? lang === 'th' ? 'ฟรี' : 'Free'
                        : formatMoney(plan.priceMonthlyThb, currency)}
                    </span>
                    {plan.priceMonthlyThb > 0 && (
                      <span className="text-xs text-ink-muted">
                        / {lang === 'th' ? 'เดือน' : 'mo'}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs font-medium text-emerald-500">
                    {plan.discountText}
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-hairline pt-4 text-xs text-ink-muted">
                    {plan.highlightsTh.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCarePlan(plan.id)}
                  className={`mt-6 w-full rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent text-[#10141c]'
                      : 'border border-hairline bg-canvas text-ink hover:border-accent-text'
                  }`}
                >
                  {active
                    ? lang === 'th' ? 'แพ็กเกจที่เลือกอยู่' : 'Selected Plan'
                    : lang === 'th' ? 'เลือกแพ็กเกจนี้' : 'Select Plan'}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
