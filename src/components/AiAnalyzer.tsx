import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calculator,
  CalendarPlus,
  Check,
  Loader2,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { BANGKOK_AREAS } from '../data/fixgoData';
import type {
  AiProblemAnalysis,
  AiReminderAnalysis,
  AiUrgencyLevel,
  MaintenanceReminder,
  ReminderCategory,
} from '../types/fixgo';
import { computeReminder, formatBaht, getTodayIso } from '../utils/storage';

export type AiAnalyzerTab = 'problem' | 'reminders';

interface AiAnalyzerProps {
  activeTab: AiAnalyzerTab;
  onTabChange: (tab: AiAnalyzerTab) => void;
  reminders: MaintenanceReminder[];
  monthlyBudget: number;
  onBookFromAnalysis: (result: AiProblemAnalysis, problemText: string) => void;
  onAddReminderFromAnalysis: (reminder: MaintenanceReminder) => void;
}

const EXAMPLE_PROBLEMS = [
  {
    label: 'แอร์ไม่เย็น มีน้ำหยด',
    description: 'แอร์ติดผนัง 12,000 BTU เปิดแล้วลมไม่ค่อยเย็น มีน้ำหยดลงมาจากด้านหน้าเครื่อง',
    assetName: 'แอร์ห้องนอนใหญ่',
  },
  {
    label: 'รถสตาร์ตไม่ติด',
    description: 'รถยนต์บิดกุญแจแล้วมีเสียงแช็ก ๆ ไฟหน้าปัดกระพริบ จอดอยู่ลานจอดคอนโด',
    assetName: 'Toyota Yaris Ativ',
  },
  {
    label: 'เบรกเกอร์ตัดบ่อย',
    description: 'เวลาเปิดเครื่องทำน้ำอุ่นพร้อมแอร์ เบรกเกอร์ลูกย่อยตัดทันที มีกลิ่นอุ่นที่ตู้ไฟ',
    assetName: 'ระบบไฟคอนโดชั้น 14',
  },
];

const URGENCY_META: Record<AiUrgencyLevel, { textClass: string; label: string }> = {
  urgent: { textClass: 'text-red-600 dark:text-[#f87171]', label: 'เร่งด่วน' },
  soon: { textClass: 'text-amber-600 dark:text-[#fbbf24]', label: 'ควรนัดตรวจเร็ว ๆ นี้' },
  normal: { textClass: 'text-emerald-600 dark:text-[#34d399]', label: 'ปกติ / วางแผนได้' },
};

const RISK_META: Record<'high' | 'medium' | 'low', { textClass: string; label: string }> = {
  high: { textClass: 'text-red-600 dark:text-[#f87171]', label: 'ความเสี่ยงสูง' },
  medium: { textClass: 'text-amber-600 dark:text-[#fbbf24]', label: 'ความเสี่ยงปานกลาง' },
  low: { textClass: 'text-emerald-600 dark:text-[#34d399]', label: 'ความเสี่ยงต่ำ' },
};

function mapServiceIdToReminderCategory(serviceId: string): ReminderCategory {
  if (serviceId === 'svc-aircon') return 'aircon';
  if (serviceId === 'svc-car-engine' || serviceId === 'svc-car-roadside') return 'car_oil';
  if (serviceId === 'svc-moto-engine' || serviceId === 'svc-moto-roadside') return 'moto_oil';
  if (serviceId === 'svc-car-battery' || serviceId === 'svc-moto-battery') return 'battery';
  if (serviceId === 'svc-car-tire' || serviceId === 'svc-moto-tire') return 'tire';
  if (serviceId === 'svc-appliance') return 'appliance';
  return 'custom';
}

export default function AiAnalyzer({
  activeTab,
  onTabChange,
  reminders,
  monthlyBudget,
  onBookFromAnalysis,
  onAddReminderFromAnalysis,
}: AiAnalyzerProps) {
  const [description, setDescription] = useState('');
  const [assetName, setAssetName] = useState('');
  const [area, setArea] = useState(BANGKOK_AREAS[0]);

  const [problemLoading, setProblemLoading] = useState(false);
  const [problemError, setProblemError] = useState<string | null>(null);
  const [problemResult, setProblemResult] = useState<AiProblemAnalysis | null>(null);
  const [reminderAddedToast, setReminderAddedToast] = useState(false);

  const [reminderLoading, setReminderLoading] = useState(false);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [reminderResult, setReminderResult] = useState<AiReminderAnalysis | null>(null);

  useEffect(() => {
    setReminderAddedToast(false);
  }, [problemResult]);

  const handleAnalyzeProblem = async (event: FormEvent) => {
    event.preventDefault();
    setProblemError(null);
    setReminderAddedToast(false);

    if (description.trim().length < 5) {
      setProblemError('กรุณาอธิบายอาการหรือปัญหาอย่างน้อย 5 ตัวอักษร');
      return;
    }

    setProblemLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-problem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: description.trim(),
          assetName: assetName.trim(),
          area,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'ไม่สามารถวิเคราะห์อาการได้ในขณะนี้');
      }
      setProblemResult(data as AiProblemAnalysis);
    } catch (err) {
      setProblemError(
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบวิเคราะห์'
      );
    } finally {
      setProblemLoading(false);
    }
  };

  const handleAnalyzeReminders = async () => {
    setReminderError(null);
    if (reminders.length === 0) {
      setReminderError('ยังไม่มีรายการแจ้งเตือน กรุณาเพิ่มอย่างน้อย 1 รายการก่อนวิเคราะห์');
      return;
    }

    setReminderLoading(true);
    try {
      const computedPayload = reminders.map((r) => {
        const c = computeReminder(r);
        return {
          title: r.title,
          assetName: r.assetName,
          nextDueDate: c.nextDueDate,
          daysUntilDue: c.daysUntilDue,
          intervalMonths: r.intervalMonths,
          estimatedCost: r.estimatedCost,
        };
      });

      const response = await fetch('/api/ai/analyze-reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reminders: computedPayload,
          monthlyBudget,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'ไม่สามารถวิเคราะห์รอบซ่อมได้ในขณะนี้');
      }
      setReminderResult(data as AiReminderAnalysis);
    } catch (err) {
      setReminderError(
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบวิเคราะห์'
      );
    } finally {
      setReminderLoading(false);
    }
  };

  const handleSaveToReminders = () => {
    if (!problemResult) return;
    const avgCost = Math.round((problemResult.totalMin + problemResult.totalMax) / 2);
    const nextReminder: MaintenanceReminder = {
      id: `rem-ai-${Date.now()}`,
      category: mapServiceIdToReminderCategory(problemResult.recommendedServiceId),
      title: problemResult.recommendedServiceName,
      assetName: assetName.trim() || problemResult.recommendedServiceName,
      lastServiceDate: getTodayIso(),
      intervalMonths: Math.max(1, problemResult.recommendedIntervalMonths),
      estimatedCost: avgCost,
      linkedServiceId: problemResult.recommendedServiceId,
      note: problemResult.summary.slice(0, 120),
    };
    onAddReminderFromAnalysis(nextReminder);
    setReminderAddedToast(true);
  };

  return (
    <section id="ai-analyzer" className="border-t border-hairline/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent-text">AI Analysis &amp; Estimator</p>
            <h2
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              วิเคราะห์อาการและคำนวณค่าใช้จ่ายด้วย AI
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              พิมพ์อาการเสียหรือให้ระบบคำนวณแผนงบประมาณจากรอบซ่อมทั้งหมดของคุณ ช่วยประเมินก่อนตัดสินใจเรียกช่าง
            </p>
          </div>

          <div
            role="tablist"
            aria-label="เลือกโหมดวิเคราะห์ AI"
            className="inline-flex flex-wrap gap-1 self-start rounded-lg border border-hairline bg-surface p-1 md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'problem'}
              onClick={() => onTabChange('problem')}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'problem'
                  ? 'bg-[#c7f36b] text-[#10141c]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              วิเคราะห์อาการ &amp; ราคา
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reminders'}
              onClick={() => onTabChange('reminders')}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'reminders'
                  ? 'bg-[#c7f36b] text-[#10141c]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              วิเคราะห์รอบซ่อม &amp; งบ
            </button>
          </div>
        </div>

        {activeTab === 'problem' ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
            <form
              onSubmit={handleAnalyzeProblem}
              className="rounded-xl border border-hairline bg-surface p-6 lg:col-span-5"
            >
              <div className="flex items-center gap-2 text-base font-semibold text-ink">
                <Calculator className="h-5 w-5 text-accent-text" />
                <span>กรอกอาการเพื่อให้ AI ประเมิน</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {EXAMPLE_PROBLEMS.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setDescription(ex.description);
                      setAssetName(ex.assetName);
                      setProblemError(null);
                    }}
                    className="rounded-md border border-hairline bg-canvas px-2.5 py-1.5 text-xs text-ink-muted whitespace-nowrap shrink-0 transition-colors hover:border-hairline hover:text-ink cursor-pointer"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="ai-problem-desc"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    อาการหรือปัญหาที่พบ *
                  </label>
                  <textarea
                    id="ai-problem-desc"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="เช่น แอร์เปิดแล้วมีลมร้อน มีน้ำหยด หรือรถสตาร์ตไม่ติดเวลาเช้า..."
                    className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="ai-asset-name"
                      className="mb-1.5 block text-sm font-medium text-ink"
                    >
                      อุปกรณ์ / รุ่นรถ
                    </label>
                    <input
                      id="ai-asset-name"
                      type="text"
                      value={assetName}
                      onChange={(e) => setAssetName(e.target.value)}
                      placeholder="เช่น Daikin Inverter / Click 160"
                      className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ai-area"
                      className="mb-1.5 block text-sm font-medium text-ink"
                    >
                      พื้นที่หน้างาน
                    </label>
                    <select
                      id="ai-area"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                    >
                      {BANGKOK_AREAS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {problemError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#f87171]/40 bg-[#f87171]/10 px-3.5 py-2.5 text-sm text-red-600 dark:text-[#fca5a5]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{problemError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={problemLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] transition-colors hover:bg-[#b6e655] disabled:opacity-60 cursor-pointer"
                >
                  {problemLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      กำลังวิเคราะห์และคำนวณ...
                    </>
                  ) : (
                    'วิเคราะห์อาการและคำนวณราคา'
                  )}
                </button>
              </div>
            </form>

            <div className="lg:col-span-7">
              {problemLoading ? (
                <div className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
                  <div className="h-5 w-44 rounded bg-surface-raised" />
                  <div className="h-8 w-3/4 rounded bg-surface-raised" />
                  <div className="grid grid-cols-3 gap-4 border-y border-hairline py-5">
                    <div className="h-12 rounded bg-surface-raised" />
                    <div className="h-12 rounded bg-surface-raised" />
                    <div className="h-12 rounded bg-surface-raised" />
                  </div>
                  <div className="h-20 rounded bg-surface-raised" />
                </div>
              ) : !problemResult ? (
                <div className="rounded-xl border border-hairline bg-surface px-6 py-14 text-center">
                  <Calculator className="mx-auto h-8 w-8 text-accent-text/80" />
                  <h3 className="mt-4 text-lg font-semibold text-ink">
                    พร้อมช่วยประเมินงานซ่อมของคุณ
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                    เลือกรายการตัวอย่างด้านซ้ายหรือพิมพ์อาการจริงเพื่อให้ AI แนะนำประเภทช่าง คำนวณช่วงราคาค่าแรง–อะไหล่–ค่าเดินทาง และสรุปข้อควรระวังก่อนช่างถึงหน้างาน
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-hairline bg-surface p-6">
                  <div className="flex flex-col gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                        <span>แนะนำบริการ: {problemResult.recommendedCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-medium ${URGENCY_META[problemResult.urgencyLevel].textClass}`}
                        >
                          {problemResult.urgencyLabel || URGENCY_META[problemResult.urgencyLevel].label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          ~{problemResult.estimatedDurationMinutes} นาที
                        </span>
                      </div>
                      <h3 className="font-display mt-1 text-2xl font-semibold text-ink">
                        {problemResult.recommendedServiceName}
                      </h3>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-xs text-ink-muted">ยอดรวมประเมิน</div>
                      <div className="font-display text-2xl font-semibold text-accent-text tabular-nums">
                        {formatBaht(problemResult.totalMin)}–{formatBaht(problemResult.totalMax)}
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-ink">
                    {problemResult.summary}
                  </p>

                  {/* Itemized cost calculation table */}
                  <div className="mt-5 divide-y divide-hairline border-y border-hairline text-sm">
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-ink-muted">ค่าแรงประเมิน</span>
                      <span className="font-medium text-ink tabular-nums">
                        {formatBaht(problemResult.laborMin)}–{formatBaht(problemResult.laborMax)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-ink-muted">ค่าอะไหล่ (ถ้าต้องเปลี่ยน)</span>
                      <span className="font-medium text-ink tabular-nums">
                        {problemResult.partsMin === 0 && problemResult.partsMax === 0
                          ? '฿0 (ประเมินหน้างาน)'
                          : `${formatBaht(problemResult.partsMin)}–${formatBaht(problemResult.partsMax)}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span className="text-ink-muted">ค่าเดินทางโดยประมาณ</span>
                      <span className="font-medium text-ink tabular-nums">
                        {formatBaht(problemResult.travelEstimate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="font-medium text-ink">รวมประเมินทั้งหมด</span>
                      <span className="font-display text-lg font-semibold text-accent-text tabular-nums">
                        {formatBaht(problemResult.totalMin)}–{formatBaht(problemResult.totalMax)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-ink-muted">{problemResult.costExplanation}</p>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <h4 className="text-sm font-semibold text-ink">สาเหตุที่เป็นไปได้</h4>
                      <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                        {problemResult.possibleCauses.map((cause) => (
                          <li key={cause} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c7f36b]" />
                            <span>{cause}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-[#fbbf24]" />
                        ข้อควรระวังก่อนช่างมาถึง
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                        {problemResult.diySafetyTips.map((tip) => (
                          <li key={tip} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-[#34d399]" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
                    <button
                      type="button"
                      onClick={() => onBookFromAnalysis(problemResult, description.trim())}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#c7f36b] px-4 py-2.5 text-sm font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-[#b6e655] cursor-pointer"
                    >
                      <Wrench className="h-4 w-4" />
                      เรียกช่างตามผลวิเคราะห์
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveToReminders}
                      disabled={reminderAddedToast}
                      className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-canvas px-4 py-2.5 text-sm font-medium text-ink whitespace-nowrap shrink-0 transition-colors hover:border-hairline hover:bg-surface-raised disabled:text-emerald-600 dark:text-[#34d399] cursor-pointer"
                    >
                      {reminderAddedToast ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600 dark:text-[#34d399]" />
                          เพิ่มเข้ารอบแจ้งเตือนแล้ว
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="h-4 w-4 text-accent-text" />
                          ตั้งเตือนซ้ำทุก {problemResult.recommendedIntervalMonths} เดือน
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-hairline bg-surface p-6 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-ink">
                  วิเคราะห์รอบซ่อมและคำนวณงบทั้งปีจากข้อมูลจริงของคุณ
                </h3>
                <p className="mt-1 text-sm text-ink-muted tabular-nums">
                  ข้อมูลปัจจุบัน: {reminders.length} รายการแจ้งเตือน · งบรายเดือนที่ตั้งไว้{' '}
                  {formatBaht(monthlyBudget)}
                </p>
              </div>
              <button
                type="button"
                disabled={reminderLoading}
                onClick={handleAnalyzeReminders}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#c7f36b] px-5 py-2.5 text-sm font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-[#b6e655] disabled:opacity-60 cursor-pointer"
              >
                {reminderLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    กำลังคำนวณ...
                  </>
                ) : (
                  'ให้ AI วิเคราะห์รอบซ่อมและงบ'
                )}
              </button>
            </div>

            {reminderError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-lg border border-[#f87171]/40 bg-[#f87171]/10 px-4 py-3 text-sm text-red-600 dark:text-[#fca5a5]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{reminderError}</span>
              </div>
            )}

            {reminderLoading ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-4">
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} className="h-20 rounded-lg bg-surface-raised" />
                ))}
              </div>
            ) : !reminderResult ? (
              <p className="mt-6 text-sm text-ink-muted">
                กดปุ่ม “ให้ AI วิเคราะห์รอบซ่อมและงบ” ด้านบน เพื่อให้ระบบคำนวณยอดกันสำรองต่อเดือน จัดลำดับความเร่งด่วน และแนะนำวิธีรวมรอบบริการเพื่อลดค่าเดินทางซ้ำซ้อน
              </p>
            ) : (
              <div className="mt-6 space-y-6">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                    <span className={`font-medium ${RISK_META[reminderResult.riskLevel].textClass}`}>
                      {RISK_META[reminderResult.riskLevel].label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>สรุปแผนบำรุงรักษา</span>
                  </div>
                  <h4 className="font-display mt-1 text-2xl font-semibold text-ink">
                    {reminderResult.headline}
                  </h4>
                  <p className="mt-2 text-sm text-ink-muted">{reminderResult.budgetAssessment}</p>
                </div>

                <div className="grid grid-cols-2 divide-y divide-hairline border-y border-hairline sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
                  <div className="py-4 pr-4 sm:px-5 sm:pl-0">
                    <div className="text-xs text-ink-muted">ประเมินทั้งปี</div>
                    <div className="font-display mt-1 text-2xl font-semibold text-ink tabular-nums">
                      {formatBaht(reminderResult.totalProjectedAnnualCost)}
                    </div>
                  </div>
                  <div className="py-4 pl-4 sm:px-5">
                    <div className="text-xs text-ink-muted">ควรกันสำรองต่อเดือน</div>
                    <div className="font-display mt-1 text-2xl font-semibold text-accent-text tabular-nums">
                      {formatBaht(reminderResult.recommendedMonthlyReserve)}
                    </div>
                  </div>
                  <div className="py-4 pr-4 sm:px-5">
                    <div className="text-xs text-ink-muted">ต้องจ่ายใน 30 วัน</div>
                    <div className="font-display mt-1 text-2xl font-semibold text-amber-600 dark:text-[#fbbf24] tabular-nums">
                      {formatBaht(reminderResult.next30DaysCost)}
                    </div>
                  </div>
                  <div className="py-4 pl-4 sm:px-5 sm:pr-0">
                    <div className="text-xs text-ink-muted">
                      {reminderResult.budgetGap >= 0 ? 'งบเหลือสำรอง/เดือน' : 'งบขาด/เดือน'}
                    </div>
                    <div
                      className={`font-display mt-1 text-2xl font-semibold tabular-nums ${
                        reminderResult.budgetGap >= 0 ? 'text-emerald-600 dark:text-[#34d399]' : 'text-red-600 dark:text-[#f87171]'
                      }`}
                    >
                      {formatBaht(Math.abs(reminderResult.budgetGap))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <h5 className="text-sm font-semibold text-ink">ลำดับความสำคัญที่แนะนำ</h5>
                    <div className="mt-3 divide-y divide-hairline border-y border-hairline">
                      {reminderResult.priorityItems.map((item, idx) => (
                        <div key={`${item.assetName}-${idx}`} className="py-3 text-sm">
                          <div className="font-medium text-ink">
                            {idx + 1}. {item.assetName} —{' '}
                            <span className="text-accent-text">{item.action}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-muted">{item.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5 lg:col-span-6">
                    <div>
                      <h5 className="text-sm font-semibold text-ink">
                        คำแนะนำรวมรอบงานเพื่อประหยัดค่าเดินทาง
                      </h5>
                      <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                        {reminderResult.bundleSuggestions.map((tip) => (
                          <li key={tip} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h5 className="text-sm font-semibold text-ink">
                        วิธีลดค่าใช้จ่ายระยะยาว
                      </h5>
                      <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                        {reminderResult.savingTips.map((tip) => (
                          <li key={tip} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-[#34d399]" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
