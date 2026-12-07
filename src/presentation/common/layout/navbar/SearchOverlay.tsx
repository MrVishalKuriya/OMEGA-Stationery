import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  Clock,
  Tag,
  ChevronRight,
  MessageCircle,
  Compass,
  Package,
  Truck,
  FileText,
  Phone,
  CornerDownLeft,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/types/store';
import { ProductImage } from '@/components/ProductImage';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const STORAGE_KEY_RECENT = 'omega_recent_searches_v1';
const DEFAULT_RECENTS = [
  'Counter Book Q3',
  'Exercise Book 200p',
  'Kraft Bahasha A4',
  'Oxford Math Set',
];

const QUICK_DESTINATIONS = [
  {
    id: 'dest-counter',
    label: 'Counter Books (Q2–Q4)',
    subtitle: '192, 288 & 384 pages hardcover',
    href: '/catalog?category=Counter+Books',
    icon: Package,
  },
  {
    id: 'dest-exercise',
    label: 'Exercise Books (32P–200P)',
    subtitle: 'Single, double & square ruled',
    href: '/catalog?category=Exercise+Books',
    icon: Package,
  },
  {
    id: 'dest-wholesale',
    label: 'Wholesale Cartons',
    subtitle: 'Factory-direct bulk pricing tiers',
    href: '/wholesale',
    icon: Tag,
  },
  {
    id: 'dest-tenders',
    label: 'School Tenders & RFQ',
    subtitle: 'Institutional quotation portal',
    href: '/school-tenders',
    icon: FileText,
  },
  {
    id: 'dest-tracking',
    label: 'Track Parcel & Waybill',
    subtitle: 'Upcountry bus dispatch status',
    href: '/tracking',
    icon: Truck,
  },
  {
    id: 'dest-contact',
    label: 'Contact Factory Desk',
    subtitle: 'Dar es Salaam, Mbeya & Mwanza',
    href: '/contact',
    icon: Phone,
  },
];

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose }) => {
  const { products, language } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECENT);
      return saved ? JSON.parse(saved) : DEFAULT_RECENTS;
    } catch {
      return DEFAULT_RECENTS;
    }
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Debounce search term by 160ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
    }, 160);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Focus input & lock body scroll when opened
  useEffect(() => {
    if (isOpen) {
      setActiveIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setSearchTerm('');
      setDebouncedTerm('');
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const saveRecentSearch = (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    const updated = [
      cleaned,
      ...recentSearches.filter((s) => s.toLowerCase() !== cleaned.toLowerCase()),
    ].slice(0, 6);
    setRecentSearches(updated);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
  };

  const removeRecentSearch = (e: React.MouseEvent, termToRemove: string) => {
    e.stopPropagation();
    const updated = recentSearches.filter((s) => s !== termToRemove);
    setRecentSearches(updated);
    try {
      localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const executeSearch = (query: string) => {
    const trimmed = query.trim();
    if (trimmed) {
      saveRecentSearch(trimmed);
      navigate(`/catalog?q=${encodeURIComponent(trimmed)}`);
      onClose();
    }
  };

  // Relevance Search Algorithm
  const matchingResults = useMemo(() => {
    if (!debouncedTerm) return { products: [], categories: [] };
    const lower = debouncedTerm.toLowerCase();

    const scoredProducts: { product: (typeof products)[0]; score: number }[] = [];

    for (const p of products) {
      let score = 0;
      const nameL = p.name.toLowerCase();
      const skuL = (p.sku || '').toLowerCase();
      const catL = p.category.toLowerCase();
      const nameSwL = p.nameSw ? p.nameSw.toLowerCase() : '';

      if (nameL.startsWith(lower) || nameSwL.startsWith(lower)) score += 60;
      else if (nameL.includes(lower) || nameSwL.includes(lower)) score += 35;

      if (skuL.startsWith(lower)) score += 50;
      else if (skuL.includes(lower)) score += 25;

      if (catL.startsWith(lower)) score += 30;
      else if (catL.includes(lower)) score += 15;

      if (p.quire && p.quire.toLowerCase().includes(lower)) score += 20;
      if (p.pageCount && p.pageCount.toLowerCase().includes(lower)) score += 15;

      if (score > 0) {
        if (p.featured) score += 3;
        if (p.bestSeller) score += 2;
        scoredProducts.push({ product: p, score });
      }
    }

    scoredProducts.sort((a, b) => b.score - a.score);
    const matchedProducts = scoredProducts.slice(0, 6).map((item) => item.product);

    const matchedCategories = Array.from(
      new Set(
        products
          .map((p) => p.category)
          .filter((cat) => cat.toLowerCase().includes(lower))
      )
    ).slice(0, 4);

    return { products: matchedProducts, categories: matchedCategories };
  }, [debouncedTerm, products]);

  // Flat list of keyboard-selectable items for ArrowUp / ArrowDown / Enter navigation
  const navigableItems = useMemo(() => {
    if (debouncedTerm) {
      return matchingResults.products.map((p) => ({
        key: `prod-${p.id}`,
        onSelect: () => {
          saveRecentSearch(p.name);
          navigate(`/product/${p.id}`);
          onClose();
        },
      }));
    }
    return QUICK_DESTINATIONS.map((dest) => ({
      key: dest.id,
      onSelect: () => {
        navigate(dest.href);
        onClose();
      },
    }));
  }, [debouncedTerm, matchingResults.products, navigate, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [debouncedTerm, isOpen]);

  // Keyboard navigation: Esc, ArrowDown, ArrowUp, Enter
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' && navigableItems.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % navigableItems.length);
      } else if (e.key === 'ArrowUp' && navigableItems.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + navigableItems.length) % navigableItems.length);
      } else if (e.key === 'Enter' && navigableItems.length > 0 && !e.shiftKey) {
        if (debouncedTerm && matchingResults.products.length === 0) {
          return;
        }
        e.preventDefault();
        navigableItems[activeIndex]?.onSelect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, navigableItems, activeIndex, debouncedTerm, matchingResults.products.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchTerm);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="omega-command-palette-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="OMEGA Quick Command & Search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/55 backdrop-blur-sm px-3 sm:px-6 pt-[8vh] sm:pt-[11vh] pb-6"
        >
          <motion.div
            key="omega-command-palette-panel"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[80vh] flex flex-col rounded-2xl bg-[var(--surface-1)] text-[var(--text)] border border-[var(--border)] shadow-[0_28px_70px_-14px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            {/* Top Search Command Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-[var(--border)] bg-[var(--surface-1)]"
            >
              <Search className="w-4 h-4 text-[var(--red)] shrink-0 stroke-[2.2]" />
              <input
                ref={inputRef}
                type="text"
                role="searchbox"
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  language === 'sw'
                    ? 'Tafuta madaftari, counter books, bahasha, kurasa...'
                    : 'Search books, SKUs, or jump to any page...'
                }
                className="flex-1 bg-transparent text-sm sm:text-[15px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[10px] font-mono font-bold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer transition-colors"
              >
                ESC
              </button>
            </form>

            {/* Scrollable Command Body */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-5">
              {debouncedTerm ? (
                <div className="space-y-4">
                  {/* Matched Categories */}
                  {matchingResults.categories.length > 0 && (
                    <div className="space-y-2 px-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] block">
                        Categories
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {matchingResults.categories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              saveRecentSearch(cat);
                              navigate(`/catalog?category=${encodeURIComponent(cat)}`);
                              onClose();
                            }}
                            className="px-3 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--red)]/50 text-xs font-mono text-[var(--text)] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Tag className="w-3 h-3 text-[var(--red)]" />
                            <span>{cat}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matched Products */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                        Products ({matchingResults.products.length})
                      </span>
                      {matchingResults.products.length > 0 && (
                        <button
                          type="button"
                          onClick={() => executeSearch(debouncedTerm)}
                          className="text-xs font-mono font-bold text-[var(--red)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>View all</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {matchingResults.products.length > 0 ? (
                      <div className="space-y-1">
                        {matchingResults.products.map((item, idx) => {
                          const isHighlighted = idx === activeIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => {
                                saveRecentSearch(item.name);
                                navigate(`/product/${item.id}`);
                                onClose();
                              }}
                              className={`w-full p-2.5 rounded-xl border transition-all flex items-center gap-3 text-left cursor-pointer ${
                                isHighlighted
                                  ? 'bg-[var(--surface-2)] border-[var(--red)]/40 shadow-2xs'
                                  : 'bg-transparent border-transparent hover:bg-[var(--surface-2)]/70'
                              }`}
                            >
                              <div className="w-11 h-11 rounded-lg bg-[var(--paper)] overflow-hidden shrink-0 border border-[var(--border)]">
                                <ProductImage
                                  image={item.image}
                                  alt={item.name}
                                  variant="thumb"
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="text-xs sm:text-sm font-bold text-[var(--text)] truncate">
                                  {language === 'sw' && item.nameSw ? item.nameSw : item.name}
                                </h4>
                                <p className="text-[11px] text-[var(--text-muted)] font-mono truncate">
                                  {item.category} · {item.quire || item.pageCount || '70 GSM'}
                                </p>
                              </div>
                              <div className="text-right shrink-0 flex items-center gap-2">
                                <span className="text-xs sm:text-sm font-mono font-black text-[var(--text)] tabular-nums">
                                  {formatPrice(item.discountPrice || item.price, 'TSh')}
                                </span>
                                {isHighlighted && (
                                  <CornerDownLeft className="w-3.5 h-3.5 text-[var(--red)] hidden sm:block" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-6 rounded-xl bg-[var(--surface-2)]/70 border border-[var(--border)] text-center space-y-2.5">
                        <p className="text-sm font-bold text-[var(--text)]">
                          {language === 'sw'
                            ? `Hakuna bidhaa iliyopatikana kwa "${debouncedTerm}"`
                            : `No stationery found for "${debouncedTerm}"`}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
                          Ask our factory dispatch desk directly on WhatsApp for bulk or custom stationery items.
                        </p>
                        <a
                          href={`https://wa.me/255624265480?text=${encodeURIComponent(
                            'Habari OMEGA, ninatafuta: ' + debouncedTerm
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#16a34a] text-white text-xs font-mono font-bold shadow-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Ask Dispatch on WhatsApp</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Recent Searches */}
                  {recentSearches.length > 0 && (
                    <div className="space-y-2 px-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)] block">
                        Recent Searches
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {recentSearches.map((term) => (
                          <div
                            key={term}
                            onClick={() => executeSearch(term)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--gold)] text-xs text-[var(--text)] transition-colors cursor-pointer"
                          >
                            <Clock className="w-3 h-3 text-[var(--text-muted)]" />
                            <span>{term}</span>
                            <button
                              type="button"
                              onClick={(e) => removeRecentSearch(e, term)}
                              className="text-[var(--text-muted)] hover:text-[var(--red)] p-0.5 cursor-pointer"
                              aria-label={`Remove ${term}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Page Navigation Commands */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 px-1 text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-muted)]">
                      <Compass className="w-3 h-3 text-[var(--gold)]" />
                      <span>Quick Navigation</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {QUICK_DESTINATIONS.map((dest, idx) => {
                        const Icon = dest.icon;
                        const isHighlighted = idx === activeIndex;
                        return (
                          <button
                            key={dest.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => {
                              navigate(dest.href);
                              onClose();
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                              isHighlighted
                                ? 'bg-[var(--surface-2)] border-[var(--red)]/40 shadow-2xs'
                                : 'bg-transparent border-[var(--border)]/60 hover:bg-[var(--surface-2)]/70'
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isHighlighted
                                  ? 'bg-[var(--red)] text-white'
                                  : 'bg-[var(--surface-2)] text-[var(--gold)]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[var(--text)] truncate">
                                {dest.label}
                              </div>
                              <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                                {dest.subtitle}
                              </div>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Command Palette Footer Hints */}
            <div className="hidden sm:flex items-center justify-between px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-2)]/60 text-[10.5px] font-mono text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-1)] border border-[var(--border)] text-[9.5px]">↑↓</kbd>
                  <span>Navigate</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-1)] border border-[var(--border)] text-[9.5px]">↵</kbd>
                  <span>Open</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-1)] border border-[var(--border)] text-[9.5px]">Esc</kbd>
                  <span>Close</span>
                </span>
              </div>
              <span className="text-[var(--gold)] font-semibold">OMEGA Quick Command</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchOverlay;
