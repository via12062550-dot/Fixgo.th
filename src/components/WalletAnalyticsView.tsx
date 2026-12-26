import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Lock, Wallet } from 'lucide-react';
import {
  DAILY_EARNINGS_SERIES,
  formatMoney,
  SAMPLE_ESCROW_LEDGER,
  TECH_PERFORMANCE_METRICS,
  TOP_BOOKING_SERVICES,
  WEEKLY_ORDER_STATS,
} from '../data/fixgoData';
import type { BookingRecord, BudgetState, CurrencyCode, UiLang } from '../types/fixgo';
import {
  EarningsBarChart,
  OrderStatsGroupedChart,
  OrderStatusDonut,
  PerformanceSlaBars,
  TopServicesBars,
} from './AnalyticsCharts';

interface WalletAnalyticsViewProps {
  lang: UiLang;
  currency: CurrencyCode;
  budget: BudgetState;
  bookings: BookingRecord[];
  onBudgetChange: (next: BudgetState) => void;
}

type PeriodKey = 'today' | 'week' | 'month' | 'all';

const PERIOD_MULTIPLIER: Record<PeriodKey, number> = {
  today: 0.16,
  week: 1,
  month: 3.8,
  all: 12.5,
};

export default function WalletAnalyticsView({
  lang,
  currency,
  budget,
  bookings,
  onBudgetChange,
}: WalletAnalyticsViewProps) {
  const [period, setPeriod] = useState<PeriodKey>('week');
  const [withdrawNotice, setWithdrawNotice] = useState<string | null>(null);

  const mult = PERIOD_MULTIPLIER[period];
  const baseGross = Math.max(1, budget.techGrossIncome) * (mult / 3.8);
  const yourShare = Math.round(baseGross * 0.9);
  const feeAmount = Math.round(baseGross * 0.1);
  const tips = Math.round(420 * mult);
  const avgPerJob = Math.round(yourShare / Math.max(1, Math.round(14 * mult)));

  const onHoldDispute = bookings
    .filter((b) => b.status === 'disputed')
    .reduce((sum, b) => sum + b.estimatedLabor, 0);
  const pendingEscrow =
    bookings
      .filter((b) => b.status === 'quoted' || b.status === 'in_progress')
      .reduce((sum, b) => sum + b.estimatedLabor, 0) + 850;

  const statusSegments = [
    { label: lang === 'th' ? 'เสร็จสิ้น' : 'Completed', value: 18, color: '#34d399' },
    { label: lang === 'th' ? 'กำลังซ่อม' : 'In Progress', value: 7, color: '#38bdf8' },
    { label: lang === 'th' ? 'รอใบเสนอราคา' : 'Pending', value: 4, color: '#fbbf24' },
    {
      label: lang === 'th' ? 'ข้อพิพาท / ยกเลิก' : 'Dispute / Cancelled',
      value: Math.max(1, bookings.filter((b) => b.status === 'disputed' || b.status === 'cancelled').length + 1),
      color: '#f87171',
    },
  ];

  const handleDemoWithdraw = () => {
    setWithdrawNotice(
      lang === 'th'
        ? 'โหมดสาธิต: การถอนเงินจริงต้องเชื่อมต่อ Payment Gateway ที่ได้รับอนุญาตและยืนยันตัวตนบัญชีธนาคารก่อนเปิดใช้งาน'
        : 'Demo mode: Real payouts require a licensed Payment Gateway and verified bank account.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Wallet Hero Card */}
      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Wallet className="h-4 w-4 text-accent-text" />
              <span>{lang === 'th' ? 'กระเป๋าเงิน FIXGO (ข้อมูลสาธิต / ไม่ใช่ระบบรับเงินจริง)' : 'FIXGO Wallet (Demo Escrow Ledger)'}</span>
            </div>
            <div className="font-display mt-2 text-3xl font-bold text-ink tabular-nums sm:text-4xl">
              {formatMoney(Math.max(0, yourShare - budget.techExpenses), currency)}
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              {lang === 'th'
                ? 'ยอดสุทธิหลังหักค่าธรรมเนียมแพลตฟอร์ม 10% และค่าใช้จ่ายที่บันทึกไว้'
                : 'Available balance after 10% platform fee and recorded expenses.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-hairline bg-canvas px-4 py-3">
              <div className="text-[11px] text-ink-muted">{lang === 'th' ? 'พักเงินรออนุมัติ' : 'Pending Escrow'}</div>
              <div className="font-display mt-0.5 text-lg font-semibold text-amber-500 tabular-nums">
                {formatMoney(pendingEscrow, currency)}
              </div>
            </div>
            <div className="rounded-xl border border-hairline bg-canvas px-4 py-3">
              <div className="text-[11px] text-ink-muted">{lang === 'th' ? 'ยอดระงับ (ข้อพิพาท)' : 'On Hold (Dispute)'}</div>
              <div className="font-display mt-0.5 text-lg font-semibold text-red-500 tabular-nums">
                {formatMoney(onHoldDispute, currency)}
              </div>
            </div>
            <button
              type="button"
              onClick={handleDemoWithdraw}
              className="rounded-lg bg-accent px-5 py-3 text-xs font-semibold text-[#10141c] whitespace-nowrap transition-colors hover:bg-accent-hover cursor-pointer"
            >
              {lang === 'th' ? 'ถอนเงิน (จำลอง)' : 'Withdraw (Demo)'}
            </button>
          </div>
        </div>

        {withdrawNotice && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{withdrawNotice}</span>
          </div>
        )}

        {/* Period Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
          <div className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-canvas p-1">
            {(
              [
                { id: 'today', th: 'วันนี้', en: 'Today' },
                { id: 'week', th: 'สัปดาห์นี้', en: 'This week' },
                { id: 'month', th: 'เดือนนี้', en: 'This month' },
                { id: 'all', th: 'ทั้งหมด', en: 'All time' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriod(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  period === tab.id ? 'bg-accent text-[#10141c]' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {lang === 'th' ? tab.th : tab.en}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
            <label className="flex items-center gap-2">
              <span>{lang === 'th' ? 'งบซ่อม/เดือน' : 'Monthly budget'}</span>
              <input
                type="number"
                min={0}
                value={budget.monthlyBudget}
                onChange={(e) =>
                  onBudgetChange({ ...budget, monthlyBudget: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-24 rounded-md border border-hairline bg-canvas px-2 py-1 text-right text-ink tabular-nums"
              />
            </label>
          </div>
        </div>

        {/* 2x2 Breakdown */}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-hairline bg-canvas p-4">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'ยอดรวมก่อนหัก' : 'Gross'}</div>
            <div className="font-display mt-1 text-xl font-bold text-ink tabular-nums">
              {formatMoney(baseGross, currency)}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-canvas p-4">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'ส่วนแบ่งช่าง (90%)' : 'Your Share'}</div>
            <div className="font-display mt-1 text-xl font-bold text-emerald-500 tabular-nums">
              {formatMoney(yourShare, currency)}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-canvas p-4">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'ค่าธรรมเนียม (10%)' : 'Platform Fee'}</div>
            <div className="font-display mt-1 text-xl font-bold text-sky-500 tabular-nums">
              {formatMoney(feeAmount, currency)}
            </div>
          </div>
          <div className="rounded-xl border border-hairline bg-canvas p-4">
            <div className="text-xs text-ink-muted">{lang === 'th' ? 'ทิป / เฉลี่ยต่องาน' : 'Tips / Avg'}</div>
            <div className="font-display mt-1 text-xl font-bold text-ink tabular-nums">
              {formatMoney(tips, currency)} / {formatMoney(avgPerJob, currency)}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Analytics Grid */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-7">
          <h2 className="font-display mb-4 text-lg font-semibold text-ink">
            {lang === 'th' ? 'รายได้รายวันเทียบเป้าหมาย' : 'Daily Earnings vs Goal'}
          </h2>
          <EarningsBarChart data={DAILY_EARNINGS_SERIES} currency={currency} lang={lang} />
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-5">
          <h2 className="font-display mb-4 text-lg font-semibold text-ink">
            {lang === 'th' ? 'สัดส่วนสถานะงานทั้งหมด' : 'Order Status Breakdown'}
          </h2>
          <OrderStatusDonut
            segments={statusSegments}
            centerLabel={String(statusSegments.reduce((s, x) => s + x.value, 0))}
            centerSub={lang === 'th' ? 'งานทั้งหมด' : 'Orders'}
          />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-6">
          <h2 className="font-display mb-4 text-lg font-semibold text-ink">
            {lang === 'th' ? 'สถิติคำขอซ่อมรายวัน' : 'Weekly Order Statistics'}
          </h2>
          <OrderStatsGroupedChart data={WEEKLY_ORDER_STATS} lang={lang} />
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-3">
          <h2 className="font-display mb-4 text-lg font-semibold text-ink">
            {lang === 'th' ? 'บริการยอดนิยม' : 'Top Services'}
          </h2>
          <TopServicesBars items={TOP_BOOKING_SERVICES} />
        </div>
        <div className="rounded-2xl border border-hairline bg-surface p-6 lg:col-span-3">
          <h2 className="font-display mb-4 text-lg font-semibold text-ink">
            {lang === 'th' ? 'ตัวชี้วัดคุณภาพ SLA' : 'SLA Targets'}
          </h2>
          <PerformanceSlaBars metrics={TECH_PERFORMANCE_METRICS} lang={lang} />
        </div>
      </section>

      {/* Escrow Ledger Table */}
      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <h2 className="font-display mb-4 text-lg font-semibold text-ink">
          {lang === 'th' ? 'บัญชีธุรกรรมพักเงิน (Escrow Ledger สาธิต)' : 'Escrow Ledger (Demo)'}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[580px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline text-ink-muted">
                <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'รายการ' : 'Description'}</th>
                <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'เลขงาน' : 'Job ID'}</th>
                <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'วันที่' : 'Date'}</th>
                <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'สถานะ' : 'Status'}</th>
                <th className="py-3 text-right font-medium">{lang === 'th' ? 'จำนวนเงิน' : 'Amount'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {SAMPLE_ESCROW_LEDGER.map((tx) => {
                const isIn = tx.type === 'hold' || tx.type === 'release';
                return (
                  <tr key={tx.id} className="hover:bg-surface-raised/60">
                    <td className="py-3.5 pr-4 font-medium text-ink">
                      <span className="inline-flex items-center gap-2">
                        {isIn ? (
                          <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        {tx.title}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-ink-muted tabular-nums">{tx.jobId}</td>
                    <td className="py-3.5 pr-4 text-ink-muted">{tx.date}</td>
                    <td className="py-3.5 pr-4 text-ink">{tx.statusLabel}</td>
                    <td className="py-3.5 text-right font-semibold text-ink tabular-nums">
                      {formatMoney(tx.amountThb, currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
