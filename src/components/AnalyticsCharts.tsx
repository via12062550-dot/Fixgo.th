import { useState } from 'react';
import { formatMoney } from '../data/fixgoData';
import type { CurrencyCode, UiLang } from '../types/fixgo';

export function EarningsBarChart({
  data,
  currency,
  goalThb = 3000,
  lang,
}: {
  data: { day: string; share: number; fee: number }[];
  currency: CurrencyCode;
  goalThb?: number;
  lang: UiLang;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(goalThb * 1.15, ...data.map((d) => d.share + d.fee));
  const chartHeight = 160;
  const barWidth = 28;
  const gap = 22;
  const svgWidth = data.length * (barWidth + gap) + gap;
  const goalY = chartHeight - (goalThb / maxVal) * chartHeight;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
            {lang === 'th' ? 'ส่วนแบ่งช่าง (90%)' : 'Your share (90%)'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-sky-400/70" />
            {lang === 'th' ? 'ค่าธรรมเนียม (10%)' : 'Platform fee (10%)'}
          </span>
        </div>
        <span className="tabular-nums text-amber-500">
          {lang === 'th' ? 'เป้าหมาย/วัน' : 'Daily goal'}: {formatMoney(goalThb, currency)}
        </span>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${chartHeight + 34}`}
          className="h-52 w-full min-w-[340px]"
          role="img"
          aria-label={lang === 'th' ? 'กราฟรายได้รายวัน' : 'Daily earnings chart'}
        >
          {/* Dashed goal line */}
          <line
            x1={0}
            x2={svgWidth}
            y1={goalY}
            y2={goalY}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            strokeWidth={1}
          />
          {data.map((d, i) => {
            const x = gap + i * (barWidth + gap);
            const shareH = (d.share / maxVal) * chartHeight;
            const feeH = (d.fee / maxVal) * chartHeight;
            const isHovered = hoveredIdx === i;
            return (
              <g
                key={d.day}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={chartHeight - shareH}
                  width={barWidth}
                  height={shareH}
                  rx={4}
                  fill="#c7f36b"
                  opacity={isHovered ? 1 : 0.88}
                />
                <rect
                  x={x}
                  y={chartHeight - shareH - feeH}
                  width={barWidth}
                  height={feeH}
                  rx={3}
                  fill="#38bdf8"
                  opacity={isHovered ? 0.95 : 0.7}
                />
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  textAnchor="middle"
                  className="fill-current text-[11px] text-ink-muted"
                >
                  {d.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-1 min-h-5 text-xs text-ink-muted tabular-nums">
        {hoveredIdx !== null ? (
          <span>
            {data[hoveredIdx].day}: {lang === 'th' ? 'ส่วนแบ่งช่าง' : 'Share'}{' '}
            <strong className="text-ink">{formatMoney(data[hoveredIdx].share, currency)}</strong> ·{' '}
            {lang === 'th' ? 'ค่าธรรมเนียม' : 'Fee'}{' '}
            <strong className="text-ink">{formatMoney(data[hoveredIdx].fee, currency)}</strong>
          </span>
        ) : (
          <span>
            {lang === 'th' ? 'วางเมาส์เหนือแท่งกราฟเพื่อดูยอดแยกส่วนแบ่ง' : 'Hover any bar for payout details'}
          </span>
        )}
      </div>
    </div>
  );
}

export function OrderStatsGroupedChart({
  data,
  lang,
}: {
  data: { label: string; newOrders: number; active: number; done: number }[];
  lang: UiLang;
}) {
  const maxVal = Math.max(10, ...data.flatMap((d) => [d.newOrders, d.active, d.done]));
  const h = 150;
  const groupW = 54;
  const gap = 22;
  const totalW = data.length * (groupW + gap) + gap;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" />
          {lang === 'th' ? 'งานใหม่' : 'New'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
          {lang === 'th' ? 'กำลังดำเนินการ' : 'Active'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
          {lang === 'th' ? 'เสร็จสิ้น' : 'Done'}
        </span>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${totalW} ${h + 30}`}
          className="h-48 w-full min-w-[380px]"
          role="img"
          aria-label={lang === 'th' ? 'สถิติคำขอซ่อมรายวัน' : 'Order statistics chart'}
        >
          {[0.25, 0.5, 0.75, 1].map((t) => (
            <line
              key={t}
              x1={0}
              x2={totalW}
              y1={h - t * h}
              y2={h - t * h}
              stroke="currentColor"
              strokeOpacity={0.1}
            />
          ))}
          {data.map((d, idx) => {
            const x = gap + idx * (groupW + gap);
            const w = 13;
            const nH = (d.newOrders / maxVal) * h;
            const aH = (d.active / maxVal) * h;
            const dH = (d.done / maxVal) * h;
            return (
              <g key={d.label}>
                <rect x={x} y={h - nH} width={w} height={nH} rx={3} fill="#0ea5e9" />
                <rect x={x + 17} y={h - aH} width={w} height={aH} rx={3} fill="#fbbf24" />
                <rect x={x + 34} y={h - dH} width={w} height={dH} rx={3} fill="#34d399" />
                <text
                  x={x + groupW / 2 - 4}
                  y={h + 20}
                  textAnchor="middle"
                  className="fill-current text-[10px] text-ink-muted"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function OrderStatusDonut({
  segments,
  centerLabel,
  centerSub,
}: {
  segments: { label: string; value: number; color: string }[];
  centerLabel: string;
  centerSub: string;
}) {
  const total = Math.max(1, segments.reduce((sum, s) => sum + s.value, 0));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90">
          <circle
            cx={72}
            cy={72}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.1}
            strokeWidth={16}
          />
          {segments.map((seg) => {
            const len = (seg.value / total) * circumference;
            const currentOffset = offset;
            offset += len;
            return (
              <circle
                key={seg.label}
                cx={72}
                cy={72}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={16}
                strokeDasharray={`${len} ${circumference - len}`}
                strokeDashoffset={-currentOffset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-2xl font-bold text-ink tabular-nums">
            {centerLabel}
          </span>
          <span className="text-[11px] text-ink-muted">{centerSub}</span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-2.5 text-xs">
        {segments.map((seg) => {
          const pct = Math.round((seg.value / total) * 100);
          return (
            <li key={seg.label} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-ink-muted">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span>{seg.label}</span>
              </span>
              <span className="font-medium text-ink tabular-nums">
                {seg.value} ({pct}%)
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TopServicesBars({
  items,
}: {
  items: { name: string; orders: number; color: string }[];
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.orders));
  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.round((item.orders / maxVal) * 100);
        return (
          <div key={item.name} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">{item.name}</span>
              <span className="text-ink-muted tabular-nums">{item.orders} งาน</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-raised">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PerformanceSlaBars({
  metrics,
  lang,
}: {
  metrics: { labelTh: string; labelEn: string; value: number; target: number }[];
  lang: UiLang;
}) {
  return (
    <div className="space-y-4">
      {metrics.map((m) => {
        const metTarget = m.value >= m.target;
        return (
          <div key={m.labelEn} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink">
                {lang === 'th' ? m.labelTh : m.labelEn}
              </span>
              <span className="tabular-nums text-ink-muted">
                <strong className={metTarget ? 'text-emerald-500' : 'text-amber-500'}>
                  {m.value}%
                </strong>{' '}
                / {lang === 'th' ? 'เป้า' : 'target'} {m.target}%
              </span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-raised">
              <div
                className={`h-full rounded-full ${metTarget ? 'bg-emerald-400' : 'bg-amber-400'}`}
                style={{ width: `${Math.min(100, m.value)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
