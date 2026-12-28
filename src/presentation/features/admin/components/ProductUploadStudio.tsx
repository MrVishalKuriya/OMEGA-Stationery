import React, { useMemo, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  Upload,
  Crop,
  RefreshCw,
  X,
  Sparkles,
  Package,
  DollarSign,
  Layers,
  Tag,
  Monitor,
  Smartphone,
  Truck,
  Star,
  Flame,
  Trash2,
  ImageIcon,
  Wand2,
  ShieldCheck,
  ClipboardCheck,
  Plus,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ColorGalleryManager } from './ColorGalleryManager';
import { VariantBuilder } from './VariantBuilder';
import type { ProductColorOption } from '@/types/store';
import type { ProductCategory, StockStatus, ProductVariantOption } from '@/types/store';

export interface ProductStudioFormState {
  name: string;
  category: ProductCategory;
  customCategory: string;
  variantGroup: string;
  variants: ProductVariantOption[];
  sku: string;
  barcode: string;
  price: string;
  discountPrice: string;
  wholesalePrice: string;
  wholesaleMinQty: string;
  packaging: string;
  quire: string;
  pageCount: string;
  rulingType: string;
  paperQuality: string;
  bindingType: string;
  dispatchTime: string;
  stockStatus: StockStatus;
  stockQuantity: string;
  image: string;
  description: string;
  featured: boolean;
  bestSeller: boolean;
  freeDelivery: boolean;
  imageFit: 'cover' | 'contain';
  imageBackground: string;
}

export interface ProductUploadStudioProps {
  mode: 'add' | 'edit' | 'clone';
  form: ProductStudioFormState;
  setForm: React.Dispatch<React.SetStateAction<ProductStudioFormState>>;
  categories: readonly string[];
  isSaving: boolean;
  isUploadingImage: boolean;
  isDraggingFile: boolean;
  setIsDraggingFile: (v: boolean) => void;
  uploadSuccessNotice: string | null;
  uploadErrorNotice: string | null;
  clearUploadSuccess: () => void;
  clearUploadError: () => void;
  dbSaveSuccessMessage: string | null;
  formError: string;
  onBack: () => void;
  onSubmit: () => void;
  onSelectFileForEditor: (file: File) => void;
  onDirectUploadFile: (file: File) => void;
  onOpenCurrentInEditor: () => void;
  onImageError?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
  formatPrice?: (amount: number) => string;
  presetImages?: { label: string; url: string }[];
}

const DEFAULT_CATEGORIES: readonly string[] = [
  'Counter Books',
  'Exercise Books',
  'Office Registers',
  'Kraft Bahasha',
  'Manila & Files',
  'Flipcharts & Paper',
  'Shorthand & Notebooks',
  'Stationery Accessories',
];

const WIZARD_STEPS = [
  { id: 1, title: 'Category & Info', subtitle: 'Title, SKU & category', icon: Tag },
  { id: 2, title: 'Product Photos', subtitle: 'Upload & optimize HD', icon: ImageIcon },
  { id: 3, title: 'Pricing & Stock', subtitle: 'TZS prices & MOQ', icon: DollarSign },
  { id: 4, title: 'Specs & Publish', subtitle: 'Details & QC review', icon: ClipboardCheck },
] as const;

const STOCK_OPTIONS: { value: StockStatus; label: string; dot: string; active: string }[] = [
  {
    value: 'In Stock',
    label: 'In Stock',
    dot: 'bg-emerald-500',
    active: 'bg-emerald-50 border-emerald-400 text-emerald-800',
  },
  {
    value: 'Low Stock',
    label: 'Low Stock',
    dot: 'bg-amber-500',
    active: 'bg-amber-50 border-amber-400 text-amber-800',
  },
  {
    value: 'Out of Stock',
    label: 'Out of Stock',
    dot: 'bg-red-500',
    active: 'bg-red-50 border-red-400 text-red-800',
  },
];

const defaultFormatTZS = (n: number) =>
  `TZS ${Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '0'}`;

const generateAutoSku = (name: string, category: string) => {
  const catPrefix =
    (category || 'PRD')
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'PRD';
  const namePart = (name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase())
    .join('');
  const suffix = String(Math.floor(100 + Math.random() * 900));
  return `OMG-${catPrefix}${namePart ? `-${namePart}` : ''}-${suffix}`;
};

export const ProductUploadStudio: React.FC<ProductUploadStudioProps> = ({
  mode,
  form,
  setForm,
  categories,
  isSaving,
  isUploadingImage,
  isDraggingFile,
  setIsDraggingFile,
  uploadSuccessNotice,
  uploadErrorNotice,
  clearUploadSuccess,
  clearUploadError,
  dbSaveSuccessMessage,
  formError,
  onBack,
  onSubmit,
  onSelectFileForEditor,
  onDirectUploadFile,
  onOpenCurrentInEditor,
  onImageError,
  formatPrice = defaultFormatTZS,
  presetImages = [],
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<number>(mode === 'edit' ? 4 : 1);
  const [stepError, setStepError] = useState<string>('');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [vatRate, setVatRate] = useState<'0' | '18'>('18');
  const [vatMode, setVatMode] = useState<'inclusive' | 'exclusive'>('inclusive');
  const [taxCode, setTaxCode] = useState<string>('');
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategorySw, setNewCategorySw] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null);
  const [categoryFeedback, setCategoryFeedback] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);
  const [customAttributes, setCustomAttributes] = useState<{ id: string; key: string; value: string }[]>([]);
  const [colors, setColors] = useState<ProductColorOption[]>([]);

  const categoryList = useMemo(() => {
    const base = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
    return Array.from(new Set([...base, ...customCategories]));
  }, [categories, customCategories]);

  // Load any custom categories saved in Supabase
  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      try {
        const { data } = await supabase
          .from('categories')
          .select('name_en')
          .order('display_order', { ascending: true });
        if (!active || !data) return;
        const names = data.map((c: any) => String(c.name_en || '').trim()).filter(Boolean);
        if (names.length > 0) {
          setCustomCategories((prev) => Array.from(new Set([...prev, ...names])));
        }
      } catch {
        // Ignore offline/RLS errors; default categories remain available
      }
    };
    void loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const handleDeleteCategory = async (catName: string) => {
    const slug = catName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    setDeletingCategory(catName);
    setCategoryFeedback(null);
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .or(`name_en.eq.${catName},slug.eq.${slug}`);
      setCustomCategories((prev) => prev.filter((c) => c !== catName));
      if (form.category === catName) {
        const fallback = categoryList.find((c) => c !== catName) || 'Counter Books';
        setForm((prev) => ({
          ...prev,
          category: fallback as ProductCategory,
          customCategory: '',
        }));
      }
      if (error) {
        setCategoryFeedback({
          type: 'warn',
          text: `Removed "${catName}" from view (Supabase note: ${error.message}).`,
        });
      } else {
        setCategoryFeedback({
          type: 'ok',
          text: `Deleted category "${catName}" from Supabase.`,
        });
      }
    } catch (err: any) {
      setCustomCategories((prev) => prev.filter((c) => c !== catName));
      setCategoryFeedback({
        type: 'warn',
        text: `Removed "${catName}" locally (${err?.message || 'offline'}).`,
      });
    } finally {
      setDeletingCategory(null);
    }
  };

  const handleAddCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      setCategoryFeedback({ type: 'warn', text: 'Enter at least 2 characters for the category name.' });
      return;
    }
    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = `cat-${slug}-${Date.now().toString(36)}`;
    setIsAddingCategory(true);
    setCategoryFeedback(null);
    try {
      const { error } = await supabase.from('categories').upsert(
        {
          id,
          slug: slug || id,
          name_en: trimmed,
          name_sw: newCategorySw.trim() || trimmed,
          display_order: categoryList.length + 1,
        },
        { onConflict: 'slug' }
      );
      setCustomCategories((prev) => Array.from(new Set([...prev, trimmed])));
      setForm((prev) => ({
        ...prev,
        category: trimmed as ProductCategory,
        customCategory: trimmed,
      }));
      setNewCategoryName('');
      setNewCategorySw('');
      setShowAddCategory(false);
      if (error) {
        setCategoryFeedback({
          type: 'warn',
          text: `Selected "${trimmed}" for this product (Supabase sync note: ${error.message}).`,
        });
      } else {
        setCategoryFeedback({
          type: 'ok',
          text: `Added "${trimmed}" to Supabase categories & selected it!`,
        });
      }
    } catch (err: any) {
      setCustomCategories((prev) => Array.from(new Set([...prev, trimmed])));
      setForm((prev) => ({
        ...prev,
        category: trimmed as ProductCategory,
        customCategory: trimmed,
      }));
      setShowAddCategory(false);
      setCategoryFeedback({
        type: 'warn',
        text: `Selected "${trimmed}" locally (offline: ${err?.message || 'network error'}).`,
      });
    } finally {
      setIsAddingCategory(false);
    }
  };

  // Ctrl+S / Cmd+S shortcut to save quickly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!isSaving && !isUploadingImage) onSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSaving, isUploadingImage, onSubmit]);

  const retail = Number(form.price) || 0;
  const offer = Number(form.discountPrice) || 0;
  const wholesale = Number(form.wholesalePrice) || 0;
  const effectiveRetail = offer > 0 && offer < retail ? offer : retail;
  const discountPct =
    retail > 0 && offer > 0 && offer < retail
      ? Math.round(((retail - offer) / retail) * 100)
      : 0;
  const marginPct =
    effectiveRetail > 0 && wholesale > 0
      ? Math.round(((effectiveRetail - wholesale) / effectiveRetail) * 100)
      : 0;
  const vatRateNum = Number(vatRate) || 0;
  const vatAmount =
    vatRateNum === 0
      ? 0
      : vatMode === 'inclusive'
      ? Math.round(effectiveRetail - effectiveRetail / (1 + vatRateNum / 100))
      : Math.round(effectiveRetail * (vatRateNum / 100));
  const customerTotal =
    vatMode === 'exclusive' ? effectiveRetail + vatAmount : effectiveRetail;
  const netRevenueExVat =
    vatMode === 'inclusive' ? effectiveRetail - vatAmount : effectiveRetail;

  const stepCompletion = useMemo(() => {
    const s1 = form.name.trim().length >= 3 && form.sku.trim().length >= 2;
    const s2 = Boolean(form.image && form.image.trim().length > 0);
    const s3 = (Number(form.price) || 0) > 0;
    const s4 = Boolean(form.pageCount.trim() || form.quire.trim() || form.paperQuality.trim());
    return { 1: s1, 2: s2, 3: s3, 4: s4 } as Record<number, boolean>;
  }, [form]);

  const healthChecks = useMemo(() => {
    const items = [
      { label: 'Product Title (3+ chars)', ok: form.name.trim().length >= 3, step: 1 },
      { label: 'SKU Code', ok: form.sku.trim().length >= 2, step: 1 },
      { label: 'Product Photo', ok: Boolean(form.image && form.image.trim().length > 0), step: 2 },
      { label: 'Retail Price (TZS)', ok: (Number(form.price) || 0) > 0, step: 3 },
      { label: 'Description (20+ chars)', ok: form.description.trim().length >= 20, step: 1 },
      {
        label: 'Specifications',
        ok: Boolean(form.pageCount.trim() || form.quire.trim() || form.paperQuality.trim()),
        step: 4,
      },
    ];
    const score = Math.round((items.filter((i) => i.ok).length / items.length) * 100);
    return { items, score };
  }, [form]);

  const scoreBarColor =
    healthChecks.score >= 85
      ? 'bg-emerald-500'
      : healthChecks.score >= 55
      ? 'bg-amber-500'
      : 'bg-[#dc2626]';

  const activeStockOption =
    STOCK_OPTIONS.find((s) => s.value === form.stockStatus) || STOCK_OPTIONS[0];

  const update = <K extends keyof ProductStudioFormState>(
    key: K,
    value: ProductStudioFormState[K]
  ) => {
    setStepError('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validateStep = (step: number): string => {
    if (step === 1) {
      if (form.name.trim().length < 3) {
        return 'Please enter a product title (at least 3 characters) before continuing.';
      }
      if (form.sku.trim().length < 2) {
        return 'Please enter a SKU code (or click Auto-Generate) before continuing.';
      }
    }
    if (step === 2) {
      if (!form.image || !form.image.trim()) {
        return 'Please upload a product photo or choose a preset before continuing.';
      }
    }
    if (step === 3) {
      if ((Number(form.price) || 0) <= 0) {
        return 'Please enter a valid Retail Price greater than 0 TZS.';
      }
      if ((Number(form.wholesalePrice) || 0) <= 0) {
        return 'Please enter a valid Wholesale Price greater than 0 TZS.';
      }
    }
    return '';
  };

  const goToStep = (target: number) => {
    if (target < 1 || target > 4) return;
    if (target <= maxVisitedStep || mode === 'edit') {
      setStepError('');
      setCurrentStep(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNext = () => {
    const err = validateStep(currentStep);
    if (err) {
      setStepError(err);
      return;
    }
    const next = Math.min(4, currentStep + 1);
    setStepError('');
    setMaxVisitedStep((prev) => Math.max(prev, next));
    setCurrentStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setStepError('');
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7F6F3] pb-28 lg:pb-14">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-[#dc2626]" />
              <span className="hidden sm:inline">Inventory</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#111113] text-white">
                  {mode === 'add' ? 'ADD PRODUCT' : mode === 'clone' ? 'CLONE SKU' : 'EDIT PRODUCT'}
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" />
                  Supabase Live Sync
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-sans font-bold tracking-tight text-[#111113] truncate mt-0.5">
                {form.name.trim() || (mode === 'add' ? 'Add New Product Listing' : `SKU: ${form.sku}`)}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden xl:inline text-[11px] font-mono text-stone-400 mr-1">
              Step {currentStep} of 4
            </span>
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-stone-600 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={isSaving || isUploadingImage}
              className="px-4 py-2 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wide inline-flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              {isSaving || isUploadingImage ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>
                {isUploadingImage
                  ? 'Uploading...'
                  : isSaving
                  ? 'Saving...'
                  : mode === 'add'
                  ? 'Publish'
                  : 'Save'}
              </span>
            </button>
          </div>
        </div>

        {/* Flipkart-Style Horizontal Stepper Bar */}
        <div className="border-t border-stone-100 bg-stone-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto scrollbar-none">
            <div className="flex items-center justify-between gap-2 min-w-[600px]">
              {WIZARD_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isDone =
                  stepCompletion[step.id] &&
                  currentStep !== step.id &&
                  (mode === 'edit' || step.id < maxVisitedStep);
                const canClick = step.id <= maxVisitedStep || mode === 'edit';

                return (
                  <React.Fragment key={step.id}>
                    <button
                      type="button"
                      onClick={() => goToStep(step.id)}
                      disabled={!canClick}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left transition-all shrink-0 ${
                        isActive
                          ? 'bg-white border-[#dc2626] shadow-xs ring-2 ring-[#dc2626]/10'
                          : isDone
                          ? 'bg-emerald-50/60 border-emerald-200 hover:bg-emerald-50 cursor-pointer'
                          : canClick
                          ? 'bg-white border-stone-200 hover:border-stone-300 cursor-pointer'
                          : 'bg-transparent border-transparent opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                          isActive
                            ? 'bg-[#dc2626] text-white'
                            : isDone
                            ? 'bg-emerald-500 text-white'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : step.id}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-tight flex items-center gap-1 ${
                            isActive
                              ? 'text-[#111113]'
                              : isDone
                              ? 'text-emerald-800'
                              : 'text-stone-600'
                          }`}
                        >
                          <Icon className="w-3 h-3 opacity-70" />
                          <span>{step.title}</span>
                        </p>
                        <p className="text-[10px] text-stone-500 leading-tight mt-0.5">
                          {step.subtitle}
                        </p>
                      </div>
                    </button>
                    {idx < WIZARD_STEPS.length - 1 && (
                      <div
                        className={`h-0.5 flex-1 rounded-full transition-colors ${
                          step.id < currentStep || stepCompletion[step.id]
                            ? 'bg-emerald-400'
                            : 'bg-stone-200'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-4">
        {/* Global Notifications */}
        {dbSaveSuccessMessage && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs font-bold text-emerald-800 flex items-center gap-2.5 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{dbSaveSuccessMessage}</span>
          </div>
        )}
        {(formError || stepError) && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs font-semibold text-red-700 flex items-center gap-2.5 shadow-2xs">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{stepError || formError}</span>
          </div>
        )}

        {/* 2-Column Wizard Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Active Step Card */}
          <div className="lg:col-span-8 space-y-5">
            {/* ==================== STEP 1: CATEGORY & INFO ==================== */}
            {currentStep === 1 && (
              <section className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden animate-in fade-in duration-150">
                <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-[#dc2626] flex items-center justify-center">
                      <Tag className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#dc2626]">
                        Step 1 of 4
                      </p>
                      <h2 className="text-base font-bold text-[#111113]">
                        Select Category &amp; Product Identity
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label className="text-xs font-bold text-stone-700">
                        Choose Product Category <span className="text-[#dc2626]">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddCategory((v) => !v);
                          setCategoryFeedback(null);
                        }}
                        className="text-[11px] font-bold text-[#dc2626] hover:bg-red-50 px-2.5 py-1 rounded-lg border border-red-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{showAddCategory ? 'Cancel' : 'Add New Category'}</span>
                      </button>
                    </div>

                    {showAddCategory && (
                      <div className="mb-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="New category name (e.g. Art & Craft)"
                            className="w-full px-3 py-2 rounded-lg bg-white border border-stone-200 text-xs text-[#111113] focus:border-[#dc2626] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={newCategorySw}
                            onChange={(e) => setNewCategorySw(e.target.value)}
                            placeholder="Swahili name (optional)"
                            className="w-full px-3 py-2 rounded-lg bg-white border border-stone-200 text-xs text-[#111113] focus:border-[#dc2626] focus:outline-none"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => void handleAddCategory()}
                            disabled={isAddingCategory}
                            className="px-3.5 py-1.5 rounded-lg bg-[#111113] hover:bg-black disabled:opacity-60 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {isAddingCategory ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Check className="w-3 h-3" />
                            )}
                            <span>{isAddingCategory ? 'Saving...' : 'Save to Supabase'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {categoryFeedback && (
                      <div
                        className={`mb-2.5 px-3 py-2 rounded-lg text-[11px] font-semibold border ${
                          categoryFeedback.type === 'ok'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-amber-50 border-amber-200 text-amber-800'
                        }`}
                      >
                        {categoryFeedback.text}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {categoryList.map((cat) => {
                        const active = form.category === cat;
                        const isCustom = customCategories.includes(cat);
                        return (
                          <div
                            key={cat}
                            className={`inline-flex items-center rounded-xl border transition-all overflow-hidden ${
                              active
                                ? 'bg-[#111113] border-[#111113] text-white shadow-xs'
                                : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-400 hover:bg-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  category: cat as ProductCategory,
                                  customCategory: '',
                                }))
                              }
                              className="px-3 py-2 text-xs font-semibold cursor-pointer"
                            >
                              {cat}
                            </button>
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteCategory(cat)}
                                disabled={deletingCategory === cat}
                                title={`Delete category "${cat}"`}
                                aria-label={`Delete category ${cat}`}
                                className={`pr-2 pl-0.5 py-2 cursor-pointer transition-colors ${
                                  active
                                    ? 'text-stone-300 hover:text-red-400'
                                    : 'text-stone-400 hover:text-red-600'
                                }`}
                              >
                                {deletingCategory === cat ? (
                                  <RefreshCw className="w-3 h-3 animate-spin" />
                                ) : (
                                  <X className="w-3 h-3" />
                                )}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Product Title <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => update('name', e.target.value)}
                      placeholder="e.g. OMEGA Counter Book Q2 – 192 Pages Hardcover"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-[#111113] placeholder:text-stone-400 focus:bg-white focus:border-[#dc2626] focus:outline-none transition-colors"
                    />
                    <p className="text-[11px] text-stone-500 mt-1">
                      Include brand, type, size/pages for best customer search results.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-stone-700">
                          Seller SKU Code <span className="text-[#dc2626]">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => update('sku', generateAutoSku(form.name, form.category))}
                          className="text-[11px] font-bold text-[#dc2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Wand2 className="w-3 h-3" />
                          Auto-Generate
                        </button>
                      </div>
                      <input
                        type="text"
                        value={form.sku}
                        onChange={(e) => update('sku', e.target.value.toUpperCase())}
                        placeholder="OMG-COU-Q2-192"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">
                        Barcode / EAN (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.barcode}
                        onChange={(e) => update('barcode', e.target.value)}
                        placeholder="620000000001"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-stone-700">
                        Product Description
                      </label>
                      <span className="text-[11px] font-mono text-stone-400">
                        {form.description.length} / 1000
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      maxLength={1000}
                      value={form.description}
                      onChange={(e) => update('description', e.target.value)}
                      placeholder="Highlight paper GSM, durability, school/office use, and carton packing..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs leading-relaxed text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none resize-y"
                    />
                  </div>
                </div>
              </section>
            )}

            {/* ==================== STEP 2: PRODUCT PHOTOS ==================== */}
            {currentStep === 2 && (
              <section className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden animate-in fade-in duration-150">
                <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-[#dc2626] flex items-center justify-center">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#dc2626]">
                        Step 2 of 4
                      </p>
                      <h2 className="text-base font-bold text-[#111113]">
                        Upload Product Photos
                      </h2>
                    </div>
                  </div>
                  {form.image && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Photo Ready
                    </span>
                  )}
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <input
                    type="file"
                    id="studio-image-editor-input"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onSelectFileForEditor(file);
                      e.currentTarget.value = '';
                    }}
                  />
                  <input
                    type="file"
                    id="studio-image-direct-input"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onDirectUploadFile(file);
                      e.currentTarget.value = '';
                    }}
                  />

                  {/* Photo Quality Tips (Flipkart style) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                    {[
                      'Clean, bright background works best',
                      'Auto-compressed to sharp HD WebP/JPEG',
                      'Keep the product centered in frame',
                    ].map((tip) => (
                      <div
                        key={tip}
                        className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200/80 text-stone-600 flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>

                  {/* Drag & Drop Zone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(true);
                    }}
                    onDragLeave={() => setIsDraggingFile(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) onDirectUploadFile(file);
                    }}
                    className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                      isDraggingFile
                        ? 'border-[#dc2626] bg-red-50/70 scale-[1.01] shadow-md'
                        : 'border-stone-300 bg-stone-50/60 hover:border-[#dc2626]/70 hover:bg-stone-50'
                    }`}
                  >
                    {isUploadingImage ? (
                      <div className="py-5 flex flex-col items-center gap-2.5">
                        <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
                          <RefreshCw className="w-6 h-6 text-[#dc2626] animate-spin" />
                        </div>
                        <p className="text-sm font-bold text-[#111113]">
                          Optimizing &amp; Uploading HD Photo...
                        </p>
                        <p className="text-xs text-stone-500">
                          Compressing cleanly in your browser and syncing live
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-center justify-center">
                          <UploadCloud className="w-7 h-7 text-[#dc2626]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#111113]">
                            Drag &amp; drop product photo here
                          </p>
                          <p className="text-xs text-stone-500 mt-0.5">
                            PNG, JPG, WEBP or SVG · Up to 25MB · Instant HD optimization
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                          <label
                            htmlFor="studio-image-direct-input"
                            className="px-4 py-2.5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Quick Upload Photo</span>
                          </label>
                          <label
                            htmlFor="studio-image-editor-input"
                            className="px-4 py-2.5 rounded-xl bg-[#111113] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95"
                          >
                            <Crop className="w-3.5 h-3.5 text-[#dc2626]" />
                            <span>Upload &amp; Crop in Studio</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  {uploadSuccessNotice && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 min-w-0 truncate">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="truncate">{uploadSuccessNotice}</span>
                      </span>
                      <button
                        type="button"
                        onClick={clearUploadSuccess}
                        className="p-1 rounded-lg hover:bg-emerald-100 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {uploadErrorNotice && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 min-w-0">
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                        <span>{uploadErrorNotice}</span>
                      </span>
                      <button
                        type="button"
                        onClick={clearUploadError}
                        className="p-1 rounded-lg hover:bg-red-100 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Active Image Strip */}
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                    <div className="w-20 h-20 rounded-xl bg-white border border-stone-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {form.image ? (
                        <img
                          src={form.image}
                          alt={form.name || 'Preview'}
                          onError={onImageError}
                          className={`w-full h-full ${
                            form.imageFit === 'contain' ? 'object-contain p-1' : 'object-cover'
                          }`}
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-stone-300" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        {form.image ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Primary Photo Ready
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 border border-stone-200 text-stone-500">
                            <ImageIcon className="w-3.5 h-3.5" />
                            No primary photo uploaded yet
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 text-[11px] font-bold">
                          {(['cover', 'contain'] as const).map((fit) => (
                            <button
                              key={fit}
                              type="button"
                              onClick={() => update('imageFit', fit)}
                              className={`px-2.5 py-1 rounded-md capitalize cursor-pointer transition-colors ${
                                form.imageFit === fit
                                  ? 'bg-[#111113] text-white'
                                  : 'text-stone-600 hover:bg-stone-100'
                              }`}
                            >
                              {fit}
                            </button>
                          ))}
                        </div>
                        {form.image && (
                          <>
                            <button
                              type="button"
                              onClick={onOpenCurrentInEditor}
                              className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:border-stone-400 text-[11px] font-bold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Crop className="w-3 h-3 text-[#dc2626]" />
                              Edit Crop
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                update('image', '');
                                clearUploadSuccess();
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white border border-red-200 hover:bg-red-50 text-[11px] font-bold text-red-600 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Color-Wise Photos & Options */}
                  <ColorGalleryManager
                    colors={colors}
                    onChange={setColors}
                    mainImage={form.image}
                  />

                  {/* Q1 / Q2 / Q3 / Q4 Variant Builder */}
                  <VariantBuilder
                    variants={form.variants || []}
                    onChange={(next) => update('variants', next)}
                    baseSku={form.sku || 'OMG-SKU'}
                    basePrice={Number(form.price) || 56000}
                    baseWholesalePrice={Number(form.wholesalePrice) || 38000}
                  />

                  {/* Factory Presets */}
                  {presetImages.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                        Or Pick a Factory Preset
                      </p>
                      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                        {presetImages.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => update('image', preset.url)}
                            title={preset.label}
                            className={`rounded-xl border p-1 bg-white transition-all cursor-pointer ${
                              form.image === preset.url
                                ? 'border-[#dc2626] ring-2 ring-[#dc2626]/20'
                                : 'border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-full aspect-square rounded-lg object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ==================== STEP 3: PRICING & STOCK ==================== */}
            {currentStep === 3 && (
              <section className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden animate-in fade-in duration-150">
                <div className="px-5 py-4 border-b border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                        Step 3 of 4
                      </p>
                      <h2 className="text-base font-bold text-[#111113]">
                        Pricing, Discount &amp; Inventory
                      </h2>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {discountPct > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-[11px] font-bold text-[#dc2626]">
                        -{discountPct}% Offer
                      </span>
                    )}
                    {wholesale > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                        {marginPct}% Margin
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">
                        Retail MRP (TZS) <span className="text-[#dc2626]">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.price}
                        onChange={(e) => update('price', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono font-bold text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">
                        Selling / Offer Price (TZS)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.discountPrice}
                        onChange={(e) => update('discountPrice', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono font-bold text-[#dc2626] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">
                        Wholesale Price (TZS) <span className="text-[#dc2626]">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.wholesalePrice}
                        onChange={(e) => update('wholesalePrice', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-mono font-bold text-emerald-700 focus:bg-white focus:border-[#dc2626] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Live Margin Breakdown Card */}
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-stone-500">Customer Pays</p>
                      <p className="text-sm font-black font-mono text-[#111113] mt-0.5">
                        {formatPrice(customerTotal)}
                      </p>
                    </div>
                    <div className="sm:border-l border-stone-200">
                      <p className="text-[10px] font-bold uppercase text-stone-500">
                        VAT ({vatRate}%)
                      </p>
                      <p className="text-sm font-black font-mono text-amber-700 mt-0.5">
                        {vatRateNum > 0 ? formatPrice(vatAmount) : 'Exempt'}
                      </p>
                    </div>
                    <div className="sm:border-l border-stone-200">
                      <p className="text-[10px] font-bold uppercase text-stone-500">Net Ex-VAT</p>
                      <p className="text-sm font-black font-mono text-stone-700 mt-0.5">
                        {formatPrice(netRevenueExVat)}
                      </p>
                    </div>
                    <div className="sm:border-l border-stone-200">
                      <p className="text-[10px] font-bold uppercase text-stone-500">Gross Margin</p>
                      <p className="text-sm font-black font-mono text-emerald-700 mt-0.5">
                        {wholesale > 0 ? `${marginPct}%` : '—'}
                      </p>
                    </div>
                  </div>

                  {/* TRA VAT / Tax Fields */}
                  <div className="p-4 rounded-xl bg-white border border-stone-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#111113]">
                        Tax / TRA VAT Settings
                      </p>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-100 text-stone-600">
                        Preview Calculator
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-stone-600 mb-1">
                          VAT Rate
                        </label>
                        <select
                          value={vatRate}
                          onChange={(e) => setVatRate(e.target.value as '0' | '18')}
                          className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                        >
                          <option value="18">18% Standard VAT</option>
                          <option value="0">0% Exempt / Educational</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-stone-600 mb-1">
                          Price Type
                        </label>
                        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-stone-100 border border-stone-200">
                          {(['inclusive', 'exclusive'] as const).map((modeOpt) => (
                            <button
                              key={modeOpt}
                              type="button"
                              onClick={() => setVatMode(modeOpt)}
                              className={`py-1.5 rounded-lg text-[11px] font-bold capitalize cursor-pointer transition-colors ${
                                vatMode === modeOpt
                                  ? 'bg-[#111113] text-white shadow-2xs'
                                  : 'text-stone-600 hover:text-[#111113]'
                              }`}
                            >
                              {modeOpt}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-stone-600 mb-1">
                          TRA / HSN Code (Optional)
                        </label>
                        <input
                          type="text"
                          value={taxCode}
                          onChange={(e) => setTaxCode(e.target.value.toUpperCase())}
                          placeholder="e.g. 4820.20"
                          className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">
                        Stock Status
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {STOCK_OPTIONS.map((opt) => {
                          const active = form.stockStatus === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => update('stockStatus', opt.value)}
                              className={`py-2.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                active
                                  ? opt.active
                                  : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'
                              }`}
                            >
                              <span className={`w-2 h-2 rounded-full ${opt.dot}`} />
                              <span className="truncate">{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1.5">
                          Stock Quantity
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={form.stockQuantity}
                          onChange={(e) => update('stockQuantity', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono font-bold text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1.5">
                          Wholesale MOQ
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={form.wholesaleMinQty}
                          onChange={(e) => update('wholesaleMinQty', e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-mono font-bold text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ==================== STEP 4: SPECS & REVIEW ==================== */}
            {currentStep === 4 && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <section className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-amber-700">
                        Step 4 of 4
                      </p>
                      <h2 className="text-base font-bold text-[#111113]">
                        Specifications, Badges &amp; Final Review
                      </h2>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    {(() => {
                      const cat = (form.category || '').toLowerCase();
                      const isBook =
                        cat.includes('book') || cat.includes('register') || cat.includes('notepad') || cat.includes('shorthand');
                      const isPaper =
                        cat.includes('paper') || cat.includes('exam') || cat.includes('flipchart');
                      const isEnvelope =
                        cat.includes('envelope') || cat.includes('bahasha');
                      const isFile =
                        cat.includes('file') || cat.includes('folder') || cat.includes('manila');
                      const isMath = cat.includes('math') || cat.includes('geometry');

                      const dynamicFields: {
                        key: 'quire' | 'pageCount' | 'rulingType' | 'paperQuality' | 'bindingType' | 'packaging';
                        label: string;
                        placeholder: string;
                      }[] = isBook
                        ? [
                            { key: 'quire', label: 'Quire / Size', placeholder: 'e.g. 2 Quire' },
                            { key: 'pageCount', label: 'Page Count', placeholder: 'e.g. 192 Pages' },
                            { key: 'rulingType', label: 'Ruling Type', placeholder: 'e.g. Single Line Ruled' },
                            { key: 'paperQuality', label: 'Paper Quality (GSM)', placeholder: 'e.g. 70 GSM Woodfree' },
                            { key: 'bindingType', label: 'Binding', placeholder: 'e.g. Hardcover Smyth-Sewn' },
                            { key: 'packaging', label: 'Packaging', placeholder: 'e.g. 48 Pcs / Box' },
                          ]
                        : isPaper
                        ? [
                            { key: 'quire', label: 'Sheet Size', placeholder: 'e.g. A4 / Foolscap' },
                            { key: 'pageCount', label: 'Sheets per Pack', placeholder: 'e.g. 500 Sheets' },
                            { key: 'rulingType', label: 'Ruling / Finish', placeholder: 'e.g. Ruled / Plain' },
                            { key: 'paperQuality', label: 'Paper GSM', placeholder: 'e.g. 70 GSM' },
                            { key: 'packaging', label: 'Packaging', placeholder: 'e.g. 10 Reams / Box' },
                          ]
                        : isEnvelope
                        ? [
                            { key: 'quire', label: 'Envelope Size', placeholder: 'e.g. A4 / A3 / A5' },
                            { key: 'paperQuality', label: 'Paper GSM', placeholder: 'e.g. 100 GSM Kraft' },
                            { key: 'bindingType', label: 'Seal Type', placeholder: 'e.g. Peel & Seal / Gummed' },
                            { key: 'packaging', label: 'Pack Quantity', placeholder: 'e.g. 50 Pcs / Pack' },
                          ]
                        : isFile
                        ? [
                            { key: 'quire', label: 'File Size', placeholder: 'e.g. A4 / Foolscap' },
                            { key: 'paperQuality', label: 'Material', placeholder: 'e.g. PVC / Heavy Manila' },
                            { key: 'bindingType', label: 'Clip / Mechanism', placeholder: 'e.g. Metal Spring Clip' },
                            { key: 'packaging', label: 'Pack Quantity', placeholder: 'e.g. 25 Pcs / Pack' },
                          ]
                        : isMath
                        ? [
                            { key: 'pageCount', label: 'Pieces in Set', placeholder: 'e.g. 9 Pieces' },
                            { key: 'paperQuality', label: 'Case Material', placeholder: 'e.g. Metal Tin Box' },
                            { key: 'packaging', label: 'Packaging', placeholder: 'e.g. 24 Sets / Carton' },
                          ]
                        : [
                            { key: 'quire', label: 'Size / Dimension', placeholder: 'e.g. Standard / A4' },
                            { key: 'paperQuality', label: 'Material / Grade', placeholder: 'e.g. Plastic / Wood / Metal' },
                            { key: 'bindingType', label: 'Finish / Type', placeholder: 'e.g. Matte / Assorted' },
                            { key: 'packaging', label: 'Pack / Carton Qty', placeholder: 'e.g. 12 Pcs / Box' },
                          ];

                      const profileLabel = isBook
                        ? 'Books & Registers'
                        : isPaper
                        ? 'Paper & Reams'
                        : isEnvelope
                        ? 'Envelopes (Bahasha)'
                        : isFile
                        ? 'Files & Folders'
                        : isMath
                        ? 'Math & Geometry Sets'
                        : 'General Product';

                      return (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                              Fields for: <span className="text-[#111113]">{profileLabel}</span>
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                              Auto-matched to {form.category}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                            {dynamicFields.map((field) => (
                              <div key={field.key}>
                                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                                  {field.label}
                                </label>
                                <input
                                  type="text"
                                  value={form[field.key]}
                                  onChange={(e) => update(field.key, e.target.value)}
                                  placeholder={field.placeholder}
                                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs text-[#111113] focus:bg-white focus:border-[#dc2626] focus:outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Custom Key-Value Attributes (for ANY product type) */}
                    <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#111113]">
                            Custom Key–Value Specifications
                          </p>
                          <p className="text-[11px] text-stone-500">
                            Add any extra detail for any product (e.g. Color: Blue, Weight: 250g, Warranty: 1 Year).
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setCustomAttributes((prev) => [
                              ...prev,
                              { id: `attr-${Date.now()}-${prev.length}`, key: '', value: '' },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#111113] hover:bg-black text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Attribute</span>
                        </button>
                      </div>

                      {customAttributes.length === 0 ? (
                        <p className="text-[11px] text-stone-400 italic py-1">
                          No custom attributes added yet. Click &ldquo;Add Attribute&rdquo; to add any key–value detail.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {customAttributes.map((attr) => (
                            <div
                              key={attr.id}
                              className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center"
                            >
                              <input
                                type="text"
                                value={attr.key}
                                onChange={(e) =>
                                  setCustomAttributes((prev) =>
                                    prev.map((a) =>
                                      a.id === attr.id ? { ...a, key: e.target.value } : a
                                    )
                                  )
                                }
                                placeholder="Attribute name (e.g. Weight)"
                                className="flex-1 px-3 py-2 rounded-lg bg-white border border-stone-200 text-xs text-[#111113] focus:border-[#dc2626] focus:outline-none"
                              />
                              <input
                                type="text"
                                value={attr.value}
                                onChange={(e) =>
                                  setCustomAttributes((prev) =>
                                    prev.map((a) =>
                                      a.id === attr.id ? { ...a, value: e.target.value } : a
                                    )
                                  )
                                }
                                placeholder="Value (e.g. 250g)"
                                className="flex-1 px-3 py-2 rounded-lg bg-white border border-stone-200 text-xs text-[#111113] focus:border-[#dc2626] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setCustomAttributes((prev) =>
                                    prev.filter((a) => a.id !== attr.id)
                                  )
                                }
                                className="px-2.5 py-2 rounded-lg bg-white border border-red-200 hover:bg-red-50 text-red-600 inline-flex items-center justify-center cursor-pointer shrink-0"
                                aria-label="Remove attribute"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Storefront Badges */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-stone-100">
                      {[
                        {
                          key: 'featured' as const,
                          label: 'Featured Product',
                          desc: 'Show on homepage',
                          icon: Star,
                        },
                        {
                          key: 'bestSeller' as const,
                          label: 'Best Seller',
                          desc: 'Highlight badge',
                          icon: Flame,
                        },
                        {
                          key: 'freeDelivery' as const,
                          label: 'Free Delivery',
                          desc: 'Show delivery perk',
                          icon: Truck,
                        },
                      ].map((toggle) => {
                        const Icon = toggle.icon;
                        const active = Boolean(form[toggle.key]);
                        return (
                          <button
                            key={toggle.key}
                            type="button"
                            onClick={() => update(toggle.key, !active)}
                            className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              active
                                ? 'bg-[#111113] border-[#111113] text-white'
                                : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  active ? 'text-amber-400' : 'text-stone-400'
                                }`}
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{toggle.label}</p>
                                <p
                                  className={`text-[10px] truncate ${
                                    active ? 'text-stone-300' : 'text-stone-500'
                                  }`}
                                >
                                  {toggle.desc}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`w-8 h-4.5 rounded-full p-0.5 transition-colors shrink-0 ${
                                active ? 'bg-[#dc2626]' : 'bg-stone-300'
                              }`}
                            >
                              <span
                                className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                                  active ? 'translate-x-3.5' : 'translate-x-0'
                                }`}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Ready to Publish Summary */}
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                      <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                        <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                        Quick Listing Summary
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-emerald-700/80">Category</span>
                          <p className="font-bold text-emerald-950 truncate">{form.category}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-emerald-700/80">SKU</span>
                          <p className="font-mono font-bold text-emerald-950 truncate">{form.sku || '—'}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-emerald-700/80">Selling Price</span>
                          <p className="font-mono font-bold text-emerald-950">{formatPrice(effectiveRetail)}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-emerald-700/80">Stock</span>
                          <p className="font-bold text-emerald-950">
                            {form.stockQuantity} ({form.stockStatus})
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* Guided Footer Navigation (Back / Save & Continue / Publish) */}
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 1}
                className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <span className="text-[11px] font-mono text-stone-400 hidden sm:inline">
                Step {currentStep} / 4
              </span>

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isUploadingImage}
                  className="px-5 py-2.5 rounded-xl bg-[#111113] hover:bg-black disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-[0.98]"
                >
                  <span>Save &amp; Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={isSaving || isUploadingImage}
                  className="px-6 py-2.5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wide inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-[0.98]"
                >
                  {isSaving ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>
                    {isSaving
                      ? 'Saving...'
                      : mode === 'add'
                      ? 'Publish Product'
                      : mode === 'clone'
                      ? 'Save Cloned Variant'
                      : 'Update Product'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: Sticky Live Storefront Preview + Health Meter */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-32">
            {/* Live Preview Card */}
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
                <span className="text-xs font-bold text-[#111113] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#dc2626]" />
                  Live Storefront Preview
                </span>
                <div className="inline-flex rounded-lg border border-stone-200 p-0.5 bg-stone-50">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1 rounded-md cursor-pointer ${
                      previewDevice === 'desktop'
                        ? 'bg-white text-[#111113] shadow-2xs'
                        : 'text-stone-400'
                    }`}
                    aria-label="Desktop preview"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1 rounded-md cursor-pointer ${
                      previewDevice === 'mobile'
                        ? 'bg-white text-[#111113] shadow-2xs'
                        : 'text-stone-400'
                    }`}
                    aria-label="Mobile preview"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 bg-stone-50/70 flex justify-center">
                <div
                  className={`bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden transition-all ${
                    previewDevice === 'mobile' ? 'w-60' : 'w-full'
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
                    {form.image ? (
                      <img
                        src={form.image}
                        alt={form.name || 'Product'}
                        onError={onImageError}
                        className={`w-full h-full ${
                          form.imageFit === 'contain' ? 'object-contain p-3' : 'object-cover'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 gap-1">
                        <Package className="w-8 h-8" />
                        <span className="text-[11px] font-medium">No photo yet</span>
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                      {discountPct > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#dc2626] text-white text-[10px] font-black">
                          -{discountPct}%
                        </span>
                      )}
                      {form.bestSeller && (
                        <span className="px-2 py-0.5 rounded-full bg-[#111113] text-white text-[10px] font-bold">
                          Best Seller
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#dc2626] truncate">
                        {form.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                          activeStockOption.value === 'In Stock'
                            ? 'text-emerald-700'
                            : activeStockOption.value === 'Low Stock'
                            ? 'text-amber-700'
                            : 'text-red-700'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${activeStockOption.dot}`} />
                        {form.stockStatus}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-[#111113] line-clamp-2 min-h-[2rem]">
                      {form.name.trim() || 'Your Product Title Here'}
                    </h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-black font-mono text-[#111113]">
                        {formatPrice(effectiveRetail)}
                      </span>
                      {discountPct > 0 && (
                        <span className="text-[11px] font-mono text-stone-400 line-through">
                          {formatPrice(retail)}
                        </span>
                      )}
                    </div>
                    {form.freeDelivery && (
                      <div className="pt-1 border-t border-stone-100 text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                        <Truck className="w-3 h-3" />
                        <span>Free Delivery Available</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Listing Quality Score (Clickable to jump to step!) */}
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#111113]">Listing Quality Score</span>
                <span className="text-sm font-black font-mono text-[#111113]">
                  {healthChecks.score}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${scoreBarColor}`}
                  style={{ width: `${healthChecks.score}%` }}
                />
              </div>
              <ul className="space-y-1.5 pt-1">
                {healthChecks.items.map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => goToStep(item.step)}
                      className={`w-full text-left text-xs flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-stone-50 cursor-pointer ${
                        item.ok ? 'text-stone-700 font-medium' : 'text-stone-400'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            item.ok ? 'text-emerald-500' : 'text-stone-300'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="text-[10px] font-mono text-stone-400 shrink-0">
                        Step {item.step}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Wizard Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentStep === 1}
          className="px-3 py-2.5 rounded-xl border border-stone-200 disabled:opacity-40 text-stone-700"
          aria-label="Previous step"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        {currentStep < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex-1 py-2.5 rounded-xl bg-[#111113] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <span>Next Step ({currentStep}/4)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSaving || isUploadingImage}
            className="flex-1 py-2.5 rounded-xl bg-[#dc2626] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Publish Product'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
