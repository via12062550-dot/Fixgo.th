import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Check, ShieldCheck, Upload, X } from 'lucide-react';
import type { BookingRecord, BookingStatus, JobPhotoProof } from '../types/fixgo';
import {
  fetchAuthoritativeTime,
  formatThaiTimestamp,
  generateVerificationCode,
  stampImageWithTimestamp,
} from '../utils/photoStamp';

interface PhotoProofModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onSaveProof: (bookingId: string, proof: JobPhotoProof, advanceStatus: boolean) => void;
}

const STAGE_OPTIONS: { status: BookingStatus; label: string }[] = [
  { status: 'matched', label: 'ก่อนเริ่มงาน (ถึงหน้างาน)' },
  { status: 'in_progress', label: 'กำลังดำเนินการ' },
  { status: 'completed', label: 'หลังซ่อมเสร็จ (ส่งมอบงาน)' },
];

export default function PhotoProofModal({
  booking,
  onClose,
  onSaveProof,
}: PhotoProofModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [stage, setStage] = useState<BookingStatus>('in_progress');
  const [note, setNote] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [capturedDate, setCapturedDate] = useState<Date | null>(null);
  const [timeSource, setTimeSource] = useState<'server' | 'device'>('device');
  const [verificationCode, setVerificationCode] = useState('');
  const [advanceStatus, setAdvanceStatus] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!booking) return;
    const defaultStage: BookingStatus =
      booking.status === 'requested' || booking.status === 'matched'
        ? 'in_progress'
        : 'completed';
    setStage(defaultStage);
    setNote('');
    setConsentAccepted(false);
    setPreviewDataUrl(null);
    setCapturedDate(null);
    setVerificationCode('');
    setAdvanceStatus(!booking.isSample);
    setError(null);
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [booking, onClose]);

  if (!booking) return null;

  const selectedStageObj =
    STAGE_OPTIONS.find((s) => s.status === stage) || STAGE_OPTIONS[1];

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setProcessing(true);
    try {
      const { date: authTime, source } = await fetchAuthoritativeTime();
      const code = generateVerificationCode(booking.id, authTime);
      const stampedUrl = await stampImageWithTimestamp(file, {
        jobId: booking.id,
        statusLabel: selectedStageObj.label,
        area: booking.area,
        timestamp: authTime,
        timeSource: source,
        verificationCode: code,
      });
      setPreviewDataUrl(stampedUrl);
      setCapturedDate(authTime);
      setTimeSource(source);
      setVerificationCode(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถประมวลผลรูปภาพได้');
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!previewDataUrl || !capturedDate) {
      setError('กรุณาเลือกรูปภาพหรือถ่ายภาพหน้างานก่อนบันทึก');
      return;
    }
    if (!consentAccepted) {
      setError('กรุณายืนยันความยินยอมในการถ่ายและส่งภาพหลักฐานก่อนดำเนินการ');
      return;
    }

    const proof: JobPhotoProof = {
      id: `prf-${Date.now()}`,
      jobId: booking.id,
      status: stage,
      statusLabel: selectedStageObj.label,
      imageDataUrl: previewDataUrl,
      capturedAtIso: capturedDate.toISOString(),
      capturedAtText: formatThaiTimestamp(capturedDate),
      timeSource,
      area: booking.area,
      note: note.trim() || undefined,
      verificationCode,
      consentAccepted: true,
    };

    onSaveProof(booking.id, proof, advanceStatus && !booking.isSample);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b10]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-hairline bg-surface p-6">
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2
              id="proof-modal-title"
              className="font-display text-xl font-semibold text-ink"
            >
              ยืนยันสถานะงานด้วยรูปภาพ Timestamp
            </h2>
            <p className="mt-1 text-xs text-ink-muted tabular-nums">
              {booking.id} · {booking.serviceName} · {booking.area}
            </p>
          </div>
          <button
            type="button"
            aria-label="ปิดหน้าต่าง"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="proof-stage"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              ขั้นตอนที่ต้องการยืนยัน
            </label>
            <select
              id="proof-stage"
              value={stage}
              onChange={(e) => {
                setStage(e.target.value as BookingStatus);
                setPreviewDataUrl(null);
              }}
              className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
            >
              {STAGE_OPTIONS.map((opt) => (
                <option key={opt.status} value={opt.status}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            {previewDataUrl ? (
              <div className="space-y-2">
                <div className="overflow-hidden rounded-xl border border-hairline bg-canvas">
                  <img
                    src={previewDataUrl}
                    alt="ตัวอย่างภาพหลักฐานพร้อม Timestamp"
                    className="w-full object-contain max-h-72"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="font-mono text-accent-text tabular-nums">
                    {verificationCode} ·{' '}
                    <span className={timeSource === 'server' ? 'text-emerald-600 dark:text-[#34d399]' : 'text-amber-600 dark:text-[#fbbf24]'}>
                      {timeSource === 'server' ? 'ซิงก์เวลาเซิร์ฟเวอร์' : 'เวลาอุปกรณ์ (ออฟไลน์)'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-ink underline-offset-4 hover:underline cursor-pointer"
                  >
                    เปลี่ยนรูปภาพ
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={processing}
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-hairline bg-canvas px-4 py-10 text-center transition-colors hover:border-accent-text cursor-pointer"
              >
                {processing ? (
                  <span className="text-sm text-ink-muted">กำลังประทับเวลา Timestamp ลงบนภาพ...</span>
                ) : (
                  <>
                    <div className="flex items-center gap-3 text-accent-text">
                      <Camera className="h-6 w-6" />
                      <Upload className="h-5 w-5" />
                    </div>
                    <span className="mt-3 text-sm font-medium text-ink">
                      ถ่ายภาพหรืออัปโหลดรูปหน้างาน
                    </span>
                    <span className="mt-1 text-xs text-ink-muted">
                      ระบบจะประทับเลขงาน ขั้นตอน วันเวลา และรหัสอ้างอิงลงบนภาพอัตโนมัติ
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="proof-note"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              หมายเหตุเพิ่มเติม (ถ้ามี)
            </label>
            <input
              id="proof-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น ตรวจวัดกระแสไฟและล้างคอยล์เย็นเสร็จเรียบร้อย"
              className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
            />
          </div>

          {!booking.isSample && (
            <label className="flex items-start gap-2.5 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={advanceStatus}
                onChange={(e) => setAdvanceStatus(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#c7f36b]"
              />
              <span>อัปเดตสถานะงานเป็น “{selectedStageObj.label}” พร้อมกันทันที</span>
            </label>
          )}

          <label className="flex items-start gap-2.5 rounded-lg border border-hairline bg-canvas p-3 text-xs leading-relaxed text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#c7f36b]"
            />
            <span className="flex items-start gap-1.5">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-[#34d399]" />
              <span>
                ยืนยันว่าได้รับความยินยอมจากลูกค้า/ผู้เกี่ยวข้องก่อนถ่ายและส่งภาพหลักฐานหน้างาน (บันทึกเฉพาะในเบราว์เซอร์นี้)
              </span>
            </span>
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-[#f87171]">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              disabled={processing}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] hover:bg-[#b6e655] disabled:opacity-60 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              บันทึกหลักฐาน Timestamp
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-hairline px-4 py-3 text-sm text-ink-muted hover:text-ink cursor-pointer"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PhotoLightboxProps {
  proof: JobPhotoProof | null;
  onClose: () => void;
}

export function PhotoLightbox({ proof, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    if (!proof) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [proof, onClose]);

  if (!proof) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b10]/90 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="ภาพหลักฐานการยืนยันสถานะงาน"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-xl border border-hairline bg-surface">
        <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3.5">
          <div className="text-xs text-ink-muted">
            <span className="font-mono text-accent-text tabular-nums">{proof.jobId}</span> ·{' '}
            <span className="text-ink font-medium">{proof.statusLabel}</span> ·{' '}
            <span className="tabular-nums">{proof.capturedAtText}</span>
          </div>
          <button
            type="button"
            aria-label="ปิดรูปภาพ"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="bg-canvas p-3">
          <img
            src={proof.imageDataUrl}
            alt={`หลักฐาน ${proof.statusLabel} เวลา ${proof.capturedAtText}`}
            className="mx-auto max-h-[70vh] w-auto rounded-lg object-contain"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs text-ink-muted">
          <span>{proof.note || proof.area}</span>
          <span className="font-mono text-accent-text">{proof.verificationCode}</span>
        </div>
      </div>
    </div>
  );
}
