import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  Store,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { BANGKOK_AREAS } from '../data/fixgoData';
import type { MemberAccount, MemberRole } from '../types/fixgo';
import { getTodayIso, maskPhoneNumber, resizeImageToDataUrl } from '../utils/storage';

export type AuthMode = 'login' | 'register' | 'kyc';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthMode;
  initialRole?: MemberRole;
  accounts: MemberAccount[];
  activeAccount: MemberAccount | null;
  onClose: () => void;
  onRegisterComplete: (account: MemberAccount) => void;
  onLoginSuccess: (account: MemberAccount) => void;
  onLogout: () => void;
  onSubmitKyc: (accountId: string, idLast4: string, docPreview?: string) => void;
}

const ROLE_OPTIONS: { id: MemberRole; label: string; desc: string }[] = [
  { id: 'customer', label: 'ลูกค้า', desc: 'เรียกช่าง ติดตามงาน และจัดการรอบซ่อม' },
  { id: 'technician', label: 'ช่างผู้ให้บริการ', desc: 'รับงาน GPS และรับชำระผ่านระบบ' },
  { id: 'shop', label: 'ร้านค้าอะไหล่', desc: 'ลงสินค้า จัดการสต็อกและหน้าร้าน' },
];

const SPECIALTIES = [
  'ช่างแอร์',
  'ช่างไฟฟ้า',
  'ช่างประปา',
  'ช่างซ่อมเครื่องใช้ไฟฟ้า',
  'ช่างรถยนต์นอกสถานที่',
  'ช่างมอเตอร์ไซค์',
  'ช่างกุญแจ / อื่น ๆ',
];

function generateDemoOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  initialRole = 'customer',
  accounts,
  activeAccount,
  onClose,
  onRegisterComplete,
  onLoginSuccess,
  onLogout,
  onSubmitKyc,
}: AuthModalProps) {
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const kycInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [role, setRole] = useState<MemberRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState(BANGKOK_AREAS[0]);
  const [specialty, setSpecialty] = useState(SPECIALTIES[0]);
  const [shopName, setShopName] = useState('');
  const [coverPreview, setCoverPreview] = useState<string | undefined>(undefined);

  // OTP state
  const [otpRequested, setOtpRequested] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  // KYC state
  const [idLast4, setIdLast4] = useState('');
  const [kycDocPreview, setKycDocPreview] = useState<string | undefined>(undefined);
  const [pdpaConsent, setPdpaConsent] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode(activeAccount && initialMode === 'login' ? 'kyc' : initialMode);
    setRole(initialRole);
    setError(null);
    setSuccessMsg(null);
    setOtpRequested(false);
    setGeneratedOtp(null);
    setOtpInput('');
    setResendTimer(0);
    setCoverPreview(undefined);
    setKycDocPreview(undefined);
    setIdLast4(activeAccount?.idLast4 || '');
    setPdpaConsent(false);
  }, [isOpen, initialMode, initialRole, activeAccount]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = window.setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendTimer]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanPhone = phone.replace(/\D/g, '');

  const handleRequestOtp = () => {
    setError(null);
    setSuccessMsg(null);
    if (cleanPhone.length < 9 || cleanPhone.length > 10) {
      setError('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (9–10 หลัก) ก่อนขอ OTP');
      return;
    }
    const code = generateDemoOtp();
    setGeneratedOtp(code);
    setOtpRequested(true);
    setOtpInput('');
    setResendTimer(60);
    setSuccessMsg(`ส่งรหัส OTP จำลองแล้ว (รหัสทดสอบ: ${code})`);
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await resizeImageToDataUrl(file, 960, 0.72);
      setCoverPreview(url);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์รูปได้');
    }
  };

  const handleKycDocUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await resizeImageToDataUrl(file, 720, 0.7);
      setKycDocPreview(url);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์เอกสารได้');
    }
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!otpRequested || !generatedOtp) {
      setError('กรุณากดปุ่ม “ขอรหัส OTP” ก่อนเข้าสู่ระบบ');
      return;
    }
    if (otpInput.trim() !== generatedOtp) {
      setError('รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }
    const existing = accounts.find((acc) => acc.phone === cleanPhone);
    if (!existing) {
      setMode('register');
      setSuccessMsg('ยืนยันเบอร์โทรผ่าน OTP แล้ว กรุณากรอกข้อมูลเพื่อสมัครสมาชิกใหม่');
      return;
    }
    onLoginSuccess(existing);
    onClose();
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim()) {
      setError('กรุณากรอกชื่อ–นามสกุล หรือชื่อผู้ติดต่อ');
      return;
    }
    if (cleanPhone.length < 9 || cleanPhone.length > 10) {
      setError('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (9–10 หลัก)');
      return;
    }
    if (role === 'shop' && !shopName.trim()) {
      setError('กรุณากรอกชื่อร้านค้าของคุณ');
      return;
    }
    if (!otpRequested || !generatedOtp) {
      setError('กรุณากด “ขอรหัส OTP” เพื่อยืนยันเบอร์โทรศัพท์ก่อนลงทะเบียน');
      return;
    }
    if (otpInput.trim() !== generatedOtp) {
      setError('รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }

    const existing = accounts.find((a) => a.phone === cleanPhone);
    const newAccount: MemberAccount = {
      id: existing?.id || `MBR-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: fullName.trim(),
      phone: cleanPhone,
      role,
      area,
      specialty: role === 'technician' ? specialty : undefined,
      shopName: role === 'shop' ? shopName.trim() : undefined,
      otpVerified: true,
      kycStatus: existing?.kycStatus || 'unverified',
      coverImageUrl: role !== 'shop' ? coverPreview : undefined,
      storefrontImageUrl: role === 'shop' ? coverPreview : undefined,
      createdAt: existing?.createdAt || getTodayIso(),
    };
    onRegisterComplete(newAccount);
    setMode('kyc');
    setSuccessMsg(
      role === 'customer'
        ? 'สมัครสมาชิกสำเร็จ! คุณสามารถยืนยันตัวตนเพิ่มเติมหรือเริ่มใช้งานได้ทันที'
        : 'ลงทะเบียนสำเร็จ! ส่งเอกสารยืนยันตัวตน (KYC) ด้านล่างเพื่อให้ Admin ตรวจสอบ'
    );
  };

  const handleKycSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!activeAccount) {
      setError('กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อนยืนยันตัวตน');
      return;
    }
    const cleanLast4 = idLast4.replace(/\D/g, '');
    if (cleanLast4.length !== 4) {
      setError('กรุณากรอกเลขท้าย 4 หลักของบัตรประชาชนหรือทะเบียนร้านค้า');
      return;
    }
    if (!pdpaConsent) {
      setError('กรุณายอมรับเงื่อนไขการจัดเก็บข้อมูลส่วนบุคคลเพื่อยืนยันตัวตน');
      return;
    }
    onSubmitKyc(activeAccount.id, cleanLast4, kycDocPreview);
    setSuccessMsg('ส่งคำขอยืนยันตัวตนแล้ว สถานะปัจจุบัน: รอ Admin ตรวจสอบ (อนุมัติได้ในหน้า FIXGO Admin)');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080b10]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-hairline bg-surface p-6">
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 id="auth-modal-title" className="font-display text-2xl font-semibold text-ink">
              {mode === 'login'
                ? 'เข้าสู่ระบบด้วย OTP'
                : mode === 'register'
                ? 'สมัครสมาชิก / ลงทะเบียน'
                : 'ยืนยันตัวตน (KYC)'}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              ต้นแบบ OTP &amp; KYC ในเบราว์เซอร์ · ยังไม่เชื่อมต่อ SMS Gateway จริง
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

        {/* Active session summary if signed in */}
        {activeAccount && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-hairline bg-canvas px-4 py-3 text-sm">
            <div className="min-w-0">
              <div className="font-medium text-ink truncate">
                {activeAccount.fullName}
                {activeAccount.shopName ? ` (${activeAccount.shopName})` : ''}
              </div>
              <div className="mt-0.5 text-xs text-ink-muted tabular-nums">
                {activeAccount.role === 'customer'
                  ? 'ลูกค้า'
                  : activeAccount.role === 'technician'
                  ? `ช่าง · ${activeAccount.specialty || ''}`
                  : 'ร้านค้าอะไหล่'}{' '}
                · {maskPhoneNumber(activeAccount.phone)} ·{' '}
                <span
                  className={
                    activeAccount.kycStatus === 'verified'
                      ? 'text-emerald-600 dark:text-[#34d399]'
                      : activeAccount.kycStatus === 'pending'
                      ? 'text-amber-600 dark:text-[#fbbf24]'
                      : 'text-ink-muted'
                  }
                >
                  {activeAccount.kycStatus === 'verified'
                    ? 'ยืนยัน KYC แล้ว'
                    : activeAccount.kycStatus === 'pending'
                    ? 'รอตรวจ KYC'
                    : 'ยังไม่ยืนยัน KYC'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-hairline px-3 py-1.5 text-xs text-ink-muted hover:text-red-600 dark:text-[#f87171] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              ออกจากระบบ
            </button>
          </div>
        )}

        {/* Mode Switcher */}
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-lg border border-hairline bg-canvas p-1">
          {(
            [
              { id: 'login', label: 'เข้าสู่ระบบ' },
              { id: 'register', label: 'สมัครสมาชิก' },
              { id: 'kyc', label: 'ยืนยันตัวตน' },
            ] as { id: AuthMode; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setMode(t.id);
                setError(null);
                setSuccessMsg(null);
              }}
              className={`rounded-md py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                mode === t.id
                  ? 'bg-[#c7f36b] text-[#10141c]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {successMsg && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-lg border border-[#34d399]/40 bg-[#34d399]/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-[#a7f3d0]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600 dark:text-[#f87171]">
            {error}
          </p>
        )}

        {/* LOGIN */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="auth-login-phone" className="mb-1.5 block text-sm text-ink">
                เบอร์โทรศัพท์ที่ใช้ลงทะเบียน
              </label>
              <div className="flex gap-2">
                <input
                  id="auth-login-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812345678"
                  className="flex-1 rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-accent-text focus:outline-none"
                />
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={handleRequestOtp}
                  className="rounded-lg border border-accent-text px-4 py-2.5 text-xs font-semibold text-accent-text whitespace-nowrap shrink-0 hover:bg-surface-raised disabled:opacity-50 cursor-pointer tabular-nums"
                >
                  {resendTimer > 0 ? `ส่งใหม่ (${resendTimer}s)` : 'ขอรหัส OTP'}
                </button>
              </div>
            </div>

            {otpRequested && (
              <div>
                <label htmlFor="auth-login-otp" className="mb-1.5 block text-sm text-ink">
                  รหัส OTP 6 หลัก
                </label>
                <input
                  id="auth-login-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="กรอกรหัส 6 หลัก"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-accent-text tabular-nums focus:border-accent-text focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] hover:bg-[#b6e655] cursor-pointer"
            >
              เข้าสู่ระบบ
            </button>

            <p className="text-center text-xs text-ink-muted">
              ยังไม่มีบัญชี?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-accent-text hover:underline cursor-pointer"
              >
                สมัครเป็นลูกค้า / ช่าง / ร้านค้า
              </button>
            </p>
          </form>
        )}

        {/* REGISTER */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((opt) => {
                const Icon =
                  opt.id === 'customer' ? User : opt.id === 'technician' ? Wrench : Store;
                const active = role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id)}
                    className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-accent-text bg-surface-raised'
                        : 'border-hairline bg-canvas hover:border-hairline'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${active ? 'text-accent-text' : 'text-ink-muted'}`}
                    />
                    <div
                      className={`mt-1.5 text-xs font-semibold ${
                        active ? 'text-ink' : 'text-ink-muted'
                      }`}
                    >
                      {opt.label}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="mb-1 block text-xs text-ink-muted">
                  ชื่อ–นามสกุล *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="เช่น สมชาย ใจดี"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-area" className="mb-1 block text-xs text-ink-muted">
                  พื้นที่ให้บริการ / พักอาศัย
                </label>
                <select
                  id="reg-area"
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
            </div>

            {role === 'technician' && (
              <div>
                <label htmlFor="reg-specialty" className="mb-1 block text-xs text-ink-muted">
                  ความเชี่ยวชาญหลัก
                </label>
                <select
                  id="reg-specialty"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                >
                  {SPECIALTIES.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {role === 'shop' && (
              <div>
                <label htmlFor="reg-shopname" className="mb-1 block text-xs text-ink-muted">
                  ชื่อร้านค้า / กิจการ *
                </label>
                <input
                  id="reg-shopname"
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="เช่น ร้านช่างแอร์และอะไหล่สุขุมวิท"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink focus:border-accent-text focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="reg-phone" className="mb-1 block text-xs text-ink-muted">
                เบอร์โทรศัพท์และขอ OTP *
              </label>
              <div className="flex gap-2">
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812345678"
                  className="flex-1 rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink tabular-nums focus:border-accent-text focus:outline-none"
                />
                <button
                  type="button"
                  disabled={resendTimer > 0}
                  onClick={handleRequestOtp}
                  className="rounded-lg border border-accent-text px-4 py-2.5 text-xs font-semibold text-accent-text whitespace-nowrap shrink-0 hover:bg-surface-raised disabled:opacity-50 cursor-pointer tabular-nums"
                >
                  {resendTimer > 0 ? `ส่งใหม่ (${resendTimer}s)` : 'ขอรหัส OTP'}
                </button>
              </div>
            </div>

            {otpRequested && (
              <div>
                <label htmlFor="reg-otp" className="mb-1 block text-xs text-ink-muted">
                  กรอกรหัส OTP 6 หลักเพื่อยืนยันเบอร์โทร *
                </label>
                <input
                  id="reg-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="6 หลัก"
                  className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-accent-text tabular-nums focus:border-accent-text focus:outline-none"
                />
              </div>
            )}

            {/* Cover or Storefront upload */}
            <div>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-hairline bg-canvas px-4 py-3 text-xs text-ink-muted hover:border-accent-text hover:text-ink cursor-pointer"
              >
                <Camera className="h-4 w-4 text-accent-text" />
                <span>
                  {coverPreview
                    ? 'เปลี่ยนรูปภาพที่เลือกแล้ว'
                    : role === 'shop'
                    ? 'อัปโหลดรูปภาพหน้าร้าน (ไม่บังคับ)'
                    : role === 'technician'
                    ? 'อัปโหลดรูปภาพหน้าปกช่าง (ไม่บังคับ)'
                    : 'อัปโหลดรูปภาพหน้าปกลูกค้า (ไม่บังคับ)'}
                </span>
              </button>
              {coverPreview && (
                <img
                  src={coverPreview}
                  alt="ตัวอย่างรูปหน้าปก"
                  className="mt-2 aspect-[16/9] w-full rounded-lg object-cover border border-hairline"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] hover:bg-[#b6e655] cursor-pointer"
            >
              ลงทะเบียน{role === 'customer' ? 'ลูกค้า' : role === 'technician' ? 'เป็นช่าง' : 'ร้านค้า'}
            </button>
          </form>
        )}

        {/* KYC VERIFICATION */}
        {mode === 'kyc' && (
          <form onSubmit={handleKycSubmit} className="mt-5 space-y-4">
            {!activeAccount ? (
              <div className="rounded-lg border border-hairline bg-canvas p-5 text-center text-sm text-ink-muted">
                <p>กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อนส่งเอกสารยืนยันตัวตน</p>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="mt-3 rounded-lg bg-[#c7f36b] px-4 py-2 text-xs font-semibold text-[#10141c] cursor-pointer"
                >
                  สมัครสมาชิกใหม่
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-2.5 rounded-lg border border-hairline bg-canvas p-3.5 text-xs text-ink-muted">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                  <span>
                    กรอกเฉพาะเลขท้าย 4 หลักเพื่อสาธิตขั้นตอนยืนยันตัวตน ไม่ควรอัปโหลดรูปบัตรประชาชนจริงลงในหน้าเว็บต้นแบบนี้
                  </span>
                </div>

                <div>
                  <label htmlFor="kyc-last4" className="mb-1.5 block text-sm text-ink">
                    เลขท้าย 4 หลัก (บัตรประชาชน / เลขทะเบียนร้าน) *
                  </label>
                  <input
                    id="kyc-last4"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={idLast4}
                    onChange={(e) => setIdLast4(e.target.value.replace(/\D/g, ''))}
                    placeholder="เช่น 4829"
                    className="w-full rounded-lg border border-hairline bg-canvas px-3.5 py-2.5 font-mono text-base tracking-[0.25em] text-ink tabular-nums focus:border-accent-text focus:outline-none"
                  />
                </div>

                <div>
                  <input
                    ref={kycInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleKycDocUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => kycInputRef.current?.click()}
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-hairline bg-canvas px-4 py-3 text-xs text-ink-muted hover:border-accent-text hover:text-ink cursor-pointer"
                  >
                    <Camera className="h-4 w-4 text-accent-text" />
                    <span>
                      {kycDocPreview
                        ? 'แนบภาพเอกสาร/รูปหน้าร้านแล้ว (คลิกเปลี่ยน)'
                        : 'แนบภาพจำลองเอกสาร / รูปใบหน้า / รูปหน้าร้าน (ไม่บังคับ)'}
                    </span>
                  </button>
                  {kycDocPreview && (
                    <img
                      src={kycDocPreview}
                      alt="ตัวอย่างภาพประกอบ KYC"
                      className="mt-2 max-h-40 w-full rounded-lg object-cover border border-hairline"
                    />
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdpaConsent}
                    onChange={(e) => setPdpaConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#c7f36b]"
                  />
                  <span>
                    ยินยอมให้จัดเก็บข้อมูลเพื่อทดสอบขั้นตอนตรวจสอบสิทธิ์และยืนยันตัวตนแบบจำกัดสิทธิ์เฉพาะในเบราว์เซอร์นี้
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#c7f36b] px-4 py-3 text-sm font-semibold text-[#10141c] hover:bg-[#b6e655] cursor-pointer"
                >
                  ส่งคำขอยืนยันตัวตน (KYC)
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
