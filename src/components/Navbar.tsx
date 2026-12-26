import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onOpenBooking: () => void;
}

const NAV_LINKS = [
  { href: '#reminders', label: 'แจ้งเตือนซ่อม' },
  { href: '#ai-analyzer', label: 'วิเคราะห์ AI' },
  { href: '#wallet', label: '4 ระบบ' },
  { href: '#tracking', label: 'ติดตามงาน' },
  { href: '#roadmap', label: 'แผน 7 ระยะ' },
] as const;

export default function Navbar({ onOpenBooking }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#293342]/80 bg-[#10141c]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          className="font-display text-xl font-bold tracking-tight text-[#f4f7fa] whitespace-nowrap shrink-0 transition-colors hover:text-[#c7f36b]"
        >
          FIXGO
        </a>

        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#98a6b8]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#f4f7fa]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#c7f36b] px-4 py-2 text-sm font-semibold text-[#10141c] whitespace-nowrap shrink-0 transition-colors hover:bg-[#b6e655] cursor-pointer"
          >
            เรียกช่าง
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#293342] text-[#f4f7fa] md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#293342] bg-[#171e28] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="เมนูมือถือ">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#f4f7fa] transition-colors hover:bg-[#202936]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenBooking();
              }}
              className="mt-2 w-full rounded-lg bg-[#c7f36b] px-4 py-2.5 text-sm font-semibold text-[#10141c] cursor-pointer"
            >
              เรียกช่าง
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
