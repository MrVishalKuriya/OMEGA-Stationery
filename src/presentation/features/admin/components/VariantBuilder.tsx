import React from 'react';
import { Plus, Trash2, Layers, Zap } from 'lucide-react';
import type { ProductVariantOption, StockStatus } from '@/types/store';

export interface VariantBuilderProps {
  variants: ProductVariantOption[];
  onChange: (next: ProductVariantOption[]) => void;
  baseSku?: string;
  basePrice?: number;
  baseWholesalePrice?: number;
}

const COUNTER_BOOK_PRESETS: { label: string; quire: string; pageCount: string; priceMult: number }[] = [
  { label: 'Q1 (96 Pages)', quire: '1 Quire', pageCount: '96 Pages', priceMult: 0.65 },
  { label: 'Q2 (192 Pages)', quire: '2 Quire', pageCount: '192 Pages', priceMult: 1 },
  { label: 'Q3 (288 Pages)', quire: '3 Quire', pageCount: '288 Pages', priceMult: 1.3 },
  { label: 'Q4 (384 Pages)', quire: '4 Quire', pageCount: '384 Pages', priceMult: 1.6 },
];

export const VariantBuilder: React.FC<VariantBuilderProps> = ({
  variants,
  onChange,
  baseSku = 'OMG-SKU',
  basePrice = 50000,
  baseWholesalePrice = 38000,
}) => {
  const addVariant = () => {
    const idx = variants.length + 1;
    onChange([
      ...variants,
      {
        id: `var-${Date.now()}-${idx}`,
        label: '',
        price: Math.max(100, Math.round(basePrice || 0)),
        wholesalePrice: Math.max(100, Math.round(baseWholesalePrice || 0)),
        sku: `${baseSku}-V${idx}`,
        stockStatus: 'In Stock',
      },
    ]);
  };

  const applyCounterBookPresets = () => {
    const cleanSku = (baseSku || 'OMG-CB').replace(/[^A-Za-z0-9-]/g, '');
    const p = Math.max(1000, Math.round(basePrice || 56000));
    const w = Math.max(500, Math.round(baseWholesalePrice || 38000));
    onChange(
      COUNTER_BOOK_PRESETS.map((preset, i) => ({
        id: `var-q${i + 1}-${Date.now()}`,
        label: preset.label,
        quire: preset.quire,
        pageCount: preset.pageCount,
        price: Math.round((p * preset.priceMult) / 500) * 500,
        wholesalePrice: Math.round((w * preset.priceMult) / 500) * 500,
        sku: `${cleanSku}-Q${i + 1}`,
        stockStatus: 'In Stock' as StockStatus,
      }))
    );
  };

  const updateVariant = (id: string, patch: Partial<ProductVariantOption>) => {
    onChange(variants.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  };

  const removeVariant = (id: string) => {
    onChange(variants.filter((v) => v.id !== id));
  };

  return (
    <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#dc2626]" />
          <p className="text-xs font-bold text-[#111113]">
            Product Variants (Q1 / Q2 / Q3 / Q4, Sizes, Packs)
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={applyCounterBookPresets}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-[11px] font-bold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <Zap className="w-3 h-3 text-amber-600" />
            Q1–Q4 Preset
          </button>
          <button
            type="button"
            onClick={addVariant}
            className="px-2.5 py-1.5 rounded-lg bg-[#111113] hover:bg-black text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Add Variant
          </button>
        </div>
      </div>

      {variants.length === 0 ? (
        <p className="text-[11px] text-stone-400 italic py-1">
          No variants added. Single-SKU product, or add Q1/Q2/Q3/Q4 sizes with separate prices.
        </p>
      ) : (
        <div className="space-y-2">
          {variants.map((v) => (
            <div
              key={v.id}
              className="p-2.5 rounded-xl bg-white border border-stone-200 grid grid-cols-2 sm:grid-cols-12 gap-2 items-center"
            >
              <input
                type="text"
                value={v.label}
                onChange={(e) => updateVariant(v.id, { label: e.target.value })}
                placeholder="Label (e.g. Q2 192P)"
                className="col-span-2 sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs font-semibold focus:border-[#dc2626] focus:outline-none"
              />
              <input
                type="text"
                value={v.sku || ''}
                onChange={(e) => updateVariant(v.id, { sku: e.target.value.toUpperCase() })}
                placeholder="SKU"
                className="col-span-1 sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-[11px] font-mono focus:border-[#dc2626] focus:outline-none"
              />
              <input
                type="number"
                min="0"
                value={v.price}
                onChange={(e) => updateVariant(v.id, { price: Number(e.target.value) || 0 })}
                placeholder="Retail"
                title="Retail price (TZS)"
                className="col-span-1 sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs font-mono font-bold focus:border-[#dc2626] focus:outline-none"
              />
              <input
                type="number"
                min="0"
                value={v.wholesalePrice}
                onChange={(e) =>
                  updateVariant(v.id, { wholesalePrice: Number(e.target.value) || 0 })
                }
                placeholder="Wholesale"
                title="Wholesale price (TZS)"
                className="col-span-1 sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-xs font-mono text-emerald-700 font-bold focus:border-[#dc2626] focus:outline-none"
              />
              <select
                value={v.stockStatus || 'In Stock'}
                onChange={(e) =>
                  updateVariant(v.id, { stockStatus: e.target.value as StockStatus })
                }
                className="col-span-1 sm:col-span-2 px-2 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-[11px] font-semibold focus:border-[#dc2626] focus:outline-none"
              >
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out</option>
              </select>
              <button
                type="button"
                onClick={() => removeVariant(v.id)}
                className="col-span-2 sm:col-span-1 p-1.5 rounded-lg hover:bg-red-50 text-red-500 flex items-center justify-center cursor-pointer"
                aria-label="Remove variant"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
