import React, { useState } from 'react';
import { Plus, Trash2, Palette, ImageIcon, Check, UploadCloud, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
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

const getColorImages = (c: ProductColorOption): string[] => {
  if (Array.isArray(c.images) && c.images.length > 0) return c.images;
  return c.image ? [c.image] : [];
};

export const ColorGalleryManager: React.FC<ColorGalleryManagerProps> = ({
  colors,
  onChange,
  mainImage,
}) => {
  const [customName, setCustomName] = useState('');
  const [customHex, setCustomHex] = useState('#2563EB');
  const [urlInputs, setUrlInputs] = useState<Record<number, string>>({});
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  const togglePreset = (preset: { name: string; hex: string }) => {
    const exists = colors.some((c) => c.name.toLowerCase() === preset.name.toLowerCase());
    if (exists) {
      onChange(colors.filter((c) => c.name.toLowerCase() !== preset.name.toLowerCase()));
    } else {
      onChange([...colors, { name: preset.name, hex: preset.hex, image: '', images: [] }]);
    }
  };

  const addCustomColor = () => {
    const name = customName.trim();
    if (!name) return;
    if (colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) return;
    onChange([...colors, { name, hex: customHex, image: '', images: [] }]);
    setCustomName('');
  };

  const setImagesForColor = (idx: number, nextImages: string[]) => {
    onChange(
      colors.map((c, i) =>
        i === idx
          ? {
              ...c,
              images: nextImages,
              image: nextImages[0] || '',
            }
          : c
      )
    );
  };

  const handleUploadColorFiles = async (idx: number, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const color = colors[idx];
    if (!color) return;
    const slug = color.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'color';

    setUploadingIdx(idx);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        if (file.size > 15 * 1024 * 1024) {
          toast.error(`${file.name} is larger than 15MB.`);
          continue;
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `color-variants/${slug}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${safeName}`;
        const { error } = await supabase.storage
          .from('omega-media')
          .upload(path, file, { upsert: true, contentType: file.type });

        if (error) {
          toast.error(`Upload failed for ${file.name}`);
          continue;
        }
        const { data } = supabase.storage.from('omega-media').getPublicUrl(path);
        uploadedUrls.push(data.publicUrl);
      }

      if (uploadedUrls.length > 0) {
        const existing = getColorImages(color);
        setImagesForColor(idx, [...existing, ...uploadedUrls]);
        toast.success(`${uploadedUrls.length} photo(s) uploaded for ${color.name}!`);
      }
    } finally {
      setUploadingIdx(null);
    }
  };

  const addColorImageUrl = (idx: number) => {
    const raw = (urlInputs[idx] || '').trim();
    if (!raw) return;
    const color = colors[idx];
    if (!color) return;
    const existing = getColorImages(color);
    if (!existing.includes(raw)) {
      setImagesForColor(idx, [...existing, raw]);
    }
    setUrlInputs((prev) => ({ ...prev, [idx]: '' }));
  };

  const removeColorImage = (colorIdx: number, imgIdx: number) => {
    const color = colors[colorIdx];
    if (!color) return;
    const existing = getColorImages(color);
    setImagesForColor(
      colorIdx,
      existing.filter((_, i) => i !== imgIdx)
    );
  };

  const removeColor = (idx: number) => {
    onChange(colors.filter((_, i) => i !== idx));
  };

  return (
    <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200 space-y-3.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#dc2626]" />
          <p className="text-xs font-bold text-[#111113]">
            Color Options &amp; Multi-Photo Upload (2+ Photos Per Color)
          </p>
        </div>
        <span className="text-[11px] font-mono font-bold text-stone-500">
          {colors.length} color(s)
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

      {/* Per-Color Multi-Image Upload Cards */}
      {colors.length > 0 && (
        <div className="grid grid-cols-1 gap-3 pt-1">
          {colors.map((c, idx) => {
            const colorImgs = getColorImages(c);
            const isUploading = uploadingIdx === idx;
            return (
              <div
                key={`${c.name}-${idx}`}
                className="p-3 rounded-xl bg-white border border-stone-200 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#111113] inline-flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-stone-300"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                    <span className="text-[10px] font-mono text-stone-500 font-semibold">
                      ({colorImgs.length} photo{colorImgs.length === 1 ? '' : 's'})
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <label className="px-2.5 py-1 rounded-lg bg-[#111113] hover:bg-[#dc2626] text-white text-[10.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                      {isUploading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <UploadCloud className="w-3 h-3" />
                      )}
                      <span>{isUploading ? 'Uploading...' : 'Upload Photos (2+)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={isUploading}
                        onChange={(e) => {
                          handleUploadColorFiles(idx, e.target.files);
                          e.currentTarget.value = '';
                        }}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => removeColor(idx)}
                      className="p-1 text-stone-400 hover:text-red-600 cursor-pointer rounded-md hover:bg-red-50"
                      aria-label={`Remove ${c.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Uploaded Thumbnails Strip */}
                <div className="flex flex-wrap items-center gap-2">
                  {colorImgs.length > 0 ? (
                    colorImgs.map((imgUrl, imgIdx) => (
                      <div
                        key={`${imgUrl}-${imgIdx}`}
                        className="relative w-14 h-14 rounded-lg bg-white border border-stone-200 overflow-hidden shrink-0 group/thumb"
                      >
                        <img
                          src={imgUrl}
                          alt={`${c.name} ${imgIdx + 1}`}
                          className="w-full h-full object-contain p-0.5"
                        />
                        {imgIdx === 0 && (
                          <span className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[8px] font-mono text-center py-0.5 leading-none">
                            MAIN
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeColorImage(idx, imgIdx)}
                          aria-label="Remove photo"
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-stone-50 border border-dashed border-stone-300 flex items-center justify-center shrink-0">
                      {mainImage ? (
                        <img
                          src={mainImage}
                          alt={c.name}
                          className="w-full h-full object-contain p-0.5 opacity-40"
                        />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-stone-300" />
                      )}
                    </div>
                  )}
                </div>

                {/* Optional Paste Image URL Input */}
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={urlInputs[idx] || ''}
                    onChange={(e) => setUrlInputs((prev) => ({ ...prev, [idx]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addColorImageUrl(idx);
                      }
                    }}
                    placeholder="Or paste photo URL & press Add"
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-stone-50 border border-stone-200 text-[10.5px] font-mono text-stone-700 focus:border-[#dc2626] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => addColorImageUrl(idx)}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-[10.5px] font-bold text-[#111113] cursor-pointer shrink-0"
                  >
                    + Add URL
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
