import React from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  BellRing,
  Check,
} from 'lucide-react';
import { Product, formatPrice } from '@/types/store';
import { ProductCard } from '@/components/ProductCard';
import { ProductImage } from '@/components/ProductImage';
import { StarRatingBadge } from '@/components/StarRatingBadge';
import { isProductSubscribedForAlert } from '@/services/api';
import { AppEmptyState } from '@/components/ui/ReactBitsAppUI';

interface CatalogProductListProps {
  products: Product[];
  viewMode: 'grid' | 'list';
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  currency: string;
  cleanWhatsappDigits: string;
  language: string;
  onAddToCart: (id: string, qty: number, isWholesale: boolean) => void;
  onResetFilters: () => void;
}

export const CatalogProductList: React.FC<CatalogProductListProps> = ({
  products,
  viewMode,
  currentPage,
  totalPages,
  onPageChange,
  currency,
  language,
  onAddToCart,
  onResetFilters,
}) => {
  if (products.length === 0) {
    return (
      <AppEmptyState
        icon={<Search className="w-7 h-7 stroke-[1.75]" />}
        eyebrow={language === 'sw' ? 'MATOKEO YA UTAFUTAJI' : 'CATALOG FILTER'}
        title={language === 'sw' ? 'Hakuna Bidhaa Iliyopatikana' : 'No Notebooks or Products Found'}
        description={
          language === 'sw'
            ? 'Jaribu kubadilisha vichujio au neno la utafutaji ili kuona bidhaa zilizopo kwenye katalogi yetu.'
            : 'Try clearing some filters or searching with a different keyword to browse our complete stationery inventory.'
        }
        primaryAction={
          <button
            type="button"
            onClick={onResetFilters}
            className="px-6 py-2.5 rounded-full bg-[var(--red)] hover:bg-[var(--red-hover)] text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
          >
            Clear All Filters
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((p) => {
            const effectivePrice =
              p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
            const hasDiscount = effectivePrice < p.price;
            const isOutOfStock =
              p.stockStatus === 'Out of Stock' ||
              (typeof p.stockQuantity === 'number' && p.stockQuantity <= 0);
            const hasAlert = Boolean(isProductSubscribedForAlert(p.id));

            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-5 transition-all border border-zinc-200/70 hover:border-zinc-300 shadow-2xs"
              >
                {/* Image Thumbnail - Click to Open Full Product Page */}
                <Link
                  to={`/product/${p.id}`}
                  title={p.name}
                  className="group/thumb w-full md:w-36 h-36 rounded-xl shrink-0 overflow-hidden relative bg-white flex items-center justify-center cursor-pointer"
                >
                  {p.badge && (
                    <span className="absolute top-2 left-2 z-10 bg-zinc-900 text-white text-[9px] font-bold px-2 py-0.5 rounded-full font-mono uppercase">
                      {p.badge}
                    </span>
                  )}
                  <ProductImage
                    image={p.image}
                    alt={p.name}
                    variant="card"
                    bg="white"
                    className="w-full h-full mix-blend-multiply transition-transform duration-300 group-hover/thumb:scale-105"
                  />
                </Link>

                {/* Info Column */}
                <div className="flex-1 space-y-2 w-full text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase font-bold text-[var(--text-muted)]">
                      SKU: {p.sku} · {p.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        isOutOfStock
                          ? 'text-red-600 bg-red-50 border-red-200'
                          : 'text-emerald-600 bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      <span>{isOutOfStock ? 'Out of Stock' : p.stockStatus || 'In Stock'}</span>
                    </span>
                    <StarRatingBadge product={p} size="sm" allowQuickRate={true} />
                  </div>

                  <h3 className="font-heading text-base font-bold text-[var(--text)]">
                    <Link to={`/product/${p.id}`} className="hover:text-[var(--red)] transition-colors">
                      {language === 'sw' && p.nameSw ? p.nameSw : p.name}
                    </Link>
                  </h3>

                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                    {language === 'sw' && p.descriptionSw ? p.descriptionSw : p.description}
                  </p>

                  {/* Technical Specs Tags */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[var(--text)]">
                    {p.quire && (
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] font-medium border border-[var(--border)]">
                        {p.quire}
                      </span>
                    )}
                    {p.pageCount && (
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] font-medium border border-[var(--border)]">
                        {p.pageCount}
                      </span>
                    )}
                    {p.paperType && (
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] font-medium border border-[var(--border)]">
                        {p.paperType}
                      </span>
                    )}
                    {p.packaging && (
                      <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] font-medium border border-[var(--border)]">
                        Box: {p.packaging}
                      </span>
                    )}
                  </div>
                </div>

                {/* Price & Action Column */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-48 gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[var(--border)]">
                  <div className="text-left md:text-right">
                    <div className="text-lg font-bold font-mono text-[var(--text)]">
                      {formatPrice(effectivePrice, currency)}
                    </div>
                    {hasDiscount && (
                      <div className="text-[11px] text-[var(--text-muted)] line-through font-mono">
                        {formatPrice(p.price, currency)}
                      </div>
                    )}
                    {p.wholesalePrice && (
                      <div className="text-[10px] text-[var(--red)] font-bold font-mono">
                        Carton: {formatPrice(p.wholesalePrice, currency)}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isOutOfStock ? (
                      <Link
                        to={`/product/${p.id}`}
                        className="px-3.5 py-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        title="Notify me on WhatsApp when back in stock"
                      >
                        {hasAlert ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Alert Set</span>
                          </>
                        ) : (
                          <>
                            <BellRing className="w-3.5 h-3.5" />
                            <span>Notify Me</span>
                          </>
                        )}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(p.id, 1, true)}
                        className="px-4 py-2 rounded-full bg-[var(--red)] hover:bg-[var(--red-hover)] text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        title="Add to Bag"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          role="navigation"
          aria-label="Pagination"
          className="flex items-center justify-center gap-2 pt-8 border-t border-[var(--border)]"
        >
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-xs font-bold text-[var(--text)] hover:bg-[var(--surface-2)] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
            const isCurrent = pageNum === currentPage;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`w-9 h-9 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[var(--red)] text-white shadow-xs'
                    : 'bg-[var(--surface-1)] border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface-2)]'
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-1)] text-xs font-bold text-[var(--text)] hover:bg-[var(--surface-2)] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
};
