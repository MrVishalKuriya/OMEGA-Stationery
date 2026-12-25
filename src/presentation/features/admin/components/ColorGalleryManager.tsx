import React, { useState } from 'react';
import { Plus, Trash2, Palette, ImageIcon, Check } from 'lucide-react';
import type { ProductColorOption } from '@/types/store';

export interface ColorGalleryManagerProps {
  colors: ProductColorOption[];
  onChange: (next: ProductColorOption[]) => void;
  mainImage?: string;
}

const PRESET_COLORS: { name: string; hex: string }[] = [
  { name: 'Black', hex: '#111113' },
  { name: 'Navy Blue', hex: '#1E3A8A' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Green', hex: '#15803D' },
  { name: 'Maroon', hex: '#7F1D1D' },
  { name: 'Pink', hex: '#DB2777' },
  { name: 'Yellow', hex: '#CA8A04' },
  { name: 'Purple', hex: '#7C3AED' },
  { name: 'Kraft Brown', hex: '#92400E' },
  { name: 'Assorted', hex: '#64748B' },
];

export const ColorGalleryManager: React.FC<ColorGalleryManagerProps> = ({
  colors,
  onChange,
  mainImage,
}) => {
  const [customName, setCustomName] = useState('');
  const [customHex, setCustomHex] = useState('#2563EB');

  const togglePreset = (preset: { name: string; hex: string }) => {
    const exists = colors.some((c) => c.name.toLowerCase() === preset.name.toLowerCase());
    if (exists) {
      onChange(colors.filter((c) => c.name.toLowerCase() !== preset.name.toLowerCase()));
    } else {
      onChange([...colors, { name: preset.name, hex: preset.hex, image: '' }]);
    }
  };

  const addCustomColor = () => {
    const name = customName.trim();
    if (!name) return;
    if (colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) return;
    onChange([...colors, { name, hex: customHex, image: '' }]);
    setCustomName('');
  };

  const updateColorImage = (idx: number, image: string) => {
    onChange(colors.map((c, i) => (i === idx ? { ...c, image } : c)));
  };

  const removeColor = (idx: number) => {
    onChange(colors.filter((_, i) => i !== idx));
  };

  return (
    <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#dc2626]" />
          <p className="text-xs font-bold text-[#111113]">
            Color Options &amp; Color-Wise Photos
          </p>
        </div>
        <span className="text-[11px] font-mono font-bold text-stone-500">
          {colors.length} selected
        </span>
      </div>

      {/* Quick Color Tick Pills */}
      <div className="flex flex-wrap gap-1.5">
        {PRESET_COLORS.map((preset) => {
          const selected = colors.some(
            (c) => c.name.toLowerCase() === preset.name.toLowerCase()
          );
          return (
            <button
              key={preset.name}
              type="button"
              onClick={() => togglePreset(preset)}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                selected
                  ? 'bg-[#111113] border-[#111113] text-white'
                  : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                style={{ backgroundColor: preset.hex }}
              />
              <span>{preset.name}</span>
              {selected && <Check className="w-3 h-3 text-emerald-400" />}
            </button>
          );
        })}
      </div>

      {/* Add Custom Color */}
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={customHex}
          onChange={(e) => setCustomHex(e.target.value)}
          className="w-9 h-8 rounded-lg border border-stone-200 bg-white p-0.5 cursor-pointer shrink-0"
          aria-label="Pick custom color"
        />
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          placeholder="Custom color name (e.g. Sky Blue)"
          className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-xs text-[#111113] focus:border-[#dc2626] focus:outline-none"
        />
        <button
          type="button"
          onClick={addCustomColor}
          className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-[11px] font-bold text-[#111113] inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Plus className="w-3 h-3" />
          Add
        </button>
      </div>

      {/* Per-Color Photo URL Slot */}
      {colors.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {colors.map((c, idx) => (
            <div
              key={`${c.name}-${idx}`}
              className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center gap-2.5"
            >
              <div className="w-11 h-11 rounded-lg bg-stone-100 border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                {c.image || mainImage ? (
                  <img
                    src={c.image || mainImage}
                    alt={c.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-4 h-4 text-stone-300" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-[#111113] inline-flex items-center gap-1.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-stone-300"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeColor(idx)}
                    className="p-0.5 text-stone-400 hover:text-red-600 cursor-pointer"
                    aria-label={`Remove ${c.name}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <input
                  type="text"
                  value={c.image || ''}
                  onChange={(e) => updateColorImage(idx, e.target.value)}
                  placeholder="Color photo URL (optional)"
                  className="w-full px-2 py-1 rounded-md bg-stone-50 border border-stone-200 text-[10px] font-mono text-stone-700 focus:border-[#dc2626] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
