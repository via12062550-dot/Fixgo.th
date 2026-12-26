import { AlertTriangle, ArrowRight, Bell, CheckCircle2, Info, X } from 'lucide-react';
import type { AppNotification, AppView, UiLang } from '../types/fixgo';

interface NotificationsDrawerProps {
  isOpen: boolean;
  lang: UiLang;
  notifications: AppNotification[];
  onClose: () => void;
  onSelectNotification: (view: AppView) => void;
}

export default function NotificationsDrawer({
  isOpen,
  lang,
  notifications,
  onClose,
  onSelectNotification,
}: NotificationsDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-md flex-col border-l border-hairline bg-surface">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-accent-text" />
            <h2 className="text-base font-semibold text-ink">
              {lang === 'th' ? 'การแจ้งเตือนระบบ' : 'Notifications'}
            </h2>
            <span className="text-xs text-ink-muted tabular-nums">({notifications.length})</span>
          </div>
          <button
            type="button"
            aria-label={lang === 'th' ? 'ปิด' : 'Close'}
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-raised hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-hairline">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="mt-3 text-sm font-medium text-ink">
                {lang === 'th' ? 'ไม่มีรายการแจ้งเตือนค้างอยู่' : 'All caught up'}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {lang === 'th'
                  ? 'งานซ่อม รอบแจ้งเตือน และคำขอทั้งหมดเป็นปัจจุบันแล้ว'
                  : 'All bookings, reminders, and stock alerts are up to date.'}
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const Icon =
                item.severity === 'urgent'
                  ? AlertTriangle
                  : item.severity === 'warning'
                    ? Info
                    : CheckCircle2;
              const toneClass =
                item.severity === 'urgent'
                  ? 'text-red-500'
                  : item.severity === 'warning'
                    ? 'text-amber-500'
                    : 'text-emerald-500';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNotification(item.targetView);
                    onClose();
                  }}
                  className="flex w-full items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-surface-raised cursor-pointer"
                >
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${toneClass}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-ink">{item.title}</span>
                      <span className="shrink-0 text-[11px] text-ink-muted tabular-nums">
                        {item.timeLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.detail}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent-text">
                      {lang === 'th' ? 'เปิดดูรายการ' : 'Open view'}
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
