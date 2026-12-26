import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  BANGKOK_AREAS,
  BOOKING_TIME_SLOTS,
  FIXGO_SERVICES,
  FIXGO_TECHNICIANS,
} from '../data/fixgoData';
import type {
  BookingRecord,
  FixgoService,
  PaymentMethod,
  Technician,
} from '../types/fixgo';
import { formatBaht, generateJobId, getTodayIso } from '../utils/storage';

interface BookingModalProps {
  isOpen: boolean;
  initialServiceId?: string;
  initialTechnicianId?: string;
  initialProblemDetail?: string;
  onClose: () => void;
  onBookingCreated: (booking: BookingRecord) => void;
  onTrackBooking: (booking: BookingRecord) => void;
}

export default function BookingModal({
  isOpen,
  initialServiceId,
  initialTechnicianId,
  initialProblemDetail,
  onClose,
  onBookingCreated,
  onTrackBooking,
}: BookingModalProps) {
  const [serviceId, setServiceId] = useState(initialServiceId || FIXGO_SERVICES[0].id);
  const [technicianId, setTechnicianId] = useState(initialTechnicianId || '');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState(BANGKOK_AREAS[0]);
  const [preferredDate, setPreferredDate] = useState(getTodayIso());
  const [preferredSlot, setPreferredSlot] = useState<string>(BOOKING_TIME_SLOTS[1]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('promptpay');
  const [problemDetail, setProblemDetail] = useState('');
  const [brandModel, setBrandModel] = useState('');
  const [plate, setPlate] = useState('');
  const [parkingSpot, setParkingSpot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setServiceId(initialServiceId || FIXGO_SERVICES[0].id);
      setTechnicianId(initialTechnicianId || '');
      setProblemDetail(initialProblemDetail || '');
      setError(null);
      setCreated(null);
    }
  }, [isOpen, initialServiceId, initialTechnicianId, initialProblemDetail]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedService: FixgoService =
    FIXGO_SERVICES.find((svc) => svc.id === serviceId) || FIXGO_SERVICES[0];
  const selectedTech: Technician | undefined = FIXGO_TECHNICIANS.find(
    (tech) => tech.id === technicianId
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError('กรุณากรอกชื่อผู้ติดต่อ');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 9 || cleanPhone.length > 10) {
      setError('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (9–10 หลัก)');
      return;
    }
    if (!problemDetail.trim()) {
      setError('กรุณาระบุอาการหรือรายละเอียดงานที่ต้องการให้ช่างดูแล');
      return;
    }
    if (selectedService.requiresVehicle && !brandModel.trim()) {
      setError('กรุณาระบุยี่ห้อและรุ่นรถ เพื่อให้ประสานช่างได้ตรงประเภท');
      return;
    }

    const record: BookingRecord = {
      id: generateJobId(),
      createdAt: new Date().toISOString(),
      serviceId: selectedService.id,
      serviceName: selectedService.nameTh,
      technicianId: selectedTech?.id,
      technicianName: selectedTech?.displayName || 'รอจับคู่ช่างในพื้นที่',
      customerName: customerName.trim(),
      phone: cleanPhone,
      area,
      preferredDate,
      preferredSlot,
      paymentMethod,
      problemDetail: problemDetail.trim(),
      vehicleInfo: selectedService.requiresVehicle
        ? {
            brandModel: brandModel.trim(),
            plate: plate.trim() || '-',
            parkingSpot: parkingSpot.trim() || area,
          }
        : undefined,
      estimatedLabor: selectedService.estimateLabor,
      status: selectedTech ? 'matched' : 'requested',
    };

    onBookingCreated(record);
    setCreated(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b10]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-hairline bg-surface p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 id="booking-modal-title" className="font-display text-2xl font-semibold text-ink">
              {created ? 'ส่งคำขอเรียบร้อยแล้ว' : 'ส่งคำขอเรียกช่าง'}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {created
                ? 'บันทึกรายการไว้ในเบราว์เซอร์นี้แล้ว สามารถติดตามสถานะได้ทันที'
                : 'ยังไม่มีการเรียกเก็บเงินจนกว่าคุณจะอนุมัติใบเสนอราคา'}
            </p>
          </div>
          <button
            type="button"
            aria-label="ปิดหน้าต่าง"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline text-ink-muted transition-colors hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {created ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-hairline bg-canvas p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-[#34d399]" />
              <div className="text-sm">
                <div className="text-ink-muted">เลขที่งานของคุณ</div>
                <div className="font-mono mt-0.5 text-xl font-semibold text-accent-text tabular-nums">
                  {created.id}
                </div>
                <div className="mt-2 text-ink">
                  {created.serviceName} · {created.area}
                </div>
                <div className="mt-0.5 text-ink-muted tabular-nums">
                  วันที่นัดหมาย {created.preferredDate} {created.preferredSlot ? `เวลา ${created.preferredSlot}` : ''} · ค่าแรงประเมินเริ่มต้น{' '}
                  {formatBaht(created.estimatedLabor)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  onTrackBooking(created);
                  onClose();
                }}
                className="flex-1 rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] transition-colors hover:bg-[#b6e655] cursor-pointer"
              >
                ติดตามสถานะงานนี้
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-hairline px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface-raised cursor-pointer"
              >
                กลับหน้าหลัก
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-service"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  บริการที่ต้องการ
                </label>
                <select
                  id="booking-service"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                >
                  {FIXGO_SERVICES.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.nameTh} ({formatBaht(svc.estimateLabor)}+)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-tech"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  ระบุช่าง (ไม่บังคับ)
                </label>
                <select
                  id="booking-tech"
                  value={technicianId}
                  onChange={(e) => setTechnicianId(e.target.value)}
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                >
                  <option value="">ให้ระบบจับคู่ช่างที่พร้อม</option>
                  {FIXGO_TECHNICIANS.map((tech) => (
                    <option key={tech.id} value={tech.id}>
                      {tech.displayName} · {tech.specialty}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedService.requiresVehicle && (
              <div className="rounded-lg border border-hairline bg-canvas p-4 space-y-3">
                <p className="text-xs font-medium text-accent-text">
                  ข้อมูลรถสำหรับการประสานช่างนอกสถานที่
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="vehicle-brand"
                      className="mb-1 block text-xs text-ink-muted"
                    >
                      ยี่ห้อ / รุ่น *
                    </label>
                    <input
                      id="vehicle-brand"
                      type="text"
                      value={brandModel}
                      onChange={(e) => setBrandModel(e.target.value)}
                      placeholder="เช่น Honda City / PCX 160"
                      className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="vehicle-plate"
                      className="mb-1 block text-xs text-ink-muted"
                    >
                      ทะเบียนรถ
                    </label>
                    <input
                      id="vehicle-plate"
                      type="text"
                      value={plate}
                      onChange={(e) => setPlate(e.target.value)}
                      placeholder="เช่น 1กข 4567"
                      className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="vehicle-spot"
                    className="mb-1 block text-xs text-ink-muted"
                  >
                    จุดจอดรถ / จุดสังเกต
                  </label>
                  <input
                    id="vehicle-spot"
                    type="text"
                    value={parkingSpot}
                    onChange={(e) => setParkingSpot(e.target.value)}
                    placeholder="เช่น ลานจอดชั้น B1 คอนโด / ริมถนนหน้าซอย"
                    className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-name"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  ชื่อผู้ติดต่อ *
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="เช่น คุณธนกร"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="booking-phone"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  เบอร์โทรศัพท์ *
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812345678"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink tabular-nums placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-area"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  พื้นที่ให้บริการ
                </label>
                <select
                  id="booking-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                >
                  {BANGKOK_AREAS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="booking-date"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  วันที่สะดวก
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={getTodayIso()}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink tabular-nums focus:border-accent-text focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-ink">
                ช่วงเวลาที่สะดวก
              </span>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {BOOKING_TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPreferredSlot(slot)}
                    className={`rounded-lg border py-2 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      preferredSlot === slot
                        ? 'border-accent-text bg-[#c7f36b] text-[#10141c]'
                        : 'border-hairline bg-canvas text-ink-muted hover:text-ink'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-ink">
                ช่องทางชำระเงินผ่านระบบ (พักเงินหลังอนุมัติราคา)
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { id: 'promptpay', label: 'PromptPay QR (พักยอด)' },
                    { id: 'card', label: 'บัตรเครดิต / เดบิต' },
                    { id: 'wallet', label: 'FIXGO Wallet' },
                  ] as const
                ).map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      paymentMethod === pm.id
                        ? 'border-accent-text bg-[#c7f36b]/15 text-accent-text'
                        : 'border-hairline bg-canvas text-ink-muted hover:text-ink'
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-detail"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                รายละเอียดอาการหรือหน้างาน *
              </label>
              <textarea
                id="booking-detail"
                rows={3}
                value={problemDetail}
                onChange={(e) => setProblemDetail(e.target.value)}
                placeholder="อธิบายอาการเบื้องต้น จำนวนเครื่อง หรือช่วงเวลาที่สะดวก"
                className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent-text focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between border-t border-hairline pt-3 text-sm">
              <span className="text-ink-muted">
                ค่าแรงประเมินเริ่มต้น (ระยะเวลา ~{selectedService.durationMinutes} นาที)
              </span>
              <span className="font-display text-lg font-semibold text-accent-text tabular-nums">
                {formatBaht(selectedService.estimateLabor)}
              </span>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-[#f87171]">
                {error}
              </p>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] transition-colors hover:bg-[#b6e655] cursor-pointer"
              >
                ยืนยันส่งคำขอ
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-hairline px-4 py-3 text-sm font-medium text-ink-muted transition-colors hover:text-ink cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>

            <p className="text-xs text-ink-muted">
              นโยบาย FIXGO: ชำระเงินผ่านแอปหลังอนุมัติใบเสนอราคาเท่านั้น ไม่โอนตรงหรือจ่ายเงินสดให้ช่าง
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
