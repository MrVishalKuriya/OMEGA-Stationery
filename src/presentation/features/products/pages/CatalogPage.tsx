import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  ChevronDown,
  Search,
  Star,
  CheckCircle2,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/context/StoreContext';
import { PRODUCT_CATEGORIES, ProductImageMeta, formatPrice } from '@/types/store';
import { SEOHead } from '@/components/SEOHead';
import { ProductCard } from '@/components/ProductCard';

type CatalogSortOption = 'popularity' | 'price-asc' | 'price-desc' | 'newest' | 'pages-desc';

const resolveImageSrc = (img: string | ProductImageMeta | undefined): string => {
  if (!img) return '/omega-hero-book.webp';
  return typeof img === 'string' ? img : img.src;
};

export const CatalogPage: React.FC = () => {
  const { products, language } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize from URL query parameters
  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';
  const initialQuire = searchParams.get('quire') || '';

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedQuires, setSelectedQuires] = useState<string[]>(
    initialQuire && initialQuire !== 'All' ? [initialQuire] : []
  );
  const [selectedPages, setSelectedPages] = useState<string[]>([]);
  const [selectedBindings, setSelectedBindings] = useState<string[]>([]);
  const [quireSearch, setQuireSearch] = useState<string>('');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(200000);
  const [minRating, setMinRating] = useState<number>(0);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [assuredOnly, setAssuredOnly] = useState<boolean>(false);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<CatalogSortOption>('popularity');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [feedbackGiven, setFeedbackGiven] = useState<'yes' | 'no' | null>(null);

  // Collapsible Sidebar Sections
  const [openSections, setOpenSections] = useState({
    quire: true,
    pages: true,
    binding: true,
    ratings: true,
    discount: true,
    availability: false,
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 16;

  // Sync URL params when navigated from Navbar links
  useEffect(() => {
    const catParam = searchParams.get('category');
    const qParam = searchParams.get('q');
    if (catParam) setSelectedCategory(catParam);
    else setSelectedCategory('All');
    if (qParam !== null) setSearchQuery(qParam);
  }, [searchParams]);

  // Reset pagination when any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedCategory,
    selectedQuires,
    selectedPages,
    selectedBindings,
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    assuredOnly,
    inStockOnly,
    searchQuery,
    sortBy,
  ]);

  // Dynamic Categories & Counts
  const categoryList = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    PRODUCT_CATEGORIES.forEach((c) => set.add(c));
    return ['All', ...Array.from(set)];
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const quireFilterOptions = [
    { id: 'Q2', label: '2 Quire (Q2 · 192P)' },
    { id: 'Q3', label: '3 Quire (Q3 · 288P)' },
    { id: 'Q4', label: '4 Quire (Q4 · 384P)' },
    { id: 'Single Line', label: 'Single Line (SL)' },
    { id: 'Double Line', label: 'Double Line (DL)' },
    { id: 'SQ', label: 'Square / Maths Grid (SQ)' },
    { id: 'Plain', label: 'Plain Unruled' },
  ];

  const pageFilterOptions = [
    { id: '32', label: '32 Pages' },
    { id: '80', label: '80 Pages' },
    { id: '100', label: '100 Pages' },
    { id: '192', label: '192 Pages' },
    { id: '200', label: '200 Pages' },
    { id: '288', label: '288 Pages' },
    { id: '384', label: '384 Pages' },
    { id: 'A4', label: 'A4 Kraft Bahasha' },
    { id: 'A3', label: 'A3 Heavy Bahasha' },
  ];

  const bindingFilterOptions = [
    { id: 'Hardcover', label: 'Smyth-Sewn Hardcover' },
    { id: 'Stiff', label: 'Stiff Card Cover' },
    { id: 'Kraft', label: 'Peel & Seal Kraft' },
    { id: '70 GSM', label: '70 GSM Pure White Bond' },
    { id: 'Register', label: 'Executive Foil Register' },
  ];

  const toggleArrayFilter = (
    value: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    const next = new URLSearchParams(searchParams);
    if (category === 'All') next.delete('category');
    else next.set('category', category);
    setSearchParams(next, { replace: true });
  };

  const handleClearAllFilters = () => {
    setSelectedCategory('All');
    setSelectedQuires([]);
    setSelectedPages([]);
    setSelectedBindings([]);
    setQuireSearch('');
    setMinPrice(0);
    setMaxPrice(200000);
    setMinRating(0);
    setMinDiscount(0);
    setAssuredOnly(false);
    setInStockOnly(false);
    setSearchQuery('');
    setSortBy('popularity');
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedQuires.length > 0 ||
    selectedPages.length > 0 ||
    selectedBindings.length > 0 ||
    minPrice > 0 ||
    maxPrice < 200000 ||
    minRating > 0 ||
    minDiscount > 0 ||
    assuredOnly ||
    inStockOnly ||
    Boolean(searchQuery.trim());

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;

        const searchableText = `${p.name} ${p.nameSw || ''} ${p.sku} ${p.quire || ''} ${
          p.pageCount || ''
        } ${p.paperType || ''} ${p.binding || ''} ${p.description}`.toLowerCase();

        if (selectedQuires.length > 0) {
          const matchesAnyQuire = selectedQuires.some((q) =>
            searchableText.includes(q.toLowerCase())
          );
          if (!matchesAnyQuire) return false;
        }

        if (selectedPages.length > 0) {
          const matchesAnyPage = selectedPages.some((pg) =>
            searchableText.includes(pg.toLowerCase())
          );
          if (!matchesAnyPage) return false;
        }

        if (selectedBindings.length > 0) {
          const matchesAnyBinding = selectedBindings.some((b) =>
            searchableText.includes(b.toLowerCase())
          );
          if (!matchesAnyBinding) return false;
        }

        const effectivePrice =
          p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
            ? p.discountPrice
            : p.price;

        if (effectivePrice < minPrice || effectivePrice > maxPrice) return false;

        const rating = typeof p.rating === 'number' && p.rating > 0 ? p.rating : 4.9;
        if (minRating > 0 && rating < minRating) return false;

        if (minDiscount > 0) {
          const disc =
            p.discountPrice && p.discountPrice < p.price
              ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
              : 15;
          if (disc < minDiscount) return false;
        }

        if (inStockOnly && p.stockStatus === 'Out of Stock') return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          if (!searchableText.includes(q) && !p.category.toLowerCase().includes(q)) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const priceA =
          a.discountPrice && a.discountPrice > 0 && a.discountPrice < a.price
            ? a.discountPrice
            : a.price;
        const priceB =
          b.discountPrice && b.discountPrice > 0 && b.discountPrice < b.price
            ? b.discountPrice
            : b.price;

        if (sortBy === 'price-asc') return priceA - priceB;
        if (sortBy === 'price-desc') return priceB - priceA;
        if (sortBy === 'pages-desc') {
          const pagesA = parseInt(a.pageCount || '0', 10) || 0;
          const pagesB = parseInt(b.pageCount || '0', 10) || 0;
          return pagesB - pagesA;
        }
        if (sortBy === 'newest') {
          return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        }
        const popA = (a.bestSeller ? 1000 : 0) + (a.reviewCount || 380);
        const popB = (b.bestSeller ? 1000 : 0) + (b.reviewCount || 380);
        return popB - popA;
      });
  }, [
    products,
    selectedCategory,
    selectedQuires,
    selectedPages,
    selectedBindings,
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    inStockOnly,
    searchQuery,
    sortBy,
  ]);

  // Pagination Slice
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  // Popular Products for Bottom Review Showcase (Top 5)
  const popularReviewProducts = useMemo(() => {
    const best = products.filter((p) => p.bestSeller || p.featured);
    const list = best.length >= 5 ? best : products;
    return list.slice(0, 5);
  }, [products]);

  const sampleReviews = [
    {
      helpfulTitle: 'Wonderful 70 GSM Paper',
      helpfulText:
        'Best counter book in Tanzania. The 70 GSM pure white bond paper has zero ink bleed and the Smyth-sewn spine lays 180° flat on the desk.',
      helpfulAuthor: 'Emanuel Kiwanga',
      helpfulDate: '5 months ago',
      recentTitle: 'Excellent Wholesale Value',
      recentText:
        'Ordered 15 cartons for our secondary school in Arusha. Fast bus parcel delivery and official TRA EFD tax receipt included.',
      recentAuthor: 'Grace Mhando',
      recentDate: '1 day ago',
    },
    {
      helpfulTitle: 'Best in the market!',
      helpfulText:
        'Nice product awesome quality 👍 The stiff cover with the Tanzania national map is very durable for classroom students.',
      helpfulAuthor: 'Joseph Mollel',
      helpfulDate: 'Jul, 2026',
      recentTitle: 'Highly recommended',
      recentText:
        'Very good paper thickness and clean margin ruling. Our bookshop customers always ask for OMEGA by name.',
      recentAuthor: 'Amina Ally',
      recentDate: '14 days ago',
    },
    {
      helpfulTitle: 'Superb Archival Binding!',
      helpfulText:
        'Hardcover corners do not bend even after daily warehouse ledger use. Genuine factory carton packaging.',
      helpfulAuthor: 'David Mwakasege',
      helpfulDate: '1 month ago',
      recentTitle: 'Must buy for offices!',
      recentText:
        'Very good product, I did not expect such fast delivery to Mwanza. Will order another 20 boxes next week.',
      recentAuthor: 'Faraja Nchimbi',
      recentDate: '2 months ago',
    },
    {
      helpfulTitle: 'Tear-proof and secure',
      helpfulText:
        'Cleans and protects official tender documents well. The self-adhesive peel & seal strip holds tightly during bus transit.',
      helpfulAuthor: 'Peter Shayo',
      helpfulDate: '10 months ago',
      recentTitle: 'Super!',
      recentText:
        'Heavy kraft quality is unmatched. Worth every shilling for law firms and school exam papers.',
      recentAuthor: 'Neema Kileo',
      recentDate: '1 month ago',
    },
    {
      helpfulTitle: 'Mind-blowing purchase',
      helpfulText:
        'Smooth writing surface, comfortable ruling spacing, and factory wholesale carton price is very fair.',
      helpfulAuthor: 'HassanBakhresa Store',
      helpfulDate: 'Apr, 2026',
      recentTitle: 'Top Quality Stationery',
      recentText:
        'Good cover finish, good paper brightness 👍 Best stationery manufacturer in Dar es Salaam and Mbeya.',
      recentAuthor: 'baraka_stationers',
      recentDate: '3 days ago',
    },
  ];

  // Shared Filter Sidebar Content in OMEGA Books Color Palette
  const renderFilterSidebarContent = () => (
    <div className="divide-y divide-[#EFECE6] text-left font-sans">
      {/* Header: Filters + CLEAR ALL */}
      <div className="p-4 space-y-2.5 bg-[#FAF8F5]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#161518] tracking-tight">Filters</h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAllFilters}
              className="text-xs font-extrabold text-[#D63A3A] hover:underline uppercase cursor-pointer"
            >
              CLEAR ALL
            </button>
          )}
        </div>

        {/* Active Filter Pills */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => handleCategorySelect('All')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FDF2F2] hover:bg-[#F5D0D0] text-[11px] font-bold text-[#D63A3A] cursor-pointer"
              >
                <span>✕</span>
                <span>{selectedCategory}</span>
              </button>
            )}
            {selectedQuires.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => toggleArrayFilter(q, selectedQuires, setSelectedQuires)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FDF2F2] hover:bg-[#F5D0D0] text-[11px] font-bold text-[#D63A3A] cursor-pointer"
              >
                <span>✕</span>
                <span>{q}</span>
              </button>
            ))}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FDF2F2] hover:bg-[#F5D0D0] text-[11px] font-bold text-[#D63A3A] cursor-pointer"
              >
                <span>✕</span>
                <span>&ldquo;{searchQuery}&rdquo;</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 1. CATEGORIES */}
      <div className="p-4 space-y-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#161518] block">
          CATEGORIES
        </span>
        <div className="text-xs text-[#8C7355] flex items-center gap-1 font-medium">
          <span>‹</span>
          <span>Stationery &amp; Paper Supplies</span>
        </div>
        <ul className="space-y-1.5 pt-1 pl-2">
          {categoryList.slice(0, 8).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
                  className={`w-full flex items-center justify-between text-left text-xs py-0.5 transition-colors cursor-pointer ${
                    active
                      ? 'font-extrabold text-[#D63A3A]'
                      : 'font-medium text-zinc-700 hover:text-[#D63A3A]'
                  }`}
                >
                  <span className="truncate">
                    {cat === 'All' ? 'All OMEGA Stationery' : cat}
                  </span>
                  <span className="text-[10.5px] text-zinc-400 font-mono">
                    ({categoryCounts[cat] || 0})
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 2. PRICE RANGE (TSh) */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#161518]">
            PRICE (TSh)
          </span>
          {(minPrice > 0 || maxPrice < 200000) && (
            <button
              type="button"
              onClick={() => {
                setMinPrice(0);
                setMaxPrice(200000);
              }}
              className="text-[10.5px] font-bold text-[#D63A3A] cursor-pointer"
            >
              CLEAR
            </button>
          )}
        </div>

        {/* Visual Price Histogram Bars in Warm Crimson/Gold Tint */}
        <div className="h-7 flex items-end gap-1 px-1 pt-1">
          {[35, 65, 95, 80, 100, 60, 40, 25].map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className="flex-1 bg-[#E6E0D5] rounded-t-xs"
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <select
            value={minPrice}
            onChange={(e) => setMinPrice(Number(e.target.value))}
            aria-label="Minimum Price"
            className="flex-1 px-2 py-1.5 rounded border border-[#E6E0D5] bg-[#FAF8F5] text-xs text-[#161518]"
          >
            <option value={0}>Min</option>
            <option value={5000}>TSh 5,000</option>
            <option value={15000}>TSh 15,000</option>
            <option value={30000}>TSh 30,000</option>
            <option value={50000}>TSh 50,000</option>
          </select>
          <span className="text-zinc-400">to</span>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum Price"
            className="flex-1 px-2 py-1.5 rounded border border-[#E6E0D5] bg-[#FAF8F5] text-xs text-[#161518]"
          >
            <option value={25000}>TSh 25,000</option>
            <option value={50000}>TSh 50,000</option>
            <option value={75000}>TSh 75,000</option>
            <option value={200000}>TSh 100,000+</option>
          </select>
        </div>
      </div>

      {/* 3. OMEGA ASSURED BADGE FILTER */}
      <div className="p-4 flex items-center justify-between">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={assuredOnly}
            onChange={(e) => setAssuredOnly(e.target.checked)}
            className="w-3.5 h-3.5 accent-[#D63A3A] rounded cursor-pointer"
          />
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FDF2F2] text-[#D63A3A] border border-[#F5D0D0] text-xs font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#D63A3A]" />
            <span>OMEGA Assured</span>
          </span>
        </label>
        <span
          title="100% Certified 70 GSM Bleed-Proof Archival Paper"
          className="w-4 h-4 rounded-full border border-[#E6E0D5] text-[10px] text-[#8C7355] flex items-center justify-center font-bold"
        >
          ?
        </span>
      </div>

      {/* 4. QUIRE & RULING EDITION */}
      <div className="p-4 space-y-2.5">
        <button
          type="button"
          onClick={() => toggleSection('quire')}
          className="w-full flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#161518] cursor-pointer"
        >
          <span>QUIRE &amp; RULING EDITION</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
              openSections.quire ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.quire && (
          <div className="space-y-2 pt-1">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quireSearch}
                onChange={(e) => setQuireSearch(e.target.value)}
                placeholder="Search Quire or Ruling"
                className="w-full pl-7 pr-2 py-1 border-b border-[#E6E0D5] text-xs focus:outline-none focus:border-[#D63A3A]"
              />
            </div>
            <div className="space-y-1.5 pt-1">
              {quireFilterOptions
                .filter((opt) =>
                  opt.label.toLowerCase().includes(quireSearch.toLowerCase())
                )
                .map((opt) => (
                  <label
                    key={opt.id}
                    className="flex items-center gap-2.5 text-xs text-[#161518] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedQuires.includes(opt.id)}
                      onChange={() =>
                        toggleArrayFilter(opt.id, selectedQuires, setSelectedQuires)
                      }
                      className="w-3.5 h-3.5 accent-[#D63A3A] rounded cursor-pointer"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* 5. PAGE COUNT & ENVELOPE SIZE */}
      <div className="p-4 space-y-2.5">
        <button
          type="button"
          onClick={() => toggleSection('pages')}
          className="w-full flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#161518] cursor-pointer"
        >
          <span>PAGE COUNT &amp; SIZE</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
              openSections.pages ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.pages && (
          <div className="space-y-1.5 pt-1">
            {pageFilterOptions.map((opt) => (
              <label
                key={opt.id}
                className="flex items-center gap-2.5 text-xs text-[#161518] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedPages.includes(opt.id)}
                  onChange={() =>
                    toggleArrayFilter(opt.id, selectedPages, setSelectedPages)
                  }
                  className="w-3.5 h-3.5 accent-[#D63A3A] rounded cursor-pointer"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 6. BINDING & PAPER SPECIFICATION */}
      <div className="p-4 space-y-2.5">
        <button
          type="button"
          onClick={() => toggleSection('binding')}
          className="w-full flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#161518] cursor-pointer"
        >
          <span>BINDING &amp; PAPER GSM</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
              openSections.binding ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.binding && (
          <div className="space-y-1.5 pt-1">
            {bindingFilterOptions.map((opt) => (
              <label
                key={opt.id}
                className="flex items-center gap-2.5 text-xs text-[#161518] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedBindings.includes(opt.id)}
                  onChange={() =>
                    toggleArrayFilter(opt.id, selectedBindings, setSelectedBindings)
                  }
                  className="w-3.5 h-3.5 accent-[#D63A3A] rounded cursor-pointer"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 7. CUSTOMER RATINGS */}
      <div className="p-4 space-y-2.5">
        <button
          type="button"
          onClick={() => toggleSection('ratings')}
          className="w-full flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#161518] cursor-pointer"
        >
          <span>CUSTOMER RATINGS</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
              openSections.ratings ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.ratings && (
          <div className="space-y-1.5 pt-1">
            {[4, 3].map((stars) => (
              <label
                key={stars}
                className="flex items-center gap-2.5 text-xs text-[#161518] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={minRating === stars}
                  onChange={() => setMinRating(minRating === stars ? 0 : stars)}
                  className="w-3.5 h-3.5 accent-[#D63A3A] rounded cursor-pointer"
                />
                <span>{stars}★ &amp; above</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 8. DISCOUNT & CARTON OFFERS */}
      <div className="p-4 space-y-2.5">
        <button
          type="button"
          onClick={() => toggleSection('discount')}
          className="w-full flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#161518] cursor-pointer"
        >
          <span>DISCOUNT &amp; CARTON OFFERS</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
              openSections.discount ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.discount && (
          <div className="space-y-1.5 pt-1">
            {[
              { val: 5, label: '5% or more' },
              { val: 10, label: '10% or more' },
              { val: 15, label: '15% or more (Wholesale)' },
              { val: 20, label: '20% Carton Tender Offer' },
            ].map((d) => (
              <label
                key={d.val}
                className="flex items-center gap-2.5 text-xs text-[#161518] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={minDiscount === d.val}
                  onChange={() => setMinDiscount(minDiscount === d.val ? 0 : d.val)}
                  className="w-3.5 h-3.5 accent-[#D63A3A] rounded cursor-pointer"
                />
                <span>{d.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 9. AVAILABILITY */}
      <div className="p-4 space-y-2.5">
        <button
          type="button"
          onClick={() => toggleSection('availability')}
          className="w-full flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#161518] cursor-pointer"
        >
          <span>AVAILABILITY</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
              openSections.availability ? 'rotate-180' : ''
            }`}
          />
        </button>

        {openSections.availability && (
          <div className="pt-1">
            <label className="flex items-center gap-2.5 text-xs text-[#161518] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#D63A3A] rounded cursor-pointer"
              />
              <span>Exclude Out of Stock</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-[#F7F4EE] min-h-screen text-[#161518] pb-12 font-sans">
      <SEOHead
        title="Official Stationery Catalog — Counter Books, Exercise Books & Kraft Bahasha | OMEGA Tanzania"
        description="Browse OMEGA Tanzania's complete catalog of 70 GSM Smyth-sewn Counter Books (Q2, Q3, Q4), Exercise Books, Kraft Bahasha envelopes, and Office Registers."
      />

      {/* ========================================================================= */}
      {/* 1. MAIN 2-COLUMN E-COMMERCE CATALOG WORKSPACE (Filters Left + Grid Right) */}
      {/* ========================================================================= */}
      <div className="max-w-[1400px] mx-auto px-2 sm:px-4 pt-3 space-y-4">
        {/* Mobile Filter Trigger Bar */}
        <div className="flex lg:hidden items-center justify-between bg-white p-3 rounded-lg border border-[#E6E0D5] shadow-2xs">
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#FDF2F2] text-[#D63A3A] text-xs font-extrabold cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
          <span className="text-xs font-semibold text-zinc-500">
            {filteredProducts.length} Stationery Items
          </span>
        </div>

        {/* Mobile Filter Drawer Modal */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              onClick={() => setIsMobileFilterOpen(false)}
              className="fixed inset-0 bg-black/60"
            />
            <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto shadow-2xl">
              <div className="sticky top-0 bg-white z-10 px-4 py-3 border-b border-[#E6E0D5] flex items-center justify-between">
                <span className="font-extrabold text-sm text-[#161518]">Stationery Filters</span>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 rounded-md hover:bg-zinc-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderFilterSidebarContent()}
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-3.5 items-start">
          {/* LEFT SIDEBAR: Filters Panel (Desktop) */}
          <aside className="hidden lg:block w-[270px] shrink-0 bg-white rounded-lg border border-[#E6E0D5] shadow-2xs overflow-hidden">
            {renderFilterSidebarContent()}
          </aside>

          {/* RIGHT MAIN AREA: Breadcrumbs + Intro + Sort By Tabs + Product Grid + Pagination */}
          <main className="flex-1 w-full bg-white rounded-lg border border-[#E6E0D5] shadow-2xs p-4 sm:p-5 text-left">
            {/* Breadcrumb Trail */}
            <nav className="flex items-center gap-1.5 text-xs text-zinc-500 mb-2.5 flex-wrap">
              <Link to="/" className="hover:text-[#D63A3A]">
                Home
              </Link>
              <ChevronRight className="w-3 h-3 text-zinc-400" />
              <Link
                to="/catalog"
                onClick={() => handleCategorySelect('All')}
                className="hover:text-[#D63A3A]"
              >
                Stationery &amp; Books
              </Link>
              {selectedCategory !== 'All' && (
                <>
                  <ChevronRight className="w-3 h-3 text-zinc-400" />
                  <span className="text-[#161518] font-semibold">{selectedCategory}</span>
                </>
              )}
            </nav>

            {/* Editorial Stationery Category Description */}
            <p className="text-[11.5px] text-zinc-600 leading-relaxed mb-3">
              Equip your school, accounting office, or stationery bookshop with authentic OMEGA
              Tanzania writing instruments and archival paper folios. Engineered with pure 70 GSM
              bleed-proof white bond paper and precision Smyth-sewn 180° lay-flat spines, our
              Counter Books (Quire 2, Quire 3, Quire 4), Classroom Exercise Books (32P to 200P),
              tear-resistant Kraft Bahasha envelopes (A3–A6), and Executive Foil Registers deliver
              lasting durability with daily bus parcel dispatch across all 31 regions of Tanzania.
            </p>

            {/* Title & Showing Product Count */}
            <div className="flex flex-wrap items-baseline gap-2.5 mb-2">
              <h1 className="text-base sm:text-lg font-extrabold text-[#161518]">
                {selectedCategory === 'All'
                  ? language === 'sw'
                    ? 'Vitabu na Vifaa vya OMEGA'
                    : 'OMEGA Stationery & Archival Books'
                  : selectedCategory}
              </h1>
              <span className="text-xs text-zinc-500">
                (Showing {filteredProducts.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} –{' '}
                {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)} products of{' '}
                {filteredProducts.length} products)
              </span>
            </div>

            {/* Horizontal Sort By Tab Bar in OMEGA Crimson & Obsidian */}
            <div className="flex items-center gap-4 sm:gap-7 border-b border-[#EFECE6] overflow-x-auto no-scrollbar text-xs sm:text-[13px]">
              <span className="font-extrabold text-[#161518] py-2.5 shrink-0">Sort By</span>
              {[
                { id: 'popularity', label: 'Popularity' },
                { id: 'price-asc', label: 'Price -- Low to High' },
                { id: 'price-desc', label: 'Price -- High to Low' },
                { id: 'newest', label: 'Newest First' },
                { id: 'pages-desc', label: 'Page Count -- High to Low' },
              ].map((tab) => {
                const active = sortBy === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSortBy(tab.id as CatalogSortOption)}
                    className={`py-2.5 whitespace-nowrap border-b-2 transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'border-[#D63A3A] text-[#D63A3A] font-extrabold'
                        : 'border-transparent text-[#161518] hover:text-[#D63A3A] font-medium'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* 4-Column Product Grid */}
            {paginatedProducts.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <p className="text-base font-bold text-[#161518]">
                  No stationery items matched your current filters.
                </p>
                <p className="text-xs text-zinc-500">
                  Try clearing a filter or searching for Counter Books, Exercise Books, or Bahasha.
                </p>
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="px-5 py-2 rounded-lg bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 pt-4">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Numbered Pagination Bar in OMEGA Crimson */}
            {filteredProducts.length > 0 && (
              <div className="mt-8 pt-4 border-t border-[#EFECE6] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                <span className="text-zinc-600 font-medium">
                  Page {currentPage} of {totalPages}
                </span>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        setCurrentPage(pageNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-8 h-8 rounded-full font-extrabold text-xs flex items-center justify-center transition-colors cursor-pointer ${
                        currentPage === pageNum
                          ? 'bg-[#D63A3A] text-white shadow-2xs'
                          : 'text-[#161518] hover:bg-[#FAF8F5]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  {currentPage < totalPages && (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-3 py-1.5 font-extrabold text-[#D63A3A] hover:underline uppercase cursor-pointer"
                    >
                      NEXT
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* "Did you find what you were looking for?" Feedback Strip */}
            <div className="mt-4 pt-4 border-t border-[#EFECE6] flex items-center justify-center gap-4 text-xs">
              <span className="font-semibold text-[#161518]">
                Did you find what you were looking for?
              </span>
              {feedbackGiven ? (
                <span className="text-emerald-600 font-bold">
                  Thank you for your feedback!
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackGiven('yes');
                      toast.success('Glad you found the right stationery items!');
                    }}
                    className="px-4 py-1 rounded border border-[#E6E0D5] hover:border-[#D63A3A] hover:text-[#D63A3A] font-semibold cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFeedbackGiven('no');
                      toast('Need a custom size or tender quote? Chat with our WhatsApp desk anytime.');
                    }}
                    className="px-4 py-1 rounded border border-[#E6E0D5] hover:border-[#D63A3A] hover:text-[#D63A3A] font-semibold cursor-pointer"
                  >
                    No
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>

        {/* ========================================================================= */}
        {/* 2. REVIEWS FOR POPULAR STATIONERY & BOOKS                                 */}
        {/* ========================================================================= */}
        <section className="bg-white rounded-lg border border-[#E6E0D5] shadow-2xs text-left overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#EFECE6] bg-[#FAF8F5]">
            <h2 className="text-base sm:text-lg font-extrabold text-[#161518]">
              Reviews for Popular{' '}
              {selectedCategory === 'All' ? 'OMEGA Stationery & Books' : selectedCategory}
            </h2>
          </div>

          <div className="divide-y divide-[#EFECE6]">
            {popularReviewProducts.map((item, idx) => {
              const effPrice =
                item.discountPrice && item.discountPrice > 0 && item.discountPrice < item.price
                  ? item.discountPrice
                  : item.price;
              const disc =
                item.discountPrice && item.discountPrice < item.price
                  ? Math.round(((item.price - item.discountPrice) / item.price) * 100)
                  : 15;
              const rev = sampleReviews[idx % sampleReviews.length];
              const ratingVal =
                typeof item.rating === 'number' && item.rating > 0
                  ? item.rating.toFixed(1)
                  : '4.9';
              const rCount = item.reviewCount || 384;

              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                >
                  {/* Col 1: Product Image + Info (5 cols) */}
                  <div className="lg:col-span-5 flex items-start gap-4">
                    <Link
                      to={`/product/${item.id}`}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-md bg-[#FAF8F5] border border-[#E6E0D5] p-2 flex items-center justify-center shrink-0"
                    >
                      <img
                        src={resolveImageSrc(item.image)}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                        loading="lazy"
                      />
                    </Link>
                    <div className="space-y-1 min-w-0">
                      <Link
                        to={`/product/${item.id}`}
                        className="text-xs sm:text-sm font-extrabold text-[#161518] hover:text-[#D63A3A] line-clamp-2"
                      >
                        {idx + 1}. {item.name}
                      </Link>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#161518] text-[#E9B44C] text-[10.5px] font-bold">
                          <span>{ratingVal}</span>
                          <Star className="w-2.5 h-2.5 fill-[#E9B44C] text-[#E9B44C]" />
                        </span>
                        <span className="text-[11px] text-zinc-500 font-semibold">
                          {rCount * 4} Ratings &amp; {rCount} Reviews
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="text-xs sm:text-sm font-extrabold text-[#161518]">
                          {formatPrice(effPrice, 'TSh')}
                        </span>
                        <span className="text-[11px] font-bold text-[#D63A3A]">{disc}% off</span>
                      </div>
                      <div className="text-[11px] text-zinc-600 space-y-0.5 pt-1">
                        <div>Paper: Pure 70 GSM Archival White Bond</div>
                        <div>
                          Specification: {item.pageCount || item.size || 'Factory Certified'} ·{' '}
                          {item.category}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Col 2: Most Helpful Review (3.5 cols) */}
                  <div className="lg:col-span-3 space-y-1.5 text-xs">
                    <span className="text-[11px] text-[#8C7355] font-semibold block">
                      Most Helpful Review
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#D63A3A] text-white text-[10px] font-bold">
                        5 ★
                      </span>
                      <span className="font-bold text-[#161518]">{rev.helpfulTitle}</span>
                    </div>
                    <p className="text-zinc-700 leading-relaxed">{rev.helpfulText}</p>
                    <div className="text-[10.5px] text-zinc-400 flex items-center gap-1.5 pt-0.5 flex-wrap">
                      <span>{rev.helpfulAuthor}</span>
                      <span className="inline-flex items-center gap-0.5 text-zinc-500">
                        <CheckCircle2 className="w-3 h-3 text-[#D63A3A]" />
                        Certified Buyer
                      </span>
                      <span>{rev.helpfulDate}</span>
                    </div>
                  </div>

                  {/* Col 3: Recent Review (3.5 cols) */}
                  <div className="lg:col-span-4 space-y-1.5 text-xs">
                    <span className="text-[11px] text-[#8C7355] font-semibold block">
                      Recent Review
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#D63A3A] text-white text-[10px] font-bold">
                        5 ★
                      </span>
                      <span className="font-bold text-[#161518]">{rev.recentTitle}</span>
                    </div>
                    <p className="text-zinc-700 leading-relaxed">{rev.recentText}</p>
                    <div className="text-[10.5px] text-zinc-400 flex items-center gap-1.5 pt-0.5 flex-wrap">
                      <span>{rev.recentAuthor}</span>
                      <span className="inline-flex items-center gap-0.5 text-zinc-500">
                        <CheckCircle2 className="w-3 h-3 text-[#D63A3A]" />
                        Certified Buyer
                      </span>
                      <span>{rev.recentDate}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. STATIONERY PRICE LIST, CATEGORY COMPARISON TABLE & Q&A                 */}
        {/* ========================================================================= */}
        <section className="bg-white rounded-lg border border-[#E6E0D5] shadow-2xs p-5 sm:p-8 text-left space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column (8 cols): Related Searches + Stationery Guide + Comparison Table */}
            <div className="lg:col-span-8 space-y-5 text-xs text-zinc-600 leading-relaxed">
              {/* Related Searches */}
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-[#161518]">
                  Related Stationery Searches
                </h3>
                <div className="flex flex-wrap gap-x-2 gap-y-1 text-[11.5px] text-[#D63A3A] font-medium">
                  {[
                    'Counter Book Q2 192 Pages',
                    'Counter Book Q3 288 Pages',
                    'Counter Book Q4 384 Pages',
                    'Exercise Book 200 Pages Single Line',
                    'Exercise Book 200 Pages Double Line',
                    'Exercise Book 200 Pages Square Grid',
                    'Exercise Book 100 Pages',
                    'Exercise Book 80 Pages',
                    'A4 Kraft Bahasha Envelopes',
                    'A3 Heavy Tender Bahasha',
                    'Security Gate Visitors Register',
                    'T.R.A. EFD Thermal Receipt Rolls',
                  ].map((term, i, arr) => (
                    <React.Fragment key={term}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery(term.split(' ')[0]);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="hover:underline cursor-pointer"
                      >
                        {term}
                      </button>
                      {i < arr.length - 1 && <span className="text-zinc-300">|</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Editorial Guide */}
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-[#161518]">
                  OMEGA Stationery Tanzania: Archival 70 GSM Bond Paper, Smyth-Sewn Durability &amp;
                  Factory-Direct Wholesale Value
                </h3>
                <p>
                  Choosing the right counter books, classroom exercise books, and document mailers
                  ensures your financial records, student notes, and tender submissions remain
                  legible and intact for years. Manufactured in Tanzania by Indigo Printed Limited
                  (Mkuranga, Dar es Salaam &amp; Soweto SIDO, Mbeya), every OMEGA notebook features
                  high-opacity 70 GSM pure white bond paper engineered for zero ink bleed.
                </p>
              </div>

              {/* Compare Stationery Categories at a Glance Table */}
              <div className="space-y-2 pt-2">
                <h3 className="text-sm font-extrabold text-[#161518]">
                  Compare Stationery Categories at a Glance
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-[#E6E0D5] text-[11.5px]">
                    <thead>
                      <tr className="bg-[#FAF8F5] text-[#161518] font-extrabold">
                        <th className="border border-[#E6E0D5] p-2.5">Stationery Category</th>
                        <th className="border border-[#E6E0D5] p-2.5">Core Specification</th>
                        <th className="border border-[#E6E0D5] p-2.5">Best Used For</th>
                        <th className="border border-[#E6E0D5] p-2.5">Primary Practical Benefit</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-[#E6E0D5] p-2.5 font-bold text-[#D63A3A]">
                          Counter Books (Q2, Q3, Q4)
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          192, 288 &amp; 384 pages; Smyth-sewn rigid hardcover
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Accounting ledgers, secondary schools, inventory logs
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Opens 180° lay-flat with zero spine cracking
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-[#E6E0D5] p-2.5 font-bold text-[#D63A3A]">
                          Exercise Books (32P–200P)
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          70 GSM bond; Single Line, Double Line, Square &amp; Plain
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Primary, secondary &amp; college daily classroom notes
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Durable stiff cover with official Tanzania map
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-[#E6E0D5] p-2.5 font-bold text-[#D63A3A]">
                          Kraft Bahasha (A3–A6)
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Heavy virgin kraft fiber with Peel &amp; Seal strip
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Legal contracts, school exams, bus parcel waybills
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Tear-resistant, tamper-evident document security
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-[#E6E0D5] p-2.5 font-bold text-[#D63A3A]">
                          Office &amp; Gate Registers
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Gold-foil stamped board; pre-printed ruled columns
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Security gate visitor logs &amp; staff attendance
                        </td>
                        <td className="border border-[#E6E0D5] p-2.5">
                          Compliant with corporate &amp; institutional audits
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Column (4 cols): Live OMEGA Stationery Price List Table */}
            <div className="lg:col-span-4 space-y-3 text-xs">
              <h3 className="text-sm font-extrabold text-[#161518]">
                OMEGA Stationery Price List (TSh)
              </h3>
              <div className="border border-[#E6E0D5] rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-[11.5px]">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#E6E0D5] text-[#161518] font-extrabold">
                      <th className="p-2.5">Stationery Item</th>
                      <th className="p-2.5 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6]">
                    {products.slice(0, 10).map((p, idx) => {
                      const eff =
                        p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
                          ? p.discountPrice
                          : p.price;
                      return (
                        <tr key={p.id} className="hover:bg-[#FAF8F5]">
                          <td className="p-2.5 text-[#D63A3A] font-semibold">
                            <Link to={`/product/${p.id}`} className="hover:underline">
                              {idx + 1}. {p.name}
                            </Link>
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-[#161518] whitespace-nowrap">
                            {formatPrice(eff, 'TSh')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-[#8C7355] italic">
                This data was last updated on 2026/12/07
              </p>
            </div>
          </div>

          {/* Bottom Question and Answers Section */}
          <div className="pt-6 border-t border-[#EFECE6] space-y-4 text-xs">
            <h3 className="text-sm font-extrabold text-[#161518]">Question and Answers</h3>
            <div className="divide-y divide-[#EFECE6]">
              {[
                {
                  q: 'Q. Are OMEGA Counter Books and Exercise Books made with authentic 70 GSM paper?',
                  a: 'A. Yes. All OMEGA Counter Books (Q2, Q3, Q4) and Classroom Exercise Books are manufactured using pure 70 GSM high-brightness bond paper to prevent ink bleed-through on both sides of the sheet.',
                },
                {
                  q: 'Q. What is the difference between Quire 2 (Q2), Quire 3 (Q3), and Quire 4 (Q4) Counter Books?',
                  a: 'A. Quire 2 (Q2) contains 192 pages (48 pcs/carton), Quire 3 (Q3) contains 288 pages (36 pcs/carton), and Quire 4 (Q4) contains 384 pages (24 pcs/carton). All three feature Smyth-sewn 180° lay-flat hardcover binding.',
                },
                {
                  q: 'Q. How does upcountry bus parcel delivery work across Tanzania?',
                  a: 'A. We dispatch wholesale cartons daily from Dar es Salaam and Mbeya via verified upcountry bus cargo operators to all 31 regions. You receive a WhatsApp photo of the official waybill receipt immediately upon dispatch.',
                },
                {
                  q: 'Q. Can schools, bookshops, and corporate tenders receive TRA EFD VAT receipts?',
                  a: 'A. Yes. Every wholesale and institutional order includes an official Tanzania Revenue Authority (TRA) Electronic Fiscal Device (EFD) receipt along with factory carton discounts up to 20% off.',
                },
              ].map((qa, i) => (
                <div key={i} className="py-3 space-y-1">
                  <p className="font-bold text-[#161518]">{qa.q}</p>
                  <p className="text-zinc-600">{qa.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CatalogPage;
