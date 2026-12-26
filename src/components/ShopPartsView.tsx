import { useMemo, useState } from 'react';
import { AlertTriangle, Minus, Package, Plus, Search, Upload } from 'lucide-react';
import { FIXGO_IMAGES, formatMoney } from '../data/fixgoData';
import type { CurrencyCode, ShopPartItem, UiLang } from '../types/fixgo';
import type { CustomCovers } from '../utils/storage';
import ImageWithFallback from './ImageWithFallback';

interface ShopPartsViewProps {
  lang: UiLang;
  currency: CurrencyCode;
  parts: ShopPartItem[];
  customCovers: CustomCovers;
  onUpdateStock: (id: string, delta: number) => void;
  onAddPart: (part: ShopPartItem) => void;
  onUpdateCover: (file: File) => void;
}

export default function ShopPartsView({
  lang,
  currency,
  parts,
  customCovers,
  onUpdateStock,
  onAddPart,
  onUpdateCover,
}: ShopPartsViewProps) {
  const [query, setQuery] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('แอร์');
  const [priceThb, setPriceThb] = useState('450');
  const [stock, setStock] = useState('10');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parts.filter((p) => {
      const matchLow = !onlyLow || p.stock <= 5;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchLow && matchQ;
    });
  }, [parts, query, onlyLow]);

  const lowCount = parts.filter((p) => p.stock <= 5).length;
  const totalValue = parts.reduce((sum, p) => sum + p.stock * p.priceThb, 0);

  const handleAddPart = () => {
    if (!name.trim()) return;
    const qty = Math.max(0, Number(stock) || 0);
    onAddPart({
      id: `part-${Date.now()}`,
      sku: sku.trim().toUpperCase() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      category: category.trim() || 'ทั่วไป',
      stock: qty,
      priceThb: Math.max(1, Number(priceThb) || 100),
      status: qty <= 5 ? 'low_stock' : 'in_stock',
    });
    setName('');
    setSku('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* Storefront Cover Banner */}
      <section className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        <div className="relative h-44 w-full sm:h-52">
          <ImageWithFallback
            src={customCovers.shop || FIXGO_IMAGES.coverShop}
            alt="รูปหน้าปกหน้าร้านค้าอะไหล่ FIXGO Shop"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 text-white">
            <div>
              <p className="text-xs font-medium text-[#c7f36b]">FIXGO Shop</p>
              <h1 className="font-display mt-1 text-2xl font-bold">
                {lang === 'th' ? 'จัดการสต็อกอะไหล่แท้และคำสั่งซื้อร้านค้า' : 'Spare Parts Inventory'}
              </h1>
            </div>
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-black/55 px-3 py-2 text-xs font-medium text-white backdrop-blur hover:bg-black/75 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{lang === 'th' ? 'เปลี่ยนรูปหน้าร้าน' : 'Update Storefront'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUpdateCover(file);
                }}
              />
            </label>
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5">
          <div className="text-xs text-ink-muted">{lang === 'th' ? 'รายการสินค้า' : 'SKUs'}</div>
          <div className="font-display mt-1 text-2xl font-bold text-ink tabular-nums">{parts.length}</div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5">
          <div className="text-xs text-ink-muted">{lang === 'th' ? 'ใกล้หมด (<=5)' : 'Low Stock'}</div>
          <div className={`font-display mt-1 text-2xl font-bold tabular-nums ${lowCount > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {lowCount}
          </div>
        </div>
        <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5">
          <div className="text-xs text-ink-muted">{lang === 'th' ? 'มูลค่าสต็อก' : 'Stock Value'}</div>
          <div className="font-display mt-1 text-2xl font-bold text-ink tabular-nums">
            {formatMoney(totalValue, currency)}
          </div>
        </div>
      </div>

      {/* Parts Table Card */}
      <section className="rounded-2xl border border-hairline bg-surface p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'th' ? 'ค้นหาชื่ออะไหล่ / SKU...' : 'Search part or SKU...'}
                className="w-56 rounded-lg border border-hairline bg-canvas py-2 pr-3 pl-9 text-xs text-ink focus:border-accent-text focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyLow((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                onlyLow
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-500'
                  : 'border-hairline bg-canvas text-ink-muted hover:text-ink'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {lang === 'th' ? 'เฉพาะใกล้หมด' : 'Low Stock Only'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-[#10141c] whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {lang === 'th' ? 'เพิ่มอะไหล่ใหม่' : 'Add Part'}
          </button>
        </div>

        {showAdd && (
          <div className="mt-4 grid gap-3 rounded-xl border border-hairline bg-canvas p-4 sm:grid-cols-6">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'th' ? 'ชื่ออะไหล่' : 'Part name'}
              className="rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink sm:col-span-2"
            />
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="SKU"
              className="rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink"
            />
            <input
              type="number"
              min={1}
              value={priceThb}
              onChange={(e) => setPriceThb(e.target.value)}
              placeholder="ราคา (฿)"
              className="rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink tabular-nums"
            />
            <input
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="จำนวน"
              className="rounded-lg border border-hairline bg-surface px-3 py-2 text-xs text-ink tabular-nums"
            />
            <button
              type="button"
              onClick={handleAddPart}
              className="rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-[#10141c] cursor-pointer"
            >
              {lang === 'th' ? 'บันทึก' : 'Save'}
            </button>
          </div>
        )}

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead>
              <tr className="border-b border-hairline text-ink-muted">
                <th className="py-3 pr-4 font-medium">SKU</th>
                <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'ชื่ออะไหล่' : 'Item'}</th>
                <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'หมวด' : 'Category'}</th>
                <th className="py-3 pr-4 font-medium text-right">{lang === 'th' ? 'ราคา/ชิ้น' : 'Unit Price'}</th>
                <th className="py-3 pr-4 font-medium">{lang === 'th' ? 'สถานะ' : 'Status'}</th>
                <th className="py-3 text-right font-medium">{lang === 'th' ? 'คงเหลือ' : 'Stock'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-ink-muted">
                    <Package className="mx-auto mb-2 h-6 w-6 opacity-60" />
                    {lang === 'th' ? 'ไม่พบรายการอะไหล่' : 'No matching spare parts.'}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const isLow = item.stock <= 5;
                  return (
                    <tr key={item.id} className="hover:bg-surface-raised/60">
                      <td className="py-3.5 pr-4 font-mono text-ink-muted">{item.sku}</td>
                      <td className="py-3.5 pr-4 font-medium text-ink">{item.name}</td>
                      <td className="py-3.5 pr-4 text-ink-muted">{item.category}</td>
                      <td className="py-3.5 pr-4 text-right font-medium text-ink tabular-nums">
                        {formatMoney(item.priceThb, currency)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={isLow ? 'font-medium text-amber-500' : 'text-emerald-500'}>
                          {isLow
                            ? lang === 'th' ? 'ใกล้หมด' : 'Low stock'
                            : lang === 'th' ? 'พร้อมส่ง' : 'In stock'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="ลดสต็อก"
                            onClick={() => onUpdateStock(item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-canvas text-ink hover:border-accent-text cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center font-semibold text-ink tabular-nums">
                            {item.stock}
                          </span>
                          <button
                            type="button"
                            aria-label="เพิ่มสต็อก"
                            onClick={() => onUpdateStock(item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-canvas text-ink hover:border-accent-text cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
