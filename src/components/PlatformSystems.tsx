import { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Store,
  UserCheck,
  Wrench,
} from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import {
  CURRENCY_RATES,
  FIXGO_IMAGES,
  FIXGO_TECHNICIANS,
  GPS_PINS,
  RBAC_MATRIX,
  SAMPLE_BOOKING,
  SAMPLE_ESCROW_LEDGER,
  SHOP_PARTS_SEED,
  formatMoney,
} from '../data/fixgoData';
import type {
  BookingRecord,
  BookingStatus,
  BudgetState,
  CurrencyCode,
  MemberAccount,
  MemberRole,
  RoleView,
  ShopPartItem,
  UiLang,
} from '../types/fixgo';
import { maskPhoneNumber, safeSetItem, type CustomCovers } from '../utils/storage';

interface PlatformSystemsProps {
  bookings: BookingRecord[];
  budget: BudgetState;
  lang: UiLang;
  currency: CurrencyCode;
  accounts: MemberAccount[];
  activeAccount: MemberAccount | null;
  customCovers: CustomCovers;
  onLangChange: (lang: UiLang) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onBudgetChange: (next: BudgetState) => void;
  onAdvanceBookingStatus: (bookingId: string, nextStatus: BookingStatus) => void;
  onOpenPhotoProof: (booking: BookingRecord) => void;
  onOpenBooking: (preset?: { technicianId?: string }) => void;
  onSelectBookingForTrack: (booking: BookingRecord) => void;
  onOpenAuth: (mode: 'login' | 'register' | 'kyc', role?: MemberRole) => void;
  onUpdateCoverImage: (slot: 'customer' | 'technician' | 'shop', file: File) => void;
  onApproveKyc: (accountId: string) => void;
  onResolveDispute: (bookingId: string, outcome: 'refund' | 'release') => void;
}

const SYSTEM_TABS: {
  id: RoleView;
  name: string;
  subtitleTh: string;
  subtitleEn: string;
}[] = [
  {
    id: 'customer',
    name: 'FIXGO Customer',
    subtitleTh: 'สำหรับลูกค้า',
    subtitleEn: 'Customer App',
  },
  {
    id: 'technician',
    name: 'FIXGO Technician',
    subtitleTh: 'สำหรับช่าง',
    subtitleEn: 'Technician App',
  },
  {
    id: 'shop',
    name: 'FIXGO Shop',
    subtitleTh: 'สำหรับร้านค้า',
    subtitleEn: 'Parts & Shop',
  },
  {
    id: 'admin',
    name: 'FIXGO Admin',
    subtitleTh: 'สำหรับผู้บริหาร',
    subtitleEn: 'Admin Console',
  },
];

const NEXT_STATUS: Partial<Record<BookingStatus, { status: BookingStatus; label: string }>> = {
  requested: { status: 'matched', label: 'รับงาน / จับคู่' },
  matched: { status: 'quoted', label: 'ส่งใบเสนอราคา' },
  quoted: { status: 'in_progress', label: 'อนุมัติและเริ่มงาน' },
  in_progress: { status: 'completed', label: 'ส่งมอบงานเสร็จ' },
};

const STATUS_LABEL_TH: Record<BookingStatus, string> = {
  requested: 'รอจับคู่ช่าง',
  matched: 'จับคู่แล้ว',
  quoted: 'รออนุมัติราคา',
  in_progress: 'กำลังดำเนินการ',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิกแล้ว',
  disputed: 'พักยอด · ข้อพิพาท',
};

export default function PlatformSystems({
  bookings,
  budget,
  lang,
  currency,
  accounts,
  activeAccount,
  customCovers,
  onLangChange,
  onCurrencyChange,
  onBudgetChange,
  onAdvanceBookingStatus,
  onOpenPhotoProof,
  onOpenBooking,
  onSelectBookingForTrack,
  onOpenAuth,
  onUpdateCoverImage,
  onApproveKyc,
  onResolveDispute,
}: PlatformSystemsProps) {
  const [activeSystem, setActiveSystem] = useState<RoleView>('customer');
  const [selectedPinId, setSelectedPinId] = useState<string>(GPS_PINS[0].id);
  const [platformFeePct, setPlatformFeePct] = useState<number>(10);
  const [parts, setParts] = useState<ShopPartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('fixgo_shop_parts_v1');
      if (!raw) return SHOP_PARTS_SEED;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : SHOP_PARTS_SEED;
    } catch {
      return SHOP_PARTS_SEED;
    }
  });
  const [calcMode, setCalcMode] = useState<'customer' | 'tech'>('customer');

  const allJobs = useMemo(() => {
    return bookings.length > 0 ? bookings : [SAMPLE_BOOKING];
  }, [bookings]);

  const selectedPin = useMemo(
    () => GPS_PINS.find((p) => p.id === selectedPinId) || GPS_PINS[0],
    [selectedPinId]
  );

  const selectedTech = useMemo(
    () => FIXGO_TECHNICIANS.find((t) => t.id === selectedPin.id) || FIXGO_TECHNICIANS[0],
    [selectedPin]
  );

  // Derived fee & earnings calculations tied directly to platformFeePct
  const totalGrossJobsThb = useMemo(
    () => allJobs.reduce((sum, j) => sum + j.estimatedLabor, 0),
    [allJobs]
  );
  const platformFeeFromJobs = Math.round((totalGrossJobsThb * platformFeePct) / 100);
  const techNetFromJobs = totalGrossJobsThb - platformFeeFromJobs;
  const remainingBudget = budget.monthlyBudget - budget.spentAmount;
  const techMonthlyFee = Math.round((budget.techGrossIncome * platformFeePct) / 100);
  const techNetAfterFee = budget.techGrossIncome - budget.techExpenses - techMonthlyFee;

  const updatePartStock = (id: string, delta: number) => {
    setParts((prev) => {
      const next = prev.map((item) => {
        if (item.id !== id) return item;
        const nextStock = Math.max(0, item.stock + delta);
        return {
          ...item,
          stock: nextStock,
          status: (nextStock <= 5 ? 'low_stock' : 'in_stock') as 'in_stock' | 'low_stock',
        };
      });
      safeSetItem('fixgo_shop_parts_v1', JSON.stringify(next));
      return next;
    });
  };

  const disputedJobs = useMemo(
    () => bookings.filter((j) => j.status === 'disputed'),
    [bookings]
  );

  const inventoryValueThb = useMemo(
    () => parts.reduce((sum, p) => sum + p.stock * p.priceThb, 0),
    [parts]
  );

  return (
    <section id="wallet" className="border-t border-[#293342]/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#c7f36b]">
              Phase 1–4 · FIXGO Unified Platform
            </p>
            <h2
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#f4f7fa] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {lang === 'th'
                ? 'แยกหน้าจอครบทั้ง 4 ระบบ พร้อม GPS และกระเป๋าเงิน'
                : '4 Dedicated Platform Screens, GPS & Escrow Wallet'}
            </h2>
            <p className="mt-3 text-base text-[#98a6b8]">
              {lang === 'th'
                ? 'ทดลองสลับมุมมองระหว่าง Customer, Technician, Shop และ Admin โดยปรับอัตราค่าธรรมเนียมและอัปเดตสถานะงานเชื่อมกันแบบเรียลไทม์'
                : 'Switch across Customer, Technician, Shop, and Admin views with live fee, job status, and currency conversion.'}
            </p>
          </div>

          {/* Phase 7 Multi-language & multi-currency compact toolbar */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <div className="inline-flex rounded-lg border border-[#293342] bg-[#171e28] p-1">
              {(['th', 'en'] as UiLang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLangChange(code)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium uppercase whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === code
                      ? 'bg-[#293342] text-[#c7f36b]'
                      : 'text-[#98a6b8] hover:text-[#f4f7fa]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg border border-[#293342] bg-[#171e28] p-1">
              {(['THB', 'USD', 'SGD'] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    currency === code
                      ? 'bg-[#c7f36b] text-[#10141c]'
                      : 'text-[#98a6b8] hover:text-[#f4f7fa]'
                  }`}
                >
                  {CURRENCY_RATES[code].symbol} {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Separated System Tabs */}
        <div
          role="tablist"
          aria-label="เลือกระบบ FIXGO"
          className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {SYSTEM_TABS.map((tab) => {
            const active = activeSystem === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSystem(tab.id)}
                className={`rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#c7f36b] bg-[#1e2633]'
                    : 'border-[#293342] bg-[#171e28] hover:border-[#3e4c63]'
                }`}
              >
                <div
                  className={`font-display text-sm font-semibold whitespace-nowrap truncate ${
                    active ? 'text-[#c7f36b]' : 'text-[#f4f7fa]'
                  }`}
                >
                  {tab.name}
                </div>
                <div className="mt-0.5 text-xs text-[#98a6b8]">
                  {lang === 'th' ? tab.subtitleTh : tab.subtitleEn}
                </div>
              </button>
            );
          })}
        </div>

        {/* ACTIVE SYSTEM PANEL */}
        <div className="mt-6 overflow-hidden rounded-xl border border-[#293342] bg-[#171e28]">
          {/* Dedicated 16:9 cover banner for Customer / Technician / Shop */}
          {activeSystem !== 'admin' && (
            <div className="relative h-44 w-full overflow-hidden border-b border-[#293342] sm:h-52">
              <ImageWithFallback
                src={
                  activeSystem === 'customer'
                    ? (activeAccount?.role === 'customer' && activeAccount.coverImageUrl) ||
                      customCovers.customer ||
                      FIXGO_IMAGES.coverCustomer
                    : activeSystem === 'technician'
                    ? (activeAccount?.role === 'technician' && activeAccount.coverImageUrl) ||
                      customCovers.technician ||
                      FIXGO_IMAGES.coverTechnician
                    : (activeAccount?.role === 'shop' && activeAccount.storefrontImageUrl) ||
                      customCovers.shop ||
                      FIXGO_IMAGES.coverShop
                }
                alt={
                  activeSystem === 'customer'
                    ? 'รูปหน้าปก FIXGO Customer'
                    : activeSystem === 'technician'
                    ? 'รูปหน้าปกช่าง FIXGO Technician'
                    : 'รูปหน้าร้านพาร์ตเนอร์ FIXGO Shop'
                }
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10141c]/95 via-[#10141c]/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
                <div>
                  <div className="text-xs font-medium text-[#c7f36b]">
                    {activeSystem === 'customer'
                      ? 'รูปภาพหน้าปกลูกค้า · FIXGO Customer'
                      : activeSystem === 'technician'
                      ? 'รูปภาพหน้าปกช่าง · FIXGO Technician'
                      : 'รูปภาพหน้าร้าน · FIXGO Shop'}
                  </div>
                  <div className="font-display mt-0.5 text-xl font-semibold text-[#f4f7fa] sm:text-2xl">
                    {activeSystem === 'customer'
                      ? activeAccount?.role === 'customer'
                        ? activeAccount.fullName
                        : 'พื้นที่ดูแลบ้านและรถของคุณ'
                      : activeSystem === 'technician'
                      ? activeAccount?.role === 'technician'
                        ? `${activeAccount.fullName} · ${activeAccount.specialty || 'ช่างมืออาชีพ'}`
                        : 'ศูนย์รับงานและสร้างรายได้สำหรับช่าง'
                      : activeAccount?.role === 'shop' && activeAccount.shopName
                      ? activeAccount.shopName
                      : 'หน้าร้านอะไหล่และอุปกรณ์มาตรฐาน FIXGO'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#f4f7fa]/30 bg-[#10141c]/80 px-3 py-2 text-xs font-medium text-[#f4f7fa] backdrop-blur-sm cursor-pointer hover:border-[#c7f36b] hover:text-[#c7f36b]">
                    <Camera className="h-3.5 w-3.5" />
                    <span>
                      {activeSystem === 'shop' ? 'เปลี่ยนรูปหน้าร้าน' : 'เปลี่ยนรูปหน้าปก'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUpdateCoverImage(activeSystem, file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register', activeSystem)}
                    className="rounded-lg bg-[#c7f36b] px-3 py-2 text-xs font-semibold text-[#10141c] whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#b6e655]"
                  >
                    {activeSystem === 'customer'
                      ? 'สมัครเป็นลูกค้า / OTP'
                      : activeSystem === 'technician'
                      ? 'สมัครเป็นช่าง / OTP'
                      : 'ลงทะเบียนร้านค้า'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="p-6 sm:p-7">
          {activeSystem === 'customer' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-base font-semibold text-[#f4f7fa]">
                    <MapPin className="h-5 w-5 text-[#c7f36b]" />
                    <span>
                      {lang === 'th'
                        ? 'จับคู่ช่างใกล้ตัว (จำลองแผนที่ GPS กรุงเทพฯ)'
                        : 'Nearby Technician Matching (Simulated Bangkok GPS)'}
                    </span>
                  </div>
                </div>

                {/* Clean inline SVG coordinate grid map */}
                <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#293342] bg-[#10141c]">
                  <svg
                    viewBox="0 0 100 62"
                    className="h-full w-full"
                    role="img"
                    aria-label="แผนที่จำลองตำแหน่งช่างใกล้เคียงในกรุงเทพฯ"
                  >
                    {/* Subtle street grid lines */}
                    <path
                      d="M0 15 H100 M0 31 H100 M0 47 H100 M20 0 V62 M40 0 V62 M60 0 V62 M80 0 V62"
                      stroke="#202936"
                      strokeWidth="0.6"
                    />
                    <path
                      d="M12 62 L46 28 L96 18 M28 0 L52 62"
                      stroke="#2b384a"
                      strokeWidth="1.2"
                      fill="none"
                    />
                    {/* Radius ring around customer */}
                    <circle
                      cx="48"
                      cy="36"
                      r="18"
                      fill="rgba(199,243,107,0.06)"
                      stroke="#c7f36b"
                      strokeOpacity="0.3"
                      strokeDasharray="2 2"
                      strokeWidth="0.5"
                    />
                    {/* Route line to selected tech */}
                    <line
                      x1="48"
                      y1="36"
                      x2={selectedPin.x}
                      y2={(selectedPin.y * 62) / 100}
                      stroke="#c7f36b"
                      strokeWidth="0.8"
                      strokeDasharray="1.5 1.5"
                    />
                    {/* Customer pin */}
                    <circle cx="48" cy="36" r="2.2" fill="#f4f7fa" />
                    <text x="48" y="42" fill="#f4f7fa" fontSize="3.2" textAnchor="middle">
                      คุณ (จุดนัด)
                    </text>

                    {/* Technician pins */}
                    {GPS_PINS.map((pin) => {
                      const cy = (pin.y * 62) / 100;
                      const isSelected = pin.id === selectedPin.id;
                      const fill =
                        pin.status === 'available' ? '#c7f36b' : '#fbbf24';
                      return (
                        <g
                          key={pin.id}
                          onClick={() => setSelectedPinId(pin.id)}
                          className="cursor-pointer"
                        >
                          {isSelected && (
                            <circle
                              cx={pin.x}
                              cy={cy}
                              r="4.6"
                              fill="none"
                              stroke={fill}
                              strokeWidth="0.7"
                              opacity="0.7"
                            />
                          )}
                          <circle cx={pin.x} cy={cy} r="2.5" fill={fill} />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {GPS_PINS.map((pin) => (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedPin.id === pin.id
                          ? 'border-[#c7f36b] bg-[#202936] text-[#c7f36b]'
                          : 'border-[#293342] bg-[#10141c] text-[#98a6b8] hover:text-[#f4f7fa]'
                      }`}
                    >
                      {pin.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                <div>
                  <div className="text-xs text-[#98a6b8]">
                    {lang === 'th' ? 'ช่างที่เลือกจาก GPS' : 'Selected GPS Technician'}
                  </div>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-[#f4f7fa]">
                    {selectedTech.displayName} · {selectedTech.specialty}
                  </h3>
                  <p className="mt-1 text-sm text-[#98a6b8]">
                    {selectedTech.serviceArea} · ห่าง {selectedPin.distanceKm} กม. · ETA ประมาณ{' '}
                    <span className="tabular-nums text-[#c7f36b]">{selectedPin.etaMin} นาที</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenBooking({ technicianId: selectedTech.id })}
                    className="mt-4 rounded-lg bg-[#c7f36b] px-4 py-2.5 text-sm font-semibold text-[#10141c] cursor-pointer hover:bg-[#b6e655]"
                  >
                    {lang === 'th' ? 'เรียกช่างท่านนี้ทันที' : 'Book This Technician'}
                  </button>
                </div>

                <div>
                  <div className="text-sm font-semibold text-[#f4f7fa]">
                    {lang === 'th' ? 'คำขอของฉันล่าสุด' : 'Recent Customer Orders'}
                  </div>
                  <div className="mt-2 divide-y divide-[#293342] rounded-lg border border-[#293342] bg-[#10141c]">
                    {allJobs.slice(0, 3).map((job) => (
                      <div
                        key={job.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#f4f7fa]">
                            {job.serviceName}
                          </div>
                          <div className="mt-0.5 text-xs text-[#98a6b8] tabular-nums">
                            {job.id} · {STATUS_LABEL_TH[job.status]} ·{' '}
                            {formatMoney(job.estimatedLabor, currency)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectBookingForTrack(job)}
                          className="text-xs font-medium text-[#c7f36b] whitespace-nowrap shrink-0 hover:underline cursor-pointer"
                        >
                          ติดตาม
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSystem === 'technician' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-2 text-base font-semibold text-[#f4f7fa]">
                  <Wrench className="h-5 w-5 text-[#c7f36b]" />
                  <span>
                    {lang === 'th' ? 'คิวงานและอัปเดตสถานะของช่าง' : 'Technician Job Queue'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#98a6b8]">
                  กดปุ่มเพื่อจำลองการรับงาน ส่งใบเสนอราคา และปิดงาน สถานะจะอัปเดตเชื่อมไปยังหน้าติดตามงานทันที
                </p>

                <div className="mt-4 divide-y divide-[#293342] rounded-xl border border-[#293342] bg-[#10141c]">
                  {allJobs.map((job) => {
                    const next = NEXT_STATUS[job.status];
                    const fee = Math.round((job.estimatedLabor * platformFeePct) / 100);
                    const net = job.estimatedLabor - fee;
                    return (
                      <div key={job.id} className="p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#98a6b8]">
                            <span className="font-mono text-[#c7f36b] tabular-nums">{job.id}</span>
                            <span aria-hidden="true">·</span>
                            <span>{STATUS_LABEL_TH[job.status]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{job.area}</span>
                          </div>
                          <div className="mt-1 font-medium text-[#f4f7fa]">{job.serviceName}</div>
                          <div className="mt-0.5 text-xs text-[#98a6b8] tabular-nums">
                            ราคางาน {formatMoney(job.estimatedLabor, currency)} · ค่าธรรมเนียม{' '}
                            {platformFeePct}% ({formatMoney(fee, currency)}) · สุทธิ{' '}
                            <span className="text-[#34d399] font-medium">
                              {formatMoney(net, currency)}
                            </span>
                            {job.proofs && job.proofs.length > 0 && (
                              <>
                                {' '}
                                ·{' '}
                                <span className="text-[#c7f36b]">
                                  หลักฐาน {job.proofs.length} รูป
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-0 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenPhotoProof(job)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#293342] bg-[#171e28] px-3 py-2 text-xs font-medium text-[#f4f7fa] whitespace-nowrap shrink-0 cursor-pointer hover:border-[#c7f36b] hover:text-[#c7f36b]"
                          >
                            <Camera className="h-3.5 w-3.5" />
                            แนบรูป Timestamp
                          </button>

                          {next && !job.isSample ? (
                            <button
                              type="button"
                              onClick={() => onAdvanceBookingStatus(job.id, next.status)}
                              className="rounded-lg bg-[#c7f36b] px-3.5 py-2 text-xs font-semibold text-[#10141c] whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#b6e655]"
                            >
                              {next.label}
                            </button>
                          ) : (
                            <span className="text-xs text-[#98a6b8] whitespace-nowrap shrink-0">
                              {job.isSample ? 'งานตัวอย่าง' : 'ปิดงานแล้ว'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[#293342] bg-[#10141c] p-5 lg:col-span-5">
                <div className="text-sm font-semibold text-[#f4f7fa]">
                  สรุปรายได้ช่าง (หักค่าธรรมเนียม {platformFeePct}%)
                </div>
                <div className="mt-4 divide-y divide-[#293342] text-sm">
                  <div className="flex justify-between py-2.5">
                    <span className="text-[#98a6b8]">ยอดรวมงานในคิว</span>
                    <span className="text-[#f4f7fa] tabular-nums">
                      {formatMoney(totalGrossJobsThb, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <span className="text-[#98a6b8]">ค่าธรรมเนียมแพลตฟอร์ม ({platformFeePct}%)</span>
                    <span className="text-[#fbbf24] tabular-nums">
                      −{formatMoney(platformFeeFromJobs, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="font-medium text-[#f4f7fa]">ประมาณการรายได้สุทธิ</span>
                    <span className="font-display text-xl font-semibold text-[#34d399] tabular-nums">
                      {formatMoney(techNetFromJobs, currency)}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[#98a6b8]">
                  หมายเหตุ: รายได้จริงจะปลดล็อกเข้าบัญชีช่างหลังลูกค้ายืนยันการส่งมอบงานและผ่านการตรวจสอบจาก Payment Gateway
                </p>
              </div>
            </div>
          )}

          {activeSystem === 'shop' && (
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-base font-semibold text-[#f4f7fa]">
                  <Store className="h-5 w-5 text-[#c7f36b]" />
                  <span>
                    {lang === 'th'
                      ? 'จัดการอะไหล่และสต็อกร้านค้าพาร์ตเนอร์'
                      : 'Partner Shop Spare Parts Inventory'}
                  </span>
                </div>
                <div className="text-sm text-[#98a6b8] tabular-nums">
                  มูลค่าสต็อกรวม:{' '}
                  <span className="font-semibold text-[#c7f36b]">
                    {formatMoney(inventoryValueThb, currency)}
                  </span>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-[#293342] bg-[#10141c]">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="border-b border-[#293342] text-xs text-[#98a6b8]">
                    <tr>
                      <th className="px-4 py-3 font-medium">SKU</th>
                      <th className="px-4 py-3 font-medium">รายการอะไหล่</th>
                      <th className="px-4 py-3 font-medium">หมวด</th>
                      <th className="px-4 py-3 font-medium text-right">ราคาขาย</th>
                      <th className="px-4 py-3 font-medium text-center">คงเหลือ</th>
                      <th className="px-4 py-3 font-medium">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#293342]">
                    {parts.map((part) => (
                      <tr key={part.id} className="hover:bg-[#171e28]/60">
                        <td className="px-4 py-3 font-mono text-xs text-[#98a6b8] tabular-nums">
                          {part.sku}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#f4f7fa]">{part.name}</td>
                        <td className="px-4 py-3 text-[#98a6b8]">{part.category}</td>
                        <td className="px-4 py-3 text-right text-[#f4f7fa] tabular-nums">
                          {formatMoney(part.priceThb, currency)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              aria-label={`ลดสต็อก ${part.name}`}
                              onClick={() => updatePartStock(part.id, -1)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#293342] text-[#98a6b8] hover:text-[#f4f7fa] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center font-medium tabular-nums text-[#f4f7fa]">
                              {part.stock}
                            </span>
                            <button
                              type="button"
                              aria-label={`เพิ่มสต็อก ${part.name}`}
                              onClick={() => updatePartStock(part.id, 1)}
                              className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#293342] text-[#98a6b8] hover:text-[#f4f7fa] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium">
                          <span
                            className={
                              part.status === 'low_stock' ? 'text-[#fbbf24]' : 'text-[#34d399]'
                            }
                          >
                            {part.status === 'low_stock' ? 'ใกล้หมด' : 'พร้อมส่ง'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSystem === 'admin' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-5">
                <div className="flex items-center gap-2 text-base font-semibold text-[#f4f7fa]">
                  <ShieldCheck className="h-5 w-5 text-[#c7f36b]" />
                  <span>ตั้งค่าอัตราค่าธรรมเนียมแพลตฟอร์ม</span>
                </div>
                <div className="rounded-xl border border-[#293342] bg-[#10141c] p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#98a6b8]">ค่าธรรมเนียมระบบ (Commission)</span>
                    <span className="font-display text-2xl font-semibold text-[#c7f36b] tabular-nums">
                      {platformFeePct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={1}
                    aria-label="อัตราค่าธรรมเนียมแพลตฟอร์ม"
                    value={platformFeePct}
                    onChange={(e) => setPlatformFeePct(Number(e.target.value))}
                    className="mt-4 w-full accent-[#c7f36b] cursor-pointer"
                  />
                  <p className="mt-2 text-xs text-[#98a6b8]">
                    ปรับค่านี้เพื่อจำลองการคำนวณรายได้สุทธิของช่างและค่าธรรมเนียมแพลตฟอร์มในแท็บ FIXGO Technician และเครื่องคิดเลขด้านล่าง
                  </p>
                </div>

                <div className="rounded-xl border border-[#293342] bg-[#10141c] p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#f4f7fa]">
                    <UserCheck className="h-4 w-4 text-[#34d399]" />
                    <span>คิวตรวจสอบสมาชิกและยืนยันตัวตน (KYC)</span>
                  </div>
                  {accounts.length === 0 ? (
                    <p className="mt-2 text-xs leading-relaxed text-[#98a6b8]">
                      ยังไม่มีสมาชิกใหม่ที่ลงทะเบียนในเบราว์เซอร์นี้ ลองกด “สมัครเป็นช่าง / ลูกค้า” เพื่อทดสอบขอ OTP และอนุมัติ KYC ที่นี่ได้ทันที
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-[#293342]">
                      {accounts.map((acc) => (
                        <div
                          key={acc.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-medium text-[#f4f7fa]">
                              {acc.fullName} ({acc.role === 'customer' ? 'ลูกค้า' : acc.role === 'technician' ? 'ช่าง' : 'ร้านค้า'})
                            </div>
                            <div className="mt-0.5 text-[#98a6b8] tabular-nums">
                              {maskPhoneNumber(acc.phone)} ·{' '}
                              <span
                                className={
                                  acc.kycStatus === 'verified'
                                    ? 'text-[#34d399]'
                                    : acc.kycStatus === 'pending'
                                    ? 'text-[#fbbf24]'
                                    : 'text-[#98a6b8]'
                                }
                              >
                                {acc.kycStatus === 'verified'
                                  ? 'ยืนยัน KYC แล้ว'
                                  : acc.kycStatus === 'pending'
                                  ? `รอตรวจ (ท้าย ${acc.idLast4 || '-'})`
                                  : 'ยังไม่ส่งเอกสาร'}
                              </span>
                            </div>
                          </div>
                          {acc.kycStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => onApproveKyc(acc.id)}
                              className="rounded-md bg-[#34d399] px-2.5 py-1 text-xs font-semibold text-[#10141c] whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              อนุมัติ KYC
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="mt-3 text-xs text-[#fbbf24]">
                    โหมดจำลอง Admin: ระบบจริงต้องตรวจสิทธิ์ผู้ดูแลระบบฝั่งเซิร์ฟเวอร์เท่านั้น ไม่ให้ผู้สมัครอนุมัติตัวเองได้
                  </p>
                </div>

                {disputedJobs.length > 0 && (
                  <div className="rounded-xl border border-[#f87171]/40 bg-[#10141c] p-5">
                    <div className="text-sm font-semibold text-[#fca5a5]">
                      คิวข้อพิพาทที่พักยอดเงิน ({disputedJobs.length})
                    </div>
                    <div className="mt-3 divide-y divide-[#293342]">
                      {disputedJobs.map((job) => (
                        <div key={job.id} className="py-3 text-xs">
                          <div className="font-medium text-[#f4f7fa]">
                            {job.id} · {job.serviceName}
                          </div>
                          <p className="mt-0.5 text-[#98a6b8]">{job.disputeReason || 'รอตรวจสอบ'}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => onResolveDispute(job.id, 'refund')}
                              className="rounded bg-[#fbbf24] px-2.5 py-1 text-xs font-semibold text-[#10141c] cursor-pointer"
                            >
                              คืนเงินจำลอง (ยกเลิก)
                            </button>
                            <button
                              type="button"
                              onClick={() => onResolveDispute(job.id, 'release')}
                              className="rounded bg-[#34d399] px-2.5 py-1 text-xs font-semibold text-[#10141c] cursor-pointer"
                            >
                              ปล่อยยอดจำลอง (จบงาน)
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7">
                <h3 className="text-base font-semibold text-[#f4f7fa]">
                  Phase 2 · ตารางสิทธิ์ผู้ใช้งาน (RBAC Matrix)
                </h3>
                <div className="mt-3 overflow-x-auto rounded-xl border border-[#293342] bg-[#10141c]">
                  <table className="w-full min-w-[520px] text-left text-xs sm:text-sm">
                    <thead className="border-b border-[#293342] text-[#98a6b8]">
                      <tr>
                        <th className="px-4 py-3 font-medium">สิทธิ์การเข้าถึง</th>
                        <th className="px-3 py-3 text-center font-medium">Customer</th>
                        <th className="px-3 py-3 text-center font-medium">Tech</th>
                        <th className="px-3 py-3 text-center font-medium">Shop</th>
                        <th className="px-3 py-3 text-center font-medium">Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#293342]">
                      {RBAC_MATRIX.map((row) => (
                        <tr key={row.permission}>
                          <td className="px-4 py-3 text-[#f4f7fa]">{row.permission}</td>
                          {(['customer', 'technician', 'shop', 'admin'] as const).map((role) => (
                            <td key={role} className="px-3 py-3 text-center">
                              {row[role] ? (
                                <Check className="mx-auto h-4 w-4 text-[#34d399]" />
                              ) : (
                                <span className="text-[#475569]">—</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* WALLET, ESCROW LEDGER & CALCULATOR */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="rounded-xl border border-[#293342] bg-[#171e28] p-6 lg:col-span-6">
            <div className="flex items-center justify-between text-xs text-[#98a6b8]">
              <span className="font-semibold text-[#f4f7fa]">
                FIXGO Wallet · Escrow Ledger
              </span>
              <span>ข้อมูลตัวอย่าง (Demo Only)</span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4 border-b border-[#293342] pb-5">
              <div>
                <div className="text-xs text-[#98a6b8]">ยอดคงเหลือ</div>
                <div className="font-display mt-1 text-xl font-semibold text-[#f4f7fa] tabular-nums sm:text-2xl">
                  {formatMoney(1250, currency)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#98a6b8]">พักเงินสำหรับงาน</div>
                <div className="font-display mt-1 text-xl font-semibold text-[#fbbf24] tabular-nums sm:text-2xl">
                  {formatMoney(850, currency)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#98a6b8]">พร้อมใช้</div>
                <div className="font-display mt-1 text-xl font-semibold text-[#34d399] tabular-nums sm:text-2xl">
                  {formatMoney(400, currency)}
                </div>
              </div>
            </div>

            <div className="mt-4 divide-y divide-[#293342]">
              {SAMPLE_ESCROW_LEDGER.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[#f4f7fa]">{tx.title}</div>
                    <div className="mt-0.5 text-xs text-[#98a6b8] tabular-nums">
                      {tx.jobId} · {tx.date} · {tx.statusLabel}
                    </div>
                  </div>
                  <div className="font-medium text-[#f4f7fa] tabular-nums whitespace-nowrap shrink-0">
                    {formatMoney(tx.amountThb, currency)}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 rounded-lg border border-[#fbbf24]/30 bg-[#fbbf24]/10 p-3 text-xs leading-relaxed text-[#fde68a]">
              ยังไม่ใช่ระบบรับเงินจริง: หน้าจอ Wallet และโครงสร้างรองรับธุรกรรมกับการพักเงินจัดทำไว้เพื่อทดสอบการทำงานเท่านั้น ก่อนเปิดให้บริการจริงต้องเชื่อมต่อ Payment Gateway ที่ได้รับอนุญาต ระบบยืนยันตัวตน (KYC) และขั้นตอนคืนเงิน/จัดการข้อพิพาทตามข้อกำหนด
            </p>
          </div>

          <div className="rounded-xl border border-[#293342] bg-[#171e28] p-6 lg:col-span-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#f4f7fa]">
                  คำนวณงบประมาณ &amp; รายได้สุทธิ
                </h3>
                <p className="mt-0.5 text-xs text-[#98a6b8]">
                  คำนวณหักค่าธรรมเนียมระบบ {platformFeePct}% อัตโนมัติ
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-[#293342] bg-[#10141c] p-1 self-start">
                <button
                  type="button"
                  onClick={() => setCalcMode('customer')}
                  className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    calcMode === 'customer'
                      ? 'bg-[#293342] text-[#f4f7fa]'
                      : 'text-[#98a6b8] hover:text-[#f4f7fa]'
                  }`}
                >
                  งบลูกค้า
                </button>
                <button
                  type="button"
                  onClick={() => setCalcMode('tech')}
                  className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    calcMode === 'tech'
                      ? 'bg-[#293342] text-[#f4f7fa]'
                      : 'text-[#98a6b8] hover:text-[#f4f7fa]'
                  }`}
                >
                  รายได้ช่าง
                </button>
              </div>
            </div>

            {calcMode === 'customer' ? (
              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="plat-budget"
                      className="mb-1.5 block text-sm text-[#98a6b8]"
                    >
                      งบต่อเดือน (บาท)
                    </label>
                    <input
                      id="plat-budget"
                      type="number"
                      min={0}
                      step={100}
                      value={budget.monthlyBudget}
                      onChange={(e) =>
                        onBudgetChange({
                          ...budget,
                          monthlyBudget: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-[#293342] bg-[#10141c] px-3.5 py-2.5 text-sm text-[#f4f7fa] tabular-nums focus:border-[#c7f36b] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="plat-spent"
                      className="mb-1.5 block text-sm text-[#98a6b8]"
                    >
                      จ่ายสะสม (บาท)
                    </label>
                    <input
                      id="plat-spent"
                      type="number"
                      min={0}
                      step={100}
                      value={budget.spentAmount}
                      onChange={(e) =>
                        onBudgetChange({
                          ...budget,
                          spentAmount: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-[#293342] bg-[#10141c] px-3.5 py-2.5 text-sm text-[#f4f7fa] tabular-nums focus:border-[#c7f36b] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[#293342] pt-4">
                  <span className="text-sm text-[#98a6b8]">งบประมาณคงเหลือเดือนนี้</span>
                  <span
                    className={`font-display text-2xl font-semibold tabular-nums ${
                      remainingBudget >= 0 ? 'text-[#c7f36b]' : 'text-[#f87171]'
                    }`}
                  >
                    {formatMoney(remainingBudget, currency)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="plat-gross"
                      className="mb-1.5 block text-sm text-[#98a6b8]"
                    >
                      ยอดงานที่ได้รับ (บาท)
                    </label>
                    <input
                      id="plat-gross"
                      type="number"
                      min={0}
                      step={100}
                      value={budget.techGrossIncome}
                      onChange={(e) =>
                        onBudgetChange({
                          ...budget,
                          techGrossIncome: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-[#293342] bg-[#10141c] px-3.5 py-2.5 text-sm text-[#f4f7fa] tabular-nums focus:border-[#c7f36b] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="plat-exp"
                      className="mb-1.5 block text-sm text-[#98a6b8]"
                    >
                      ค่าใช้จ่ายดำเนินงาน (บาท)
                    </label>
                    <input
                      id="plat-exp"
                      type="number"
                      min={0}
                      step={100}
                      value={budget.techExpenses}
                      onChange={(e) =>
                        onBudgetChange({
                          ...budget,
                          techExpenses: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-[#293342] bg-[#10141c] px-3.5 py-2.5 text-sm text-[#f4f7fa] tabular-nums focus:border-[#c7f36b] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-[#98a6b8] tabular-nums">
                  <span>หักค่าธรรมเนียมแพลตฟอร์ม {platformFeePct}%</span>
                  <span>−{formatMoney(techMonthlyFee, currency)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#293342] pt-4">
                  <span className="text-sm text-[#98a6b8]">รายได้สุทธิโดยประมาณ</span>
                  <span
                    className={`font-display text-2xl font-semibold tabular-nums ${
                      techNetAfterFee >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                    }`}
                  >
                    {formatMoney(techNetAfterFee, currency)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
