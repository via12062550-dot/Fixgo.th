import { ROADMAP_PHASES } from '../data/fixgoData';
import type { UiLang } from '../types/fixgo';

interface RoadmapSectionProps {
  lang: UiLang;
  onLangChange: (lang: UiLang) => void;
}

const STATUS_META = {
  completed: {
    th: 'พร้อมใช้งานต้นแบบ',
    en: 'Prototype Ready',
    textClass: 'text-emerald-600 dark:text-[#34d399]',
    barClass: 'bg-[#34d399]',
  },
  in_progress: {
    th: 'กำลังพัฒนา',
    en: 'In Progress',
    textClass: 'text-accent-text',
    barClass: 'bg-[#c7f36b]',
  },
  planned: {
    th: 'แผนระยะถัดไป',
    en: 'Planned',
    textClass: 'text-ink-muted',
    barClass: 'bg-[#64748b]',
  },
} as const;

export default function RoadmapSection({ lang, onLangChange }: RoadmapSectionProps) {
  return (
    <section id="roadmap" className="border-t border-hairline/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent-text">
              {lang === 'th' ? 'แผนพัฒนาระบบ 7 ระยะ' : '7-Phase Platform Roadmap'}
            </p>
            <h2
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {lang === 'th'
                ? 'โครงสร้างจากต้นแบบสู่บริการระดับภูมิภาค'
                : 'From Core Prototype to Regional Launch'}
            </h2>
          </div>

          <div
            role="group"
            aria-label="เลือกภาษาแผนงาน"
            className="inline-flex rounded-lg border border-hairline bg-surface p-1 self-start md:self-auto"
          >
            <button
              type="button"
              onClick={() => onLangChange('th')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'th'
                  ? 'bg-[#c7f36b] text-[#10141c]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              ภาษาไทย
            </button>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#c7f36b] text-[#10141c]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="mt-8 divide-y divide-hairline rounded-xl border border-hairline bg-surface">
          {ROADMAP_PHASES.map((item) => {
            const meta = STATUS_META[item.status];
            return (
              <div
                key={item.phase}
                className="grid gap-3 p-5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-6"
              >
                <div className="sm:col-span-2">
                  <div className="font-mono text-xs font-medium text-accent-text tabular-nums">
                    {item.phase}
                  </div>
                  <div className={`mt-0.5 text-xs font-medium ${meta.textClass}`}>
                    {lang === 'th' ? meta.th : meta.en}
                  </div>
                </div>

                <div className="sm:col-span-7">
                  <h3 className="text-base font-semibold text-ink">
                    {lang === 'th' ? item.titleTh : item.titleEn}
                  </h3>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {lang === 'th' ? item.goalTh : item.goalEn}
                  </p>
                </div>

                <div className="sm:col-span-3">
                  <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
                    <span>{lang === 'th' ? 'ความคืบหน้า' : 'Progress'}</span>
                    <span className="text-ink">{item.progress}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className={`h-full rounded-full ${meta.barClass}`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
