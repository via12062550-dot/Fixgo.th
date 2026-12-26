import { useMemo, useState } from 'react';
import { CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { formatMoney } from '../data/fixgoData';
import type {
  BookingRecord,
  BookingStatus,
  CurrencyCode,
  MemberAccount,
  UiLang,
} from '../types/fixgo';
import { maskPhoneNumber } from '../utils/storage';
import RoadmapSection from './RoadmapSection';
import TrustSafetySection from './TrustSafetySection';

interface AdminConsoleViewProps {
  lang: UiLang;
  currency: CurrencyCode;
  bookings: BookingRecord[];
  accounts: MemberAccount[];
  storageUsage: { usedKb: number; limitKb: number; percent: number };
  onLangChange: (lang: UiLang) => void;
  onApproveKyc: (accountId: string) => void;
  onResolveDispute: (bookingId: string, outcome: 'refund' | 'release') => void;
  onTrackBooking: (booking: BookingRecord) => void;
  onExportBackup: () => void;
  onClearAllData: () => void;
}

const STATUS_LABELS: Record<BookingStatus, { th: string; en: string; cls: string }> = {
  requested: { th: 'ส่งคำขอ', en: 'Requested', cls: 'text-sky-500' },
  matched: { th: 'จับคู่แล้ว', en: 'Matched', cls: 'text-sky-500' },
  quoted: { th: 'ส่งใบเสนอราคา', en: 'Quoted', cls: 'text-amber-500' },
  in_progress: { th: 'กำลังซ่อม', en: 'In Progress', cls: 'text-amber-500' },
  completed: { th: 'เสร็จสิ้น', en: 'Completed', cls: 'text-emerald-500' },
  cancelled: { th: 'ยกเลิก', en: 'Cancelled', cls: 'text-red-500' },
  disputed: { th: 'ข้อพิพาท', en: 'Disputed', cls: 'text-red-500' },
};

export default function AdminConsoleView({
  lang,
  currency,
  bookings,
  accounts,
  storageUsage,
  onLangChange,
  onApproveKyc,
  onResolveDispute,
  onTrackBooking,
  onExportBackup,
  onClearAllData,
}: AdminConsoleViewProps) {
  const [tab, setTab] = useState<'ops' | 'trust' | 'roadmap'>('ops');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [confirmErase, setConfirmErase] = useState(false);

  const disputedJobs = bookings.filter((b) => b.status === 'disputed');
  const pendingKyc = accounts.filter((a) => a.kycStatus === 'pending');

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchQ =
        !q ||
        b.id.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [bookings, query, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface p-1">
          {[
            { id: 'ops' as const, th: 'ปฏิบัติการ & KYC', en: 'Operations & KYC' },
            { id: 'trust' as const, th: 'รีวิว & รับประกัน 30 วัน', en: 'Reviews & Warranty' },
            { id: 'roadmap' as const, th: 'แผนพัฒนา 7 ระยะ', en: '7-Phase Roadmap' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === item.id ? 'bg-accent text-[#10141c]' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {lang === 'th' ? item.th : item.en}
            </button>
          ))}
        </div>

        <span className="text-xs text-ink-muted tabular-nums">
          {lang === 'th' ? 'พื้นที่ข้อมูลเบราว์เซอร์' : 'Browser Storage'}: {storageUsage.usedKb} / ~{storageUsage.limitKb} KB ({storageUsage.percent}%)
        </span>
      </div>

      {tab === 'ops' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {lang === 'th'
                  ? 'โหมดจำลอง Admin: การอนุมัติ KYC และการตัดสินข้อพิพาทบนหน้านี้บันทึกเฉพาะในเบราว์เซอร์ ก่อนเปิดใช้งานจริงต้องมีระบบสิทธิ์ (RBAC) และตรวจสอบตัวตนฝั่งเซิร์ฟเวอร์'
                  : 'Admin simulation mode: KYC approvals and dispute decisions are stored locally. Production launch requires server-side RBAC.'}
              </span>
            </div>
          </div>

          {/* Dispute & KYC Queues */}
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-2xl border border-hairline bg-surface p-6">
              <h2 className="font-display text-lg font-semibold text-ink">
                {lang === 'th' ? `คิวตรวจสอบข้อพิพาท (${disputedJobs.length})` : `Dispute Queue (${disputedJobs.length})`}
              </h2>
              {disputedJobs.length === 0 ? (
                <p className="mt-4 text-xs text-ink-muted">
                  {lang === 'th'
                    ? 'ไม่มีงานที่ถูกแจ้งข้อพิพาทค้างอยู่'
                    : 'No open disputes right now.'}
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {disputedJobs.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-xl border border-hairline bg-canvas p-4 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-ink">{job.id}</span>
                        <span className="font-semibold text-ink tabular-nums">
                          {formatMoney(job.estimatedLabor, currency)}
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-ink">{job.serviceName}</p>
                      <p className="mt-1 text-ink-muted">
                        {job.disputeReason || 'ลูกค้าขอพักยอดเพื่อรอตรวจสอบ'}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onResolveDispute(job.id, 'refund')}
                          className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-1.5 font-medium text-red-500 cursor-pointer"
                        >
                          {lang === 'th' ? 'คืนเงินจำลอง (ยกเลิก)' : 'Refund (Cancel)'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveDispute(job.id, 'release')}
                          className="rounded-md bg-emerald-500 px-3 py-1.5 font-semibold text-[#10141c] cursor-pointer"
                        >
                          {lang === 'th' ? 'ปล่อยยอดจำลอง (จบงาน)' : 'Release (Complete)'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-hairline bg-surface p-6">
              <h2 className="font-display text-lg font-semibold text-ink">
                {lang === 'th' ? `คิวอนุมัติยืนยันตัวตน KYC (${pendingKyc.length})` : `KYC Queue (${pendingKyc.length})`}
              </h2>
              {pendingKyc.length === 0 ? (
                <p className="mt-4 text-xs text-ink-muted">
                  {lang === 'th'
                    ? 'ไม่มีคำขอยืนยันตัวตนที่รอตรวจสอบ'
                    : 'No pending KYC verifications.'}
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {pendingKyc.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-canvas p-4 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-ink">{acc.fullName}</div>
                        <div className="text-ink-muted">
                          {acc.role} · {maskPhoneNumber(acc.phone)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onApproveKyc(acc.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1.5 font-semibold text-[#10141c] shrink-0 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {lang === 'th' ? 'อนุมัติ' : 'Approve'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Admin Recent Bookings Data Table */}
          <section className="rounded-2xl border border-hairline bg-surface p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                {lang === 'th' ? 'ตารางคำขอซ่อมทั้งหมด' : 'All Bookings Table'}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={lang === 'th' ? 'ค้นหาเลขงาน / พื้นที่...' : 'Search ID or area...'}
                    className="w-52 rounded-lg border border-hairline bg-canvas py-1.5 pr-3 pl-9 text-xs text-ink"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
                  className="rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-xs text-ink"
                >
                  <option value="all">{lang === 'th' ? 'ทุกสถานะ' : 'All statuses'}</option>
                  {(Object.keys(STATUS_LABELS) as BookingStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {lang === 'th' ? STATUS_LABELS[st].th : STATUS_LABELS[st].en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-hairline text-ink-muted">
                    <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'เลขงาน' : 'ID'}</th>
                    <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'บริการ' : 'Service'}</th>
                    <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'ลูกค้า / เบอร์' : 'Customer'}</th>
                    <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'พื้นที่' : 'Area'}</th>
                    <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'สถานะ' : 'Status'}</th>
                    <th className="py-3 pr-4 text-right font-medium">{lang === 'th' ? 'ค่าแรง' : 'Labor'}</th>
                    <th className="py-3 text-right font-medium">{lang === 'th' ? 'จัดการ' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-ink-muted">
                        {lang === 'th'
                          ? 'ยังไม่มีคำขอซ่อมที่สร้างในเบราว์เซอร์นี้'
                          : 'No custom bookings match your filters.'}
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => {
                      const st = STATUS_LABELS[b.status];
                      return (
                        <tr key={b.id} className="hover:bg-surface-raised/60">
                          <td className="py-3 pr-4 font-mono text-ink tabular-nums">{b.id}</td>
                          <td className="py-3 pr-4 font-medium text-ink">{b.serviceName}</td>
                          <td className="py-3 pr-4 text-ink-muted">
                            {b.customerName} · {maskPhoneNumber(b.phone)}
                          </td>
                          <td className="py-3 pr-4 text-ink-muted">{b.area}</td>
                          <td className={`py-3 pr-4 font-medium ${st.cls}`}>
                            {lang === 'th' ? st.th : st.en}
                          </td>
                          <td className="py-3 pr-4 text-right font-semibold text-ink tabular-nums">
                            {formatMoney(b.estimatedLabor, currency)}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onTrackBooking(b)}
                              className="text-accent-text hover:underline cursor-pointer"
                            >
                              {lang === 'th' ? 'ดูงาน' : 'Open'}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* PDPA Data Controls */}
          <section className="flex flex-col gap-3 rounded-2xl border border-hairline bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-ink-muted">
              <strong className="text-ink">
                {lang === 'th' ? 'การจัดการข้อมูลส่วนบุคคล (PDPA):' : 'Privacy & Data Controls:'}
              </strong>{' '}
              {lang === 'th'
                ? 'สำรองข้อมูลทั้งหมดเป็นไฟล์ JSON หรือล้างข้อมูลในเบราว์เซอร์นี้ได้ทุกเมื่อ'
                : 'Export a JSON backup or erase all local records on this device.'}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onExportBackup}
                className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink hover:border-accent-text cursor-pointer"
              >
                {lang === 'th' ? 'ส่งออก JSON' : 'Export JSON'}
              </button>
              {!confirmErase ? (
                <button
                  type="button"
                  onClick={() => setConfirmErase(true)}
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500 cursor-pointer"
                >
                  {lang === 'th' ? 'ลบข้อมูลทั้งหมด' : 'Erase Data'}
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllData();
                      setConfirmErase(false);
                    }}
                    className="rounded-lg bg-red-500 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    {lang === 'th' ? 'ยืนยันลบ' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmErase(false)}
                    className="text-xs text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {tab === 'trust' && <TrustSafetySection />}
      {tab === 'roadmap' && <RoadmapSection lang={lang} onLangChange={onLangChange} />}
    </div>
  );
}
