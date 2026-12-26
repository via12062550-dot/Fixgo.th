import { useMemo, useState, type FormEvent } from 'react';
import { CalendarClock, Check, Plus, RotateCcw, Trash2, Wrench } from 'lucide-react';
import { REMINDER_TEMPLATES } from '../data/fixgoData';
import type {
  MaintenanceReminder,
  ReminderCategory,
  ReminderUrgency,
} from '../types/fixgo';
import {
  computeReminder,
  formatBaht,
  formatDueLabel,
  formatThaiDate,
  getTodayIso,
} from '../utils/storage';

interface SmartRemindersProps {
  reminders: MaintenanceReminder[];
  onAddReminder: (reminder: MaintenanceReminder) => void;
  onMarkDone: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onResetDefaults: () => void;
  onBookForReminder: (reminder: MaintenanceReminder) => void;
  onOpenAiReminderAnalysis: () => void;
}

type FilterMode = 'all' | ReminderUrgency;

const FILTER_OPTIONS: { id: FilterMode; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'overdue', label: 'เลยกำหนด' },
  { id: 'due_soon', label: 'ใกล้ถึงกำหนด' },
  { id: 'upcoming', label: 'ยังไม่ถึงรอบ' },
];

const URGENCY_STYLES: Record<ReminderUrgency, { label: string; textClass: string; barClass: string }> = {
  overdue: {
    label: 'เลยกำหนดแล้ว',
    textClass: 'text-red-600 dark:text-[#f87171]',
    barClass: 'bg-[#f87171]',
  },
  due_soon: {
    label: 'ใกล้ถึงกำหนด',
    textClass: 'text-amber-600 dark:text-[#fbbf24]',
    barClass: 'bg-[#fbbf24]',
  },
  upcoming: {
    label: 'อยู่ในรอบปกติ',
    textClass: 'text-emerald-600 dark:text-[#34d399]',
    barClass: 'bg-[#c7f36b]',
  },
};

export default function SmartReminders({
  reminders,
  onAddReminder,
  onMarkDone,
  onDeleteReminder,
  onResetDefaults,
  onBookForReminder,
  onOpenAiReminderAnalysis,
}: SmartRemindersProps) {
  const [category, setCategory] = useState<ReminderCategory>('aircon');
  const [assetName, setAssetName] = useState('');
  const [lastServiceDate, setLastServiceDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 5);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  });
  const [intervalMonths, setIntervalMonths] = useState<number>(6);
  const [estimatedCost, setEstimatedCost] = useState<number>(550);
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleCategoryChange = (nextCategory: ReminderCategory) => {
    setCategory(nextCategory);
    const tpl = REMINDER_TEMPLATES[nextCategory];
    setIntervalMonths(tpl.defaultMonths);
    setEstimatedCost(tpl.defaultCost);
    setFormError(null);
  };

  const computedList = useMemo(() => {
    return reminders
      .map(computeReminder)
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  }, [reminders]);

  const filteredList = useMemo(() => {
    if (filter === 'all') return computedList;
    return computedList.filter((item) => item.urgency === filter);
  }, [computedList, filter]);

  const stats = useMemo(() => {
    let urgentCount = 0;
    let dueSoonCost = 0;
    let annualEstimate = 0;
    for (const item of computedList) {
      if (item.urgency === 'overdue' || item.urgency === 'due_soon') {
        urgentCount += 1;
        dueSoonCost += item.reminder.estimatedCost;
      }
      const cyclesPerYear = 12 / Math.max(1, item.reminder.intervalMonths);
      annualEstimate += item.reminder.estimatedCost * cyclesPerYear;
    }
    return {
      total: computedList.length,
      urgentCount,
      dueSoonCost,
      annualEstimate: Math.round(annualEstimate),
    };
  }, [computedList]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (!lastServiceDate) {
      setFormError('กรุณาเลือกวันที่ใช้บริการล่าสุด');
      return;
    }
    if (!intervalMonths || intervalMonths < 1 || intervalMonths > 60) {
      setFormError('กรุณาระบุรอบการแจ้งเตือนระหว่าง 1 ถึง 60 เดือน');
      return;
    }

    const template = REMINDER_TEMPLATES[category];
    const nextReminder: MaintenanceReminder = {
      id: `rem-${Date.now()}`,
      category,
      title: template.label,
      assetName: assetName.trim() || `${template.label} (รายการของฉัน)`,
      lastServiceDate,
      intervalMonths: Math.round(intervalMonths),
      estimatedCost: Math.max(0, Math.round(Number(estimatedCost) || 0)),
      linkedServiceId: template.linkedServiceId,
      note: note.trim() || undefined,
    };

    onAddReminder(nextReminder);
    setAssetName('');
    setNote('');
    setFeedback(`เพิ่มรอบแจ้งเตือน “${nextReminder.assetName}” เรียบร้อยแล้ว`);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <section id="reminders" className="border-t border-hairline/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent-text">FIXGO Smart Reminder</p>
            <h2
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              ดูแลก่อนเสีย ไม่พลาดรอบซ่อม
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              ตั้งรอบบำรุงรักษาตามคู่มือหรือคำแนะนำของช่าง ระบบคำนวณวันครบกำหนดและงบประมาณประเมินทันทีเมื่อเปิดใช้งานบนอุปกรณ์นี้
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={onOpenAiReminderAnalysis}
              className="inline-flex items-center gap-2 rounded-lg bg-[#c7f36b] px-4 py-2 text-sm font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-[#b6e655] cursor-pointer"
            >
              วิเคราะห์งบด้วย AI
            </button>
            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 py-2 text-sm text-ink-muted whitespace-nowrap shrink-0 transition-colors hover:border-hairline hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              รีเซ็ตตัวอย่าง
            </button>
          </div>
        </div>

        {/* Summary strip */}
        <div className="mt-8 grid grid-cols-2 divide-y divide-hairline border-y border-hairline sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
          <div className="py-5 pr-4 sm:px-5 sm:pl-0">
            <div className="text-xs text-ink-muted">รายการที่ติดตาม</div>
            <div className="font-display mt-1 text-2xl font-semibold text-ink tabular-nums">
              {stats.total} รายการ
            </div>
          </div>
          <div className="py-5 pl-4 sm:px-5">
            <div className="text-xs text-ink-muted">ต้องดูแลใน 30 วัน</div>
            <div
              className={`font-display mt-1 text-2xl font-semibold tabular-nums ${
                stats.urgentCount > 0 ? 'text-amber-600 dark:text-[#fbbf24]' : 'text-emerald-600 dark:text-[#34d399]'
              }`}
            >
              {stats.urgentCount} รายการ
            </div>
          </div>
          <div className="py-5 pr-4 sm:px-5">
            <div className="text-xs text-ink-muted">งบประเมินที่ใกล้ถึงรอบ</div>
            <div className="font-display mt-1 text-2xl font-semibold text-ink tabular-nums">
              {formatBaht(stats.dueSoonCost)}
            </div>
          </div>
          <div className="py-5 pl-4 sm:px-5 sm:pr-0">
            <div className="text-xs text-ink-muted">ประเมินค่าบำรุงรักษาทั้งปี</div>
            <div className="font-display mt-1 text-2xl font-semibold text-accent-text tabular-nums">
              {formatBaht(stats.annualEstimate)}
            </div>
          </div>
        </div>

        {/* Main 2-column layout: Add form + Live tracker */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-hairline bg-surface p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2 text-base font-semibold text-ink">
              <CalendarClock className="h-5 w-5 text-accent-text" />
              <span>เพิ่มรอบแจ้งเตือนใหม่</span>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              เลือกหมวดบริการแล้วกำหนดวันที่ใช้บริการครั้งล่าสุด
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="reminder-category"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  ประเภทบริการ
                </label>
                <select
                  id="reminder-category"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as ReminderCategory)}
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                >
                  {(Object.keys(REMINDER_TEMPLATES) as ReminderCategory[]).map((key) => (
                    <option key={key} value={key}>
                      {REMINDER_TEMPLATES[key].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="reminder-asset"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  ชื่ออุปกรณ์หรือรถที่ต้องการดูแล
                </label>
                <input
                  id="reminder-asset"
                  type="text"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  placeholder={REMINDER_TEMPLATES[category].placeholderAsset}
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reminder-date"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    วันที่ใช้บริการล่าสุด
                  </label>
                  <input
                    id="reminder-date"
                    type="date"
                    max={getTodayIso()}
                    value={lastServiceDate}
                    onChange={(e) => setLastServiceDate(e.target.value)}
                    className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-accent-text focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reminder-interval"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    เตือนทุก (เดือน)
                  </label>
                  <input
                    id="reminder-interval"
                    type="number"
                    min={1}
                    max={60}
                    value={intervalMonths}
                    onChange={(e) => setIntervalMonths(Number(e.target.value))}
                    className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-accent-text focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[3, 6, 12].map((months) => (
                  <button
                    key={months}
                    type="button"
                    onClick={() => setIntervalMonths(months)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      intervalMonths === months
                        ? 'bg-surface-raised text-accent-text'
                        : 'bg-canvas text-ink-muted hover:text-ink'
                    }`}
                  >
                    ทุก {months} เดือน
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reminder-cost"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    งบประเมินต่อครั้ง (บาท)
                  </label>
                  <input
                    id="reminder-cost"
                    type="number"
                    min={0}
                    step={50}
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(Number(e.target.value))}
                    className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-accent-text focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reminder-note"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    หมายเหตุ (ถ้ามี)
                  </label>
                  <input
                    id="reminder-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="เช่น เช็กไส้กรองด้วย"
                    className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-red-600 dark:text-[#f87171]">
                  {formError}
                </p>
              )}
              {feedback && (
                <p role="status" className="text-sm text-emerald-600 dark:text-[#34d399]">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] transition-colors hover:bg-[#b6e655] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                ตั้งรอบแจ้งเตือน
              </button>
            </div>
          </form>

          <div className="lg:col-span-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="tablist"
                aria-label="กรองสถานะการแจ้งเตือน"
                className="inline-flex flex-wrap gap-1 rounded-lg bg-surface p-1 border border-hairline"
              >
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === opt.id}
                    onClick={() => setFilter(opt.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      filter === opt.id
                        ? 'bg-surface-raised text-ink'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-ink-muted tabular-nums">
                แสดง {filteredList.length} จาก {computedList.length} รายการ
              </span>
            </div>

            {filteredList.length === 0 ? (
              <div className="mt-5 rounded-xl border border-hairline bg-surface px-6 py-12 text-center">
                <p className="text-base font-medium text-ink">
                  ไม่มีรายการแจ้งเตือนในหมวดนี้
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  เลือกตัวกรอง “ทั้งหมด” หรือเพิ่มรอบบำรุงรักษาใหม่จากแบบฟอร์มด้านซ้าย
                </p>
                {filter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="mt-4 rounded-lg border border-hairline px-4 py-2 text-sm text-ink hover:bg-surface-raised cursor-pointer"
                  >
                    แสดงทั้งหมด
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 divide-y divide-hairline rounded-xl border border-hairline bg-surface">
                {filteredList.map(({ reminder, nextDueDate, daysUntilDue, urgency, progressPercent }) => {
                  const style = URGENCY_STYLES[urgency];
                  return (
                    <article key={reminder.id} className="p-5 sm:p-6">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                            <span>{reminder.title}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-medium ${style.textClass}`}>
                              {style.label}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">ทุก {reminder.intervalMonths} เดือน</span>
                          </div>
                          <h3 className="mt-1 text-lg font-semibold text-ink">
                            {reminder.assetName}
                          </h3>
                          {reminder.note && (
                            <p className="mt-1 text-sm text-ink-muted">{reminder.note}</p>
                          )}
                        </div>

                        <div className="shrink-0 text-left sm:text-right">
                          <div className={`text-sm font-semibold tabular-nums ${style.textClass}`}>
                            {formatDueLabel(daysUntilDue)}
                          </div>
                          <div className="mt-0.5 text-xs text-ink-muted tabular-nums">
                            ครบกำหนด {formatThaiDate(nextDueDate)}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
                          <span>ครั้งล่าสุด {formatThaiDate(reminder.lastServiceDate)}</span>
                          <span>
                            ประเมิน {formatBaht(reminder.estimatedCost)} · ใช้เวลาไปแล้ว{' '}
                            {progressPercent}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                          <div
                            className={`h-full rounded-full transition-transform duration-300 origin-left ${style.barClass}`}
                            style={{ width: `${Math.max(4, progressPercent)}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onBookForReminder(reminder)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#c7f36b] px-3.5 py-2 text-xs font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-[#b6e655] cursor-pointer"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          เรียกช่างรายการนี้
                        </button>
                        <button
                          type="button"
                          onClick={() => onMarkDone(reminder.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3.5 py-2 text-xs font-medium text-ink whitespace-nowrap shrink-0 transition-colors hover:border-hairline hover:bg-surface-raised cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-[#34d399]" />
                          ทำเสร็จแล้ว (รีเซ็ตรอบ)
                        </button>
                        <button
                          type="button"
                          aria-label={`ลบ ${reminder.assetName}`}
                          onClick={() => onDeleteReminder(reminder.id)}
                          className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs text-ink-muted whitespace-nowrap shrink-0 transition-colors hover:bg-surface-raised hover:text-red-600 dark:text-[#f87171] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          ลบ
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              ข้อมูลบันทึกเฉพาะเบราว์เซอร์นี้ ไม่ส่ง SMS หรือแจ้งเตือนเมื่อปิดเว็บไซต์ และไม่เก็บเบอร์โทรศัพท์หรือข้อมูลส่วนตัวออกนอกอุปกรณ์ของคุณ
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
