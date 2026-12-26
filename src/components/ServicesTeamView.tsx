import { useMemo, useState } from 'react';
import { Award, MapPin, Plus, Search, ShieldCheck, Star, Trash2, Users } from 'lucide-react';
import {
  BANGKOK_AREAS,
  FIXGO_SERVICES,
  formatMoney,
  SERVICE_GROUPS,
  TECHNICIAN_CATEGORIES,
} from '../data/fixgoData';
import type { CurrencyCode, ServiceGroup, TeamMember, UiLang } from '../types/fixgo';
import ImageWithFallback from './ImageWithFallback';

interface ServicesTeamViewProps {
  lang: UiLang;
  currency: CurrencyCode;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  teamMembers: TeamMember[];
  onToggleMemberOnline: (id: string) => void;
  onAddTeamMember: (member: TeamMember) => void;
  onRemoveTeamMember: (id: string) => void;
  onOpenBooking: (preset?: { serviceId?: string; technicianId?: string }) => void;
}

export default function ServicesTeamView({
  lang,
  currency,
  searchQuery,
  onSearchChange,
  teamMembers,
  onToggleMemberOnline,
  onAddTeamMember,
  onRemoveTeamMember,
  onOpenBooking,
}: ServicesTeamViewProps) {
  const [group, setGroup] = useState<ServiceGroup>('all');
  const [showAddMember, setShowAddMember] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('ช่างไฟฟ้า');
  const [newArea, setNewArea] = useState(BANGKOK_AREAS[0]);
  const [formError, setFormError] = useState('');

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FIXGO_SERVICES.filter((svc) => {
      const matchGroup = group === 'all' || svc.group === group;
      const matchQuery =
        !q ||
        svc.nameTh.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q) ||
        svc.descriptionTh.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  }, [group, searchQuery]);

  const handleAdd = () => {
    if (!newName.trim()) {
      setFormError(lang === 'th' ? 'กรุณาระบุชื่อช่าง' : 'Please enter technician name');
      return;
    }
    setFormError('');
    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      name: newName.trim(),
      specialty: newSpecialty.trim() || 'ช่างทั่วไป',
      area: newArea,
      distanceKm: Math.round((1.5 + Math.random() * 5) * 10) / 10,
      rating: 4.8,
      jobsCompleted: 0,
      certificates: 1,
      online: true,
      onJob: false,
      phoneMasked: '08x-xxx-0000',
    };
    onAddTeamMember(member);
    setNewName('');
    setShowAddMember(false);
  };

  return (
    <div className="space-y-8">
      {/* Category Photo Strip */}
      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">
              {lang === 'th' ? 'บริการทั้งหมด 8 หมวดหลัก' : 'Service Categories'}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {lang === 'th'
                ? 'ครบทั้งงานซ่อมบ้าน แอร์ ไฟฟ้า ประปา เครื่องใช้ไฟฟ้า งานไม้ ก่อสร้าง รถยนต์ และมอเตอร์ไซค์'
                : 'Complete home maintenance, renovation, and mobile vehicle care.'}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={lang === 'th' ? 'ค้นหาบริการ...' : 'Search services...'}
              className="w-full rounded-lg border border-hairline bg-surface py-2 pr-3 pl-9 text-xs text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {TECHNICIAN_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onOpenBooking({ serviceId: cat.serviceId })}
              className="group overflow-hidden rounded-xl border border-hairline bg-surface text-left transition-colors hover:border-accent-text cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-surface-raised">
                <ImageWithFallback
                  src={cat.image}
                  alt={cat.nameTh}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <div className="truncate text-sm font-semibold text-ink">
                  {lang === 'th' ? cat.nameTh : cat.nameEn}
                </div>
                <div className="mt-0.5 text-xs text-ink-muted tabular-nums">
                  {lang === 'th'
                    ? `เริ่ม ${formatMoney(cat.startingPriceThb, currency)} · ${cat.techCount} ช่าง`
                    : `From ${formatMoney(cat.startingPriceThb, currency)} · ${cat.techCount} techs`}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Filterable Service List */}
      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">
            {lang === 'th' ? 'รายการบริการและราคาเริ่มต้น' : 'Service Pricing Directory'}
          </h2>
          <div className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-canvas p-1">
            {SERVICE_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroup(g.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  group === g.id ? 'bg-accent text-[#10141c]' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className="py-10 text-center text-sm text-ink-muted">
            {lang === 'th' ? 'ไม่พบบริการที่ตรงกับคำค้นหา' : 'No matching services found.'}
          </div>
        ) : (
          <div className="mt-5 grid gap-x-8 divide-y divide-hairline border-y border-hairline md:grid-cols-2">
            {filteredServices.map((svc) => (
              <div key={svc.id} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                    <span>{svc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">~{svc.durationMinutes} {lang === 'th' ? 'นาที' : 'min'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-ink tabular-nums">
                      {lang === 'th' ? 'เริ่ม' : 'From'} {formatMoney(svc.estimateLabor, currency)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-ink">{svc.nameTh}</h3>
                  <p className="mt-0.5 text-xs text-ink-muted">{svc.descriptionTh}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBooking({ serviceId: svc.id })}
                  className="mt-1 rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-accent-text whitespace-nowrap shrink-0 transition-colors hover:border-accent-text cursor-pointer"
                >
                  {lang === 'th' ? 'จองบริการ' : 'Book'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* My Team of Technicians Roster (inspired by Titan Team screenshot) */}
      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-accent-text" />
              <h2 className="font-display text-lg font-semibold text-ink">
                {lang === 'th' ? 'ทีมช่างในเครือข่าย (Team Roster)' : 'Technician Team Roster'}
              </h2>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              {lang === 'th'
                ? 'เปิด/ปิดสถานะพร้อมรับงานของสมาชิกในทีม หรือเพิ่มช่างผู้ช่วยสำหรับงานขนาดใหญ่'
                : 'Manage crew availability, certifications, and add new technicians to your team.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddMember((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-[#10141c] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {lang === 'th' ? 'เพิ่มช่างเข้าทีม' : 'Add Member'}
          </button>
        </div>

        {showAddMember && (
          <div className="mt-4 grid gap-3 rounded-xl border border-hairline bg-canvas p-4 sm:grid-cols-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={lang === 'th' ? 'ชื่อ-นามสกุลช่าง' : 'Full name'}
              className="rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-accent-text focus:outline-none"
            />
            <input
              type="text"
              value={newSpecialty}
              onChange={(e) => setNewSpecialty(e.target.value)}
              placeholder={lang === 'th' ? 'ความเชี่ยวชาญ' : 'Specialty'}
              className="rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-accent-text focus:outline-none"
            />
            <select
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              className="rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-accent-text focus:outline-none"
            >
              {BANGKOK_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAdd}
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-[#10141c] cursor-pointer"
            >
              {lang === 'th' ? 'บันทึกสมาชิก' : 'Save Member'}
            </button>
            {formError && <p className="text-xs text-red-500 sm:col-span-4">{formError}</p>}
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {teamMembers.map((member) => (
            <article
              key={member.id}
              className="flex flex-col justify-between rounded-xl border border-hairline bg-canvas p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onToggleMemberOnline(member.id)}
                    className={`font-medium cursor-pointer ${
                      member.online
                        ? member.onJob
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                        : 'text-ink-muted'
                    }`}
                  >
                    {member.online
                      ? member.onJob
                        ? lang === 'th' ? 'กำลังทำงาน' : 'On job'
                        : lang === 'th' ? 'ออนไลน์' : 'Online'
                      : lang === 'th' ? 'ออฟไลน์' : 'Offline'}
                  </button>
                  <button
                    type="button"
                    aria-label={lang === 'th' ? 'ลบออกจากทีม' : 'Remove'}
                    onClick={() => onRemoveTeamMember(member.id)}
                    className="text-ink-muted hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="mt-2 text-sm font-semibold text-ink">{member.name}</h3>
                <p className="mt-0.5 text-xs text-ink-muted">{member.specialty}</p>

                <div className="mt-3 space-y-1 text-xs text-ink-muted tabular-nums">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{member.area} ({member.distanceKm} กม.)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-ink">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {member.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{member.jobsCompleted} {lang === 'th' ? 'งาน' : 'jobs'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-500">
                    <Award className="h-3.5 w-3.5" />
                    <span>{member.certificates} {lang === 'th' ? 'ใบรับรอง' : 'certs'}</span>
                    <span aria-hidden="true" className="text-ink-muted">·</span>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>KYC</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleMemberOnline(member.id)}
                className="mt-4 w-full rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent-text cursor-pointer"
              >
                {member.online
                  ? lang === 'th' ? 'สลับเป็นออฟไลน์' : 'Set Offline'
                  : lang === 'th' ? 'สลับเป็นออนไลน์' : 'Set Online'}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
