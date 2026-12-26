import { useState, type FormEvent } from 'react';
import { ShieldCheck, Star } from 'lucide-react';
import { FIXGO_SERVICES, FIXGO_TECHNICIANS, INITIAL_REVIEWS } from '../data/fixgoData';
import type { CustomerReview, WarrantyClaim } from '../types/fixgo';
import { getTodayIso } from '../utils/storage';

const REVIEWS_KEY = 'fixgo_reviews_v1';
const CLAIMS_KEY = 'fixgo_warranty_claims_v1';

function loadReviews(): CustomerReview[] {
  try {
    const raw = window.localStorage.getItem(REVIEWS_KEY);
    return raw ? JSON.parse(raw) : INITIAL_REVIEWS;
  } catch {
    return INITIAL_REVIEWS;
  }
}

function loadClaims(): WarrantyClaim[] {
  try {
    const raw = window.localStorage.getItem(CLAIMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function TrustSafetySection() {
  const [reviews, setReviews] = useState<CustomerReview[]>(() => loadReviews());
  const [claims, setClaims] = useState<WarrantyClaim[]>(() => loadClaims());

  const [revJobId, setRevJobId] = useState('');
  const [revService, setRevService] = useState(FIXGO_SERVICES[0].nameTh);
  const [revTech, setRevTech] = useState(FIXGO_TECHNICIANS[0].displayName);
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revMessage, setRevMessage] = useState<string | null>(null);

  const [claimJobId, setClaimJobId] = useState('');
  const [claimIssue, setClaimIssue] = useState('');
  const [claimMessage, setClaimMessage] = useState<string | null>(null);

  const handleAddReview = (e: FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    const next: CustomerReview = {
      id: `rev-${Date.now()}`,
      jobId: revJobId.trim() || 'FG-2612-NEW',
      serviceName: revService,
      technicianName: revTech,
      rating: revRating,
      comment: revComment.trim(),
      createdAt: getTodayIso(),
    };
    const updated = [next, ...reviews];
    setReviews(updated);
    window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(updated));
    setRevJobId('');
    setRevComment('');
    setRevMessage('บันทึกรีวิวเรียบร้อยแล้ว');
    window.setTimeout(() => setRevMessage(null), 3000);
  };

  const handleAddClaim = (e: FormEvent) => {
    e.preventDefault();
    if (!claimJobId.trim() || !claimIssue.trim()) return;
    const next: WarrantyClaim = {
      id: `CLM-${Math.floor(100 + Math.random() * 900)}`,
      jobId: claimJobId.trim().toUpperCase(),
      issue: claimIssue.trim(),
      status: 'pending_review',
      createdAt: getTodayIso(),
    };
    const updated = [next, ...claims];
    setClaims(updated);
    window.localStorage.setItem(CLAIMS_KEY, JSON.stringify(updated));
    setClaimJobId('');
    setClaimIssue('');
    setClaimMessage(`บันทึกคำขอรับประกันเลขที่ ${next.id} แล้ว`);
    window.setTimeout(() => setClaimMessage(null), 4000);
  };

  return (
    <section id="trust" className="border-t border-hairline/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent-text">
            Phase 5 · Reviews, Warranty &amp; Safety
          </p>
          <h2
            className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            รีวิว การรับประกัน 30 วัน และความปลอดภัย
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            บันทึกความพึงพอใจหลังส่งมอบงาน และแจ้งเคลมการรับประกันงานซ่อมได้ทันทีหากพบปัญหาเดิมซ้ำภายใน 30 วัน
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Reviews list & form */}
          <div className="space-y-6 lg:col-span-7">
            <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">
              {reviews.slice(0, 4).map((rev) => (
                <article key={rev.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      {rev.serviceName} · {rev.technicianName} ·{' '}
                      <span className="font-mono tabular-nums">{rev.jobId}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-ink tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-[#c7f36b] text-accent-text" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink">{rev.comment}</p>
                </article>
              ))}
            </div>

            <form
              onSubmit={handleAddReview}
              className="rounded-xl border border-hairline bg-surface p-5 space-y-4"
            >
              <div className="text-sm font-semibold text-ink">เขียนรีวิวหลังรับบริการ</div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={revJobId}
                  onChange={(e) => setRevJobId(e.target.value)}
                  placeholder="เลขที่งาน (ถ้ามี)"
                  className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                />
                <select
                  value={revService}
                  onChange={(e) => setRevService(e.target.value)}
                  className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-accent-text focus:outline-none"
                >
                  {FIXGO_SERVICES.map((s) => (
                    <option key={s.id} value={s.nameTh}>
                      {s.nameTh}
                    </option>
                  ))}
                </select>
                <select
                  value={revTech}
                  onChange={(e) => setRevTech(e.target.value)}
                  className="rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-accent-text focus:outline-none"
                >
                  {FIXGO_TECHNICIANS.map((t) => (
                    <option key={t.id} value={t.displayName}>
                      {t.displayName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-ink-muted">คะแนน:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} ดาว`}
                    onClick={() => setRevRating(star)}
                    className="cursor-pointer p-1"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= revRating
                          ? 'fill-[#c7f36b] text-accent-text'
                          : 'text-[#475569]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="เล่าประสบการณ์คุณภาพงานและความตรงต่อเวลา..."
                className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
              />
              {revMessage && <p className="text-xs text-emerald-600 dark:text-[#34d399]">{revMessage}</p>}
              <button
                type="submit"
                className="rounded-lg bg-[#c7f36b] px-4 py-2 text-sm font-semibold text-[#10141c] hover:bg-[#b6e655] cursor-pointer"
              >
                ส่งรีวิว
              </button>
            </form>
          </div>

          {/* 30-day Warranty claim form */}
          <div className="rounded-xl border border-hairline bg-surface p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-base font-semibold text-ink">
              <ShieldCheck className="h-5 w-5 text-accent-text" />
              <span>แจ้งเคลมการรับประกันงานซ่อม (30 วัน)</span>
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              หากพบปัญหาอาการเดิมหลังส่งมอบงาน สามารถเปิดเรื่องเพื่อให้ทีมงานพักยอดหรือประสานช่างเข้าตรวจซ้ำได้
            </p>

            <form onSubmit={handleAddClaim} className="mt-5 space-y-3">
              <input
                type="text"
                value={claimJobId}
                onChange={(e) => setClaimJobId(e.target.value)}
                placeholder="เลขที่งาน เช่น FG-2612-004 *"
                className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm font-mono text-ink placeholder:font-sans placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
              />
              <textarea
                rows={3}
                value={claimIssue}
                onChange={(e) => setClaimIssue(e.target.value)}
                placeholder="อธิบายอาการที่กลับมาพบซ้ำ *"
                className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
              />
              {claimMessage && <p className="text-xs text-emerald-600 dark:text-[#34d399]">{claimMessage}</p>}
              <button
                type="submit"
                className="w-full rounded-lg border border-accent-text bg-canvas px-4 py-2.5 text-sm font-semibold text-accent-text hover:bg-surface-raised cursor-pointer"
              >
                ส่งคำขอรับประกัน
              </button>
            </form>

            {claims.length > 0 && (
              <div className="mt-5 divide-y divide-hairline border-t border-hairline pt-3">
                {claims.slice(0, 3).map((c) => (
                  <div key={c.id} className="py-2.5 text-xs">
                    <div className="flex justify-between text-ink">
                      <span className="font-mono tabular-nums">
                        {c.id} · {c.jobId}
                      </span>
                      <span className="text-amber-600 dark:text-[#fbbf24]">รอตรวจสอบ</span>
                    </div>
                    <p className="mt-0.5 text-ink-muted">{c.issue}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Transparent Risk & Criticism Safeguards */}
        <div className="mt-10 grid gap-5 border-t border-hairline pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-sm font-semibold text-ink">ป้องกันบวกเพิ่มไม่แจ้งก่อน</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              ค่าแรงและอะไหล่เพิ่มเติมต้องได้รับการกดอนุมัติในแอปก่อนทำทุกครั้ง หากไม่ตรงใบเสนอราคาสามารถเปิดข้อพิพาทพักยอดจ่ายได้ทันที
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">การจ่ายนอกระบบเสียสิทธิ์คุ้มครอง</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              ธุรกรรมที่โอนตรงให้ช่างโดยไม่ผ่านระบบ FIXGO จะไม่ได้รับการคุ้มครองการรับประกันงานซ่อม 30 วันและขั้นตอนพักเงิน
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">ลดการโกงเวลาด้วยเวลาเซิร์ฟเวอร์</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              รูปภาพ Timestamp ซิงก์เวลากับเซิร์ฟเวอร์ `/api/time` ก่อนประทับลายน้ำ หากออฟไลน์ระบบจะติดป้ายชัดเจนว่าใช้เวลาอุปกรณ์
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">ความเป็นส่วนตัว (PDPA)</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              ปิดบังเบอร์โทรเมื่อแสดงผล บังคับตรวจเบอร์คู่กับเลขงานสุ่ม และให้ผู้ใช้กดส่งออกหรือลบข้อมูลทั้งหมดออกจากเบราว์เซอร์ได้เอง
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
