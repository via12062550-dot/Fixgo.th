import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Camera, Check, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { SAMPLE_BOOKING } from '../data/fixgoData';
import type { BookingRecord, BookingStatus, JobPhotoProof } from '../types/fixgo';
import { formatBaht, formatThaiDate, maskPhoneNumber } from '../utils/storage';

interface OrderTrackingProps {
  bookings: BookingRecord[];
  sampleProofs: JobPhotoProof[];
  trackedJobId: string;
  onTrackedJobIdChange: (id: string) => void;
  onOpenPhotoProof: (booking: BookingRecord) => void;
  onViewProof: (proof: JobPhotoProof) => void;
  onDeleteProof: (bookingId: string, proofId: string) => void;
  onApproveQuote: (bookingId: string) => void;
  onCancelBooking: (bookingId: string, reason: string) => void;
  onOpenDispute: (bookingId: string, reason: string) => void;
}

const STATUS_SEQUENCE: { key: BookingStatus; label: string }[] = [
  { key: 'requested', label: 'ส่งคำขอ' },
  { key: 'matched', label: 'จับคู่ช่าง' },
  { key: 'quoted', label: 'รอคุณอนุมัติราคา' },
  { key: 'in_progress', label: 'กำลังดำเนินการ' },
  { key: 'completed', label: 'เสร็จสิ้น' },
];

const SAFETY_STANDARDS = [
  'ตรวจสอบตัวตนและทักษะช่างก่อนรับรองโปรไฟล์',
  'ใช้ใบเสนอราคาและการอนุมัติจากลูกค้าก่อนเริ่มซ่อมทุกครั้ง',
  'แชร์ตำแหน่งเฉพาะเมื่อผู้ใช้ยินยอมเท่านั้น',
  'บันทึกภาพก่อน–หลังซ่อมตามความยินยอมของทั้งสองฝ่าย',
];

export default function OrderTracking({
  bookings,
  sampleProofs,
  trackedJobId,
  onTrackedJobIdChange,
  onOpenPhotoProof,
  onViewProof,
  onDeleteProof,
  onApproveQuote,
  onCancelBooking,
  onOpenDispute,
}: OrderTrackingProps) {
  const [phoneInput, setPhoneInput] = useState('');
  const [result, setResult] = useState<BookingRecord | null>(SAMPLE_BOOKING);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [actionMode, setActionMode] = useState<'none' | 'cancel' | 'dispute'>('none');
  const [actionReason, setActionReason] = useState('');

  useEffect(() => {
    if (!trackedJobId) return;
    const match = [...bookings, SAMPLE_BOOKING].find(
      (b) => b.id.toUpperCase() === trackedJobId.toUpperCase()
    );
    if (match) {
      setResult(match);
      setPhoneInput(match.phone);
      setLookupError(null);
    }
  }, [trackedJobId, bookings]);

  const handleLookup = (event: FormEvent) => {
    event.preventDefault();
    setLookupError(null);

    const queryId = trackedJobId.trim().toUpperCase();
    if (!queryId) {
      setLookupError('กรุณากรอกเลขที่งาน');
      return;
    }

    const match = [...bookings, SAMPLE_BOOKING].find((b) => b.id.toUpperCase() === queryId);
    if (!match) {
      setResult(null);
      setLookupError(`ไม่พบเลขที่งาน ${queryId} ลองใช้ตัวอย่าง ${SAMPLE_BOOKING.id}`);
      return;
    }

    const cleanPhone = phoneInput.replace(/\D/g, '');
    if (!match.isSample && cleanPhone !== match.phone) {
      setResult(null);
      setLookupError('กรุณากรอกเบอร์โทรศัพท์ที่ตรงกับรายการจองเพื่อปกป้องข้อมูลส่วนตัวของลูกค้า');
      return;
    }

    setResult(match);
    setActionMode('none');
    setActionReason('');
  };

  const currentStepIndex = result
    ? STATUS_SEQUENCE.findIndex((step) => step.key === result.status)
    : -1;

  const activeProofs: JobPhotoProof[] = result
    ? result.isSample
      ? sampleProofs
      : result.proofs || []
    : [];

  return (
    <section id="tracking" className="border-t border-hairline/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-accent-text">Order Tracking</p>
            <h2
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              ติดตามสถานะงานของคุณ
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              กรอกเลขที่งานเพื่อดูความคืบหน้า หรือกดลองใช้เลขที่งานตัวอย่าง{' '}
              <button
                type="button"
                onClick={() => {
                  onTrackedJobIdChange(SAMPLE_BOOKING.id);
                  setPhoneInput(SAMPLE_BOOKING.phone);
                  setResult(SAMPLE_BOOKING);
                  setLookupError(null);
                }}
                className="font-mono text-sm text-accent-text underline-offset-4 hover:underline cursor-pointer"
              >
                {SAMPLE_BOOKING.id}
              </button>
            </p>

            <form
              onSubmit={handleLookup}
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <input
                type="text"
                aria-label="เลขที่งาน"
                value={trackedJobId}
                onChange={(e) => onTrackedJobIdChange(e.target.value)}
                placeholder="เลขที่งาน เช่น FG-2612-004"
                className="rounded-lg border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink font-mono placeholder:font-sans placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none sm:col-span-5"
              />
              <input
                type="tel"
                aria-label="เบอร์โทรศัพท์ที่ใช้จอง"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="เบอร์โทร (ไม่บังคับสำหรับตัวอย่าง)"
                className="rounded-lg border border-hairline bg-surface px-3.5 py-2.5 text-sm text-ink tabular-nums placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none sm:col-span-4"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#c7f36b] px-4 py-2.5 text-sm font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-[#b6e655] cursor-pointer sm:col-span-3"
              >
                <Search className="h-4 w-4" />
                ติดตามงาน
              </button>
            </form>

            {lookupError && (
              <p role="alert" className="mt-3 text-sm text-red-600 dark:text-[#f87171]">
                {lookupError}
              </p>
            )}

            {result && (
              <div className="mt-6 rounded-xl border border-hairline bg-surface p-6">
                <div className="flex flex-col gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span className="font-mono text-accent-text tabular-nums">{result.id}</span>
                      {result.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>งานตัวอย่าง</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{result.area}</span>
                    </div>
                    <h3 className="mt-1 text-lg font-semibold text-ink">
                      {result.serviceName}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="text-sm font-semibold text-ink tabular-nums">
                      ค่าแรงประเมิน {formatBaht(result.estimatedLabor)}
                    </div>
                    <div className="text-xs text-ink-muted tabular-nums">
                      นัดหมาย {formatThaiDate(result.preferredDate)}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm text-ink-muted">
                  รายละเอียด: <span className="text-ink">{result.problemDetail}</span>
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  ผู้รับผิดชอบ:{' '}
                  <span className="text-ink">
                    {result.technicianName || 'รอจับคู่ช่างในพื้นที่'}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">โทร {maskPhoneNumber(result.phone)}</span>
                </p>

                {result.status === 'cancelled' && (
                  <div className="mt-4 rounded-lg border border-[#98a6b8]/40 bg-canvas p-3 text-xs text-[#cbd5e1]">
                    ยกเลิกคำขอแล้ว {result.cancelReason ? `· เหตุผล: ${result.cancelReason}` : ''}
                  </div>
                )}

                {result.status === 'disputed' && (
                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#f87171]/40 bg-[#f87171]/10 p-3 text-xs text-[#fecaca]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      พักการจ่ายเงินชั่วคราว · อยู่ระหว่างตรวจสอบข้อพิพาท
                      {result.disputeReason ? ` (${result.disputeReason})` : ''}
                    </span>
                  </div>
                )}

                {result.status !== 'cancelled' && result.status !== 'disputed' && (
                  <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-5">
                    {STATUS_SEQUENCE.map((step, index) => {
                      const isDone = index < currentStepIndex;
                      const isCurrent = index === currentStepIndex;
                      return (
                        <li
                          key={step.key}
                          className="flex items-center gap-2.5 sm:flex-col sm:items-start sm:gap-2"
                        >
                          <div
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${
                              isDone
                                ? 'border-[#34d399] bg-[#34d399] text-[#10141c]'
                                : isCurrent
                                ? 'border-accent-text bg-[#c7f36b] text-[#10141c]'
                                : 'border-hairline bg-canvas text-ink-muted'
                            }`}
                          >
                            {isDone ? <Check className="h-3.5 w-3.5" /> : index + 1}
                          </div>
                          <span
                            className={`text-xs ${
                              isCurrent
                                ? 'font-semibold text-accent-text'
                                : isDone
                                ? 'text-ink'
                                : 'text-ink-muted'
                            }`}
                          >
                            {step.label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}

                {/* Customer protection actions for non-sample bookings */}
                {!result.isSample && result.status !== 'cancelled' && (
                  <div className="mt-5 space-y-3 border-t border-hairline pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {result.status === 'quoted' && (
                        <button
                          type="button"
                          onClick={() => onApproveQuote(result.id)}
                          className="rounded-lg bg-[#c7f36b] px-3.5 py-2 text-xs font-semibold text-[#10141c] cursor-pointer hover:bg-[#b6e655]"
                        >
                          อนุมัติใบเสนอราคาและเริ่มงาน
                        </button>
                      )}
                      {(result.status === 'requested' ||
                        result.status === 'matched' ||
                        result.status === 'quoted') && (
                        <button
                          type="button"
                          onClick={() =>
                            setActionMode(actionMode === 'cancel' ? 'none' : 'cancel')
                          }
                          className="rounded-lg border border-hairline bg-canvas px-3.5 py-2 text-xs text-ink-muted hover:text-ink cursor-pointer"
                        >
                          ยกเลิกคำขอ
                        </button>
                      )}
                      {result.status !== 'disputed' && (
                        <button
                          type="button"
                          onClick={() =>
                            setActionMode(actionMode === 'dispute' ? 'none' : 'dispute')
                          }
                          className="rounded-lg border border-[#f87171]/40 bg-canvas px-3.5 py-2 text-xs text-red-600 dark:text-[#fca5a5] hover:bg-[#f87171]/10 cursor-pointer"
                        >
                          แจ้งปัญหา / พักยอดจ่าย
                        </button>
                      )}
                    </div>

                    {actionMode !== 'none' && (
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={actionReason}
                          onChange={(e) => setActionReason(e.target.value)}
                          placeholder={
                            actionMode === 'cancel'
                              ? 'ระบุเหตุผลในการยกเลิก (ไม่บังคับ)'
                              : 'ระบุปัญหา เช่น ราคาไม่ตรง / ช่างไม่มาตามนัด'
                          }
                          className="flex-1 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs text-ink focus:border-accent-text focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (actionMode === 'cancel') {
                              onCancelBooking(result.id, actionReason.trim());
                            } else {
                              onOpenDispute(
                                result.id,
                                actionReason.trim() || 'ขอตรวจสอบค่าบริการหรือคุณภาพงาน'
                              );
                            }
                            setActionMode('none');
                            setActionReason('');
                          }}
                          className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                            actionMode === 'cancel'
                              ? 'bg-[#cbd5e1] text-[#10141c]'
                              : 'bg-[#f87171] text-[#10141c]'
                          }`}
                        >
                          {actionMode === 'cancel' ? 'ยืนยันยกเลิก' : 'เปิดข้อพิพาท'}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Timestamp Photo Proof Verification Section */}
                <div className="mt-6 border-t border-hairline pt-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-ink">
                        หลักฐานรูปภาพพร้อม Timestamp
                      </h4>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        ยืนยันขั้นตอนหน้างานด้วยภาพประทับเลขงาน วันเวลา และรหัสอ้างอิง
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenPhotoProof(result)}
                      className="inline-flex items-center gap-1.5 self-start rounded-lg border border-accent-text bg-canvas px-3.5 py-2 text-xs font-medium text-accent-text whitespace-nowrap shrink-0 cursor-pointer hover:bg-surface-raised sm:self-auto"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      แนบรูปยืนยันสถานะ
                    </button>
                  </div>

                  {activeProofs.length === 0 ? (
                    <div className="mt-3 rounded-lg border border-dashed border-hairline bg-canvas px-4 py-5 text-center text-xs text-ink-muted">
                      ยังไม่มีภาพหลักฐานแนบสำหรับงานนี้ กด “แนบรูปยืนยันสถานะ” เพื่อทดลองประทับเวลาลงบนภาพหน้างาน
                    </div>
                  ) : (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {activeProofs.map((proof) => (
                        <div
                          key={proof.id}
                          className="overflow-hidden rounded-lg border border-hairline bg-canvas"
                        >
                          <button
                            type="button"
                            onClick={() => onViewProof(proof)}
                            className="block w-full text-left cursor-pointer"
                          >
                            <img
                              src={proof.imageDataUrl}
                              alt={`หลักฐาน ${proof.statusLabel}`}
                              className="aspect-[4/3] w-full object-cover"
                            />
                          </button>
                          <div className="p-3">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-ink truncate">
                                {proof.statusLabel}
                              </span>
                              <span className="font-mono text-accent-text shrink-0">
                                {proof.verificationCode}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-ink-muted tabular-nums">
                              <span>
                                {proof.capturedAtText} ·{' '}
                                <span
                                  className={
                                    proof.timeSource === 'server'
                                      ? 'text-emerald-600 dark:text-[#34d399]'
                                      : 'text-amber-600 dark:text-[#fbbf24]'
                                  }
                                >
                                  {proof.timeSource === 'server' ? 'เวลาเซิร์ฟเวอร์' : 'เวลาอุปกรณ์'}
                                </span>
                              </span>
                              <button
                                type="button"
                                aria-label="ลบรูปหลักฐาน"
                                onClick={() => onDeleteProof(result.id, proof.id)}
                                className="text-ink-muted hover:text-red-600 dark:text-[#f87171] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            {proof.note && (
                              <p className="mt-1 text-xs text-ink-muted line-clamp-1">
                                {proof.note}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-hairline bg-surface p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-base font-semibold text-ink">
              <ShieldCheck className="h-5 w-5 text-accent-text" />
              <span>มาตรฐานความปลอดภัยก่อนเริ่มงาน</span>
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              ทุกคำขอบน FIXGO ยึดข้อตกลงที่ตรวจสอบย้อนหลังได้ทั้งลูกค้าและผู้ให้บริการ
            </p>
            <ul className="mt-5 divide-y divide-hairline">
              {SAFETY_STANDARDS.map((item) => (
                <li key={item} className="flex items-start gap-3 py-3.5 text-sm text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              เอกสารยืนยันตัวตนและข้อมูลติดต่อส่วนบุคคลต้องจัดเก็บแบบจำกัดสิทธิ์ ไม่แสดงต่อสาธารณะโดยไม่มีเหตุจำเป็น
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
