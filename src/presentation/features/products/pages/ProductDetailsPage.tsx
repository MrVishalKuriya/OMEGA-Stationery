import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  MessageCircle,
  Check,
  BookOpen,
  ShieldCheck,
  Truck,
  Maximize2,
  X,
  Sparkles,
  CheckCircle,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  BellRing,
  ArrowUpRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/ProductCard';
import { getProductImageSrc } from '@/components/ProductImage';
import { WhatsAppNotifyBox } from '@/components/WhatsAppNotifyBox';
import { StarRatingBadge, ProductReviewsSection } from '@/components/StarRatingBadge';
import { SEOHead } from '@/components/SEOHead';
import { TRANSLATIONS } from '@/data/translations';
import { Product, formatPrice } from '@/types/store';
import { fetchSingleProductFromDb } from '@/services/api';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    products,
    addToCart,
    storeConfig,
    language,
    isCatalogLoading,
    isInWishlist,
    toggleWishlist,
  } = useStore();
  const t = TRANSLATIONS[language];

  const [dbProduct, setDbProduct] = useState<Product | null>(null);
  const [isLoadingDirect, setIsLoadingDirect] = useState<boolean>(false);

  const productFromStore = products.find((p) => p.id === id);
  const product = productFromStore
    ? dbProduct
      ? { ...dbProduct, ...productFromStore }
      : productFromStore
    : dbProduct || undefined;

  const [quantity, setQuantity] = useState<number>(1);
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);
  const [selectedPhoneDesk, setSelectedPhoneDesk] = useState<string>('255715268391');
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [selectedColor, setSelectedColor] = useState<string>('');

  useEffect(() => {
    if (product?.colorOptions && product.colorOptions.length > 0) {
      setSelectedColor((prev) =>
        product.colorOptions!.some((c) => c.name === prev) ? prev : product.colorOptions![0].name
      );
    } else {
      setSelectedColor('');
    }
  }, [product?.id]);

  // Track recently viewed products in localStorage
  useEffect(() => {
    if (product?.id) {
      try {
        const stored = JSON.parse(localStorage.getItem('omega_recently_viewed') || '[]');
        const updated = [product.id, ...stored.filter((x: string) => x !== product.id)].slice(0, 6);
        localStorage.setItem('omega_recently_viewed', JSON.stringify(updated));
      } catch {}
    }
  }, [product?.id]);

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: product?.name || 'OMEGA Stationery',
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Product link copied to clipboard!');
    }
  };

  useEffect(() => {
    setDbProduct(null);
    setQuantity(1);
    setSelectedImageIdx(0);
    setImgError(false);
    setIsLightboxOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  // Fetch directly from Supabase only if product is not already in Store cache
  useEffect(() => {
    if (!id || productFromStore) return;
    let cancelled = false;
    setIsLoadingDirect(true);

    (async () => {
      try {
        const { supabase } = await import('@/lib/supabase');
        const isUuid =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
        const query = supabase.from('products').select('*');
        const { data } = await (isUuid
          ? query.or(`slug.eq.${id},id.eq.${id}`)
          : query.eq('slug', id)
        ).maybeSingle();

        if (!cancelled && data) {
          const meta = data.metadata || {};
          const images: string[] = Array.isArray(data.images) ? data.images : [];
          setDbProduct({
            id: data.slug || data.id,
            sku: data.code || data.slug || data.id,
            name: data.name_en || '',
            nameSw: data.name_sw || undefined,
            subtitle: meta.subtitle || undefined,
            category: meta.categoryOriginal || 'Stationery',
            price: Number(data.retail_price_tzs ?? data.wholesale_price_tzs ?? 0),
            discountPrice:
              meta.discountPrice !== undefined && meta.discountPrice !== null
                ? Number(meta.discountPrice)
                : undefined,
            wholesalePrice: Number(data.wholesale_price_tzs ?? data.retail_price_tzs ?? 0),
            stockStatus:
              data.stock_status === 'out'
                ? 'Out of Stock'
                : data.stock_status === 'low'
                ? 'Low Stock'
                : 'In Stock',
            stockQuantity: typeof data.stock_quantity === 'number' ? data.stock_quantity : 100,
            featured: Boolean(data.is_featured),
            badge: meta.badge || undefined,
            quire: meta.quire || undefined,
            pageCount: meta.pageCount || data.quires_pages || undefined,
            paperType: data.paper_type || undefined,
            binding: data.binding || undefined,
            packaging: data.packaging || undefined,
            dispatchTime: data.dispatch_time || undefined,
            barcode: data.barcode || undefined,
            rating: typeof data.rating === 'number' ? data.rating : 4.8,
            reviewCount: typeof data.review_count === 'number' ? data.review_count : 0,
            freeDelivery: meta.freeDelivery !== false,
            description: data.description_en || '',
            descriptionSw: data.description_sw || undefined,
            image: images[0] || '',
            gallery: images.length > 0 ? images : undefined,
            specifications: Array.isArray(data.specifications) ? data.specifications : undefined,
            colorOptions: Array.isArray(data.color_options) ? data.color_options : undefined,
            isDemoData: false,
          });
        } else if (!cancelled) {
          const res = await fetchSingleProductFromDb(id);
          if (!cancelled && res.success && res.data) {
            setDbProduct(res.data);
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setIsLoadingDirect(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, productFromStore]);

  if ((isCatalogLoading && !product) || isLoadingDirect) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-6 bg-zinc-100 h-[340px] sm:h-[420px] rounded-2xl" />
          <div className="lg:col-span-6 space-y-4 pt-2">
            <div className="h-8 bg-zinc-100 rounded-lg w-3/4" />
            <div className="h-4 bg-zinc-100 rounded-lg w-1/2" />
            <div className="h-20 bg-zinc-100 rounded-2xl" />
            <div className="h-12 bg-zinc-100 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div data-cms-section="product-not-found" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
        <SEOHead
          title="Product Not Found"
          description="The requested stationery or book item could not be found in our catalog."
        />
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900">
          {language === 'sw' ? 'Bidhaa Haikupatikana' : 'Product Not Found'}
        </h1>
        <p className="text-sm text-zinc-600">
          {language === 'sw'
            ? 'Bidhaa unayoitafuta inaweza kuwa imeondolewa au kiungo kimebadilika.'
            : 'The product you are looking for may have been removed or its ID has changed.'}
        </p>
        <div className="pt-2">
          <Link
            to="/catalog"
            className="px-6 py-3 bg-[#111113] text-white text-sm font-semibold rounded-full hover:bg-zinc-800 transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.exploreCatalog}</span>
          </Link>
        </div>
      </div>
    );
  }

  const currency = storeConfig.currencySymbol || 'TSh';
  const isWishlisted = isInWishlist ? isInWishlist(product.id) : false;

  const effectivePrice =
    product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;
  const hasDiscount = effectivePrice < product.price;
  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(((product.price - effectivePrice) / product.price) * 100)
      : 0;

  const isOutOfStock =
    product.stockStatus === 'Out of Stock' ||
    (typeof product.stockQuantity === 'number' && product.stockQuantity <= 0);

  const wholesaleMinMoq = product.wholesaleMinQty || 5;
  const wholesaleRate = product.wholesalePrice || Math.round(effectivePrice * 0.92);

  const getTierPrice = (qty: number) => {
    if (qty >= 10) return Math.min(wholesaleRate, Math.round(effectivePrice * 0.88));
    if (qty >= wholesaleMinMoq) return wholesaleRate;
    return effectivePrice;
  };

  const unitPrice = getTierPrice(quantity);
  const subtotal = unitPrice * quantity;
  const regularTotal = effectivePrice * quantity;
  const savings = regularTotal - subtotal;

  const primaryImageUrl = getProductImageSrc(product.image);
  const galleryImages: string[] = Array.from(
    new Set(
      (product.gallery && product.gallery.length > 0
        ? [primaryImageUrl, ...product.gallery]
        : [primaryImageUrl]
      )
        .map((item) => getProductImageSrc(item))
        .filter(Boolean)
    )
  );

  const currentImageSrc = galleryImages[selectedImageIdx] || primaryImageUrl;

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.category === product.category || p.featured || p.bestSeller)
    )
    .slice(0, 4);

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product.id, quantity, quantity >= wholesaleMinMoq);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgError(false);
    setSelectedImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImgError(false);
    setSelectedImageIdx((prev) => (prev + 1) % galleryImages.length);
  };

  // Direct WhatsApp formatted message with quote
  const directWhatsappText = [
    `*${storeConfig.businessName} — Official Order Enquiry*`,
    `========================================`,
    `Product: ${product.name}`,
    `SKU Code: ${product.sku}`,
    product.category ? `Category: ${product.category}` : null,
    selectedColor ? `Selected Color / Cover: ${selectedColor}` : null,
    `Quantity: ${quantity} ${quantity > 1 ? 'Units' : 'Unit'}`,
    `Applied Unit Price: ${currency} ${unitPrice.toLocaleString()}`,
    `Estimated Total: ${currency} ${subtotal.toLocaleString()}`,
    savings > 0 ? `Bulk Savings Applied: ${currency} ${savings.toLocaleString()}` : null,
    `----------------------------------------`,
    `Selected Delivery Destination: Please advise (Dar es Salaam / Upcountry Bus Parcel)`,
    `TRA Fiscal EFD Invoicing: Requested`,
    `Please confirm immediate dispatch readiness and bus waybill cargo options.`,
  ]
    .filter(Boolean)
    .join('\n');

  const directWhatsappUrl = `https://wa.me/${selectedPhoneDesk}?text=${encodeURIComponent(
    directWhatsappText
  )}`;

  return (
    <div data-cms-section="product-details" className="bg-white min-h-screen text-[#202124]">
      <SEOHead
        title={`${product.name} (${currency} ${effectivePrice.toLocaleString()}) — OMEGA Stationery`}
        description={product.description}
        product={product}
      />

      {/* Slim Google Store-style Top Value Strip */}
      <div className="bg-[#f8f9fa] text-[#5f6368] text-xs py-2.5 px-4 border-b border-[#e8eaed]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="truncate">
            {language === 'sw'
              ? 'Kiwandani moja kwa moja: Uwasilishaji nchi nzima Tanzania kwa njia ya mabasi'
              : 'Factory-Direct Supply: Reliable nationwide bus parcel dispatch across all 31 regions'}
          </span>
          <div className="hidden sm:flex items-center gap-4 text-[11px] text-[#5f6368] font-medium shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>TRA Tax Invoicing</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#202124]" />
              <span>Upcountry Waybills</span>
            </span>
          </div>
        </div>
      </div>

      {/* Full-Page Product Showcase Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-10">
        {/* Clean Breadcrumb Bar */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center justify-between gap-3 text-xs text-[#5f6368] flex-wrap"
        >
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0">
            <Link to="/" className="hover:text-[#202124] transition-colors shrink-0">
              {t.home}
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/catalog" className="hover:text-[#202124] transition-colors shrink-0">
              {t.catalog}
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/catalog?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#202124] transition-colors shrink-0"
            >
              {product.category}
            </Link>
            <span aria-hidden="true" className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-[#202124] font-medium truncate max-w-xs">
              {language === 'sw' && product.nameSw ? product.nameSw : product.name}
            </span>
          </div>

          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5f6368] hover:text-[#202124] transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{language === 'sw' ? 'Rudi Katalogi' : 'Back to Catalog'}</span>
          </Link>
        </nav>

        {/* Main 2-Column Full-Page Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
          {/* ================================================================= */}
          {/* LEFT COLUMN: PERFECTLY CENTERED PRODUCT IMAGE STAGE & GALLERY     */}
          {/* ================================================================= */}
          <div className="lg:col-span-6 space-y-3.5">
            {/* Fixed-Height Responsive Image Frame (Zero vertical push or empty gap) */}
            <div
              onClick={() => setIsLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsLightboxOpen(true);
                }
              }}
              title={language === 'sw' ? 'Bonyeza kukuza picha' : 'Click to enlarge photo'}
              className="relative w-full h-[300px] sm:h-[380px] lg:h-[430px] rounded-2xl bg-[#f8f9fa] border border-[#e8eaed] flex items-center justify-center p-6 sm:p-10 overflow-hidden group cursor-zoom-in"
            >
              {/* Top-Left Badges */}
              <div className="absolute top-3.5 left-3.5 z-10 flex flex-wrap items-center gap-1.5 pointer-events-none">
                {isOutOfStock && (
                  <span className="bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {language === 'sw' ? 'Imeisha' : 'Out of Stock'}
                  </span>
                )}
                {hasDiscount && (
                  <span className="bg-[#D63A3A] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    -{discountPercent}%
                  </span>
                )}
                {product.badge ? (
                  <span className="bg-[#202124] text-white text-[10px] font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#E9B44C]" />
                    <span>{product.badge}</span>
                  </span>
                ) : product.bestSeller ? (
                  <span className="bg-white text-[#D63A3A] border border-zinc-200 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-2xs">
                    Bestseller
                  </span>
                ) : null}
              </div>

              {/* Top-Right Share & Wishlist Buttons */}
              <div
                className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="w-9 h-9 rounded-full bg-white text-[#202124] hover:text-[#D63A3A] border border-zinc-200/80 shadow-2xs flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all border shadow-2xs cursor-pointer ${
                    isWishlisted
                      ? 'bg-[#D63A3A] text-white border-[#D63A3A]'
                      : 'bg-white text-[#202124] hover:text-[#D63A3A] border-zinc-200/80'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
                </button>
              </div>

              {/* Prev / Next Arrows */}
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-[#202124] text-[#202124] hover:text-white border border-zinc-200 shadow-xs flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-[#202124] text-[#202124] hover:text-white border border-zinc-200 shadow-xs flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Centered Book Photo */}
              {!imgError && currentImageSrc ? (
                <img
                  src={currentImageSrc}
                  alt={product.name}
                  onError={() => setImgError(true)}
                  className="max-h-full max-w-full w-auto h-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 select-none"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-4">
                  <BookOpen className="w-12 h-12 text-[#5f6368] mb-2 stroke-[1.5]" />
                  <span className="text-xs font-bold font-mono text-[#5f6368]">
                    {product.sku}
                  </span>
                </div>
              )}

              {/* Bottom-Right Enlarge Trigger */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLightboxOpen(true);
                }}
                className="absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#202124]/85 hover:bg-[#D63A3A] text-white text-[10.5px] font-mono font-bold uppercase tracking-wider shadow-xs transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>{language === 'sw' ? 'Kuza Picha' : 'Enlarge Photo'}</span>
              </button>
            </div>

            {/* Thumbnail Strip + Trust Highlights Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {galleryImages.length > 1 ? (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {galleryImages.map((imgUrl, index) => (
                    <button
                      key={`${imgUrl}-${index}`}
                      type="button"
                      onClick={() => {
                        setImgError(false);
                        setSelectedImageIdx(index);
                      }}
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden p-1.5 bg-[#f8f9fa] shrink-0 transition-all cursor-pointer border-2 ${
                        selectedImageIdx === index
                          ? 'border-[#D63A3A] shadow-2xs'
                          : 'border-[#e8eaed] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${product.name} thumbnail ${index + 1}`}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-4 text-xs text-[#5f6368] ml-auto">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#D63A3A]" />
                  <span>70 GSM Bleed-Proof</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  <span>31 Regions Dispatch</span>
                </span>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* RIGHT COLUMN: GOOGLE SIMPLE UNBOXED PURCHASE FLOW                 */}
          {/* ================================================================= */}
          <div className="lg:col-span-6 space-y-5 text-left">
            {/* 1. Category, SKU & Stock Status */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5f6368]">
              <span className="font-semibold text-[#202124] uppercase tracking-wider">
                {product.category || 'Stationery'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">SKU: {product.sku}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  isOutOfStock ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                {isOutOfStock ? (
                  <>
                    <BellRing className="w-3.5 h-3.5" />
                    <span>
                      {language === 'sw'
                        ? 'Imeisha (Jisajili Ujulishwe)'
                        : 'Out of Stock · Notify Available'}
                    </span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{product.stockStatus || 'In Stock'}</span>
                  </>
                )}
              </span>
            </div>

            {/* 2. Product Title, Subtitle & Star Rating */}
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202124] leading-snug">
                {language === 'sw' && product.nameSw ? product.nameSw : product.name}
              </h1>

              {product.subtitle && (
                <p className="text-xs sm:text-sm text-[#5f6368]">
                  {language === 'sw' && product.subtitleSw
                    ? product.subtitleSw
                    : product.subtitle}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1 flex-wrap">
                <StarRatingBadge product={product} size="md" allowQuickRate={true} />
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('product-ratings-reviews')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="text-xs font-medium text-[#D63A3A] hover:underline cursor-pointer"
                >
                  {language === 'sw' ? 'Weka Maoni & Nyota ↓' : 'Write a Review ↓'}
                </button>
              </div>
            </div>

            {/* 3. Clean Price & Factory Wholesale Carton Section */}
            <div className="py-4 border-y border-[#e8eaed] flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#5f6368] block">
                  {language === 'sw' ? 'Bei ya Rejareja' : 'Unit Price'}
                </span>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span className="text-2xl sm:text-3xl font-bold text-[#202124] font-mono tabular-nums tracking-tight">
                    {formatPrice(unitPrice, currency)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-[#5f6368] line-through font-mono tabular-nums">
                      {formatPrice(product.price, currency)}
                    </span>
                  )}
                </div>
              </div>

              {product.wholesalePrice && (
                <div className="text-left sm:text-right">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#D63A3A] block font-semibold">
                    {language === 'sw' ? 'Bei ya Jumla / Katoni' : 'Factory Wholesale Carton'}
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-emerald-700 font-mono tabular-nums block mt-0.5">
                    {formatPrice(product.wholesalePrice, currency)}
                  </span>
                </div>
              )}
            </div>

            {/* 4. Quantity Selector & Total OR Out-of-Stock Notify Box */}
            {isOutOfStock ? (
              <WhatsAppNotifyBox
                product={product}
                quantity={quantity}
                language={language}
                storeWhatsappDigits={selectedPhoneDesk}
              />
            ) : (
              <div className="space-y-5">
                {/* Qty Stepper + Total Row */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#202124]">
                      {language === 'sw' ? 'Idadi:' : 'Qty:'}
                    </span>
                    <div className="inline-flex items-center rounded-full bg-[#f8f9fa] border border-[#dadce0] p-1">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 rounded-full bg-white hover:bg-zinc-100 text-[#202124] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-11 text-center font-mono font-bold text-sm text-[#202124] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                        aria-label="Increase quantity"
                        className="w-8 h-8 rounded-full bg-white hover:bg-zinc-100 text-[#202124] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quick Qty Presets */}
                    <div className="flex items-center gap-1.5">
                      {[1, 5, 10, 20].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setQuantity(preset)}
                          className={`px-2.5 py-1.5 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                            quantity === preset
                              ? 'bg-[#202124] text-white'
                              : 'bg-[#f8f9fa] text-[#5f6368] hover:text-[#202124]'
                          }`}
                        >
                          {preset}x
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-right ml-auto">
                    <span className="text-[11px] font-mono uppercase text-[#5f6368] block">
                      {language === 'sw' ? 'Jumla:' : 'Total:'}
                    </span>
                    <span className="text-xl sm:text-2xl font-bold font-mono text-[#D63A3A] tabular-nums">
                      {formatPrice(subtotal, currency)}
                    </span>
                    {savings > 0 && (
                      <span className="text-[11px] font-mono font-semibold text-emerald-600 block">
                        Save {formatPrice(savings, currency)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Official Sales Desk Hotline Chooser */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5f6368] block">
                    Select Order Hotline Desk:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {[
                      {
                        label: 'KANTI BHAI K. HALAI',
                        digits: '255715268391',
                        number: '+255 715 268 391',
                      },
                      {
                        label: 'VIJESH K. HALAI',
                        digits: '255624265480',
                        number: '+255 624 265 480',
                      },
                      {
                        label: 'Mbeya Hub',
                        digits: '255746268391',
                        number: '+255 746 268 391',
                      },
                      {
                        label: 'Mwanza Hub',
                        digits: '255699032777',
                        number: '+255 699 032 777',
                      },
                    ].map((d) => (
                      <button
                        key={d.digits}
                        type="button"
                        onClick={() => setSelectedPhoneDesk(d.digits)}
                        className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                          selectedPhoneDesk === d.digits
                            ? 'bg-[#f8f9fa] border-[#202124] ring-1 ring-[#202124]'
                            : 'bg-white border-[#e8eaed] text-[#5f6368] hover:border-zinc-400'
                        }`}
                      >
                        <p className="text-[10px] text-[#D63A3A] font-mono font-bold truncate">
                          {d.label}
                        </p>
                        <p className="font-mono text-[11px] sm:text-xs text-[#202124] font-semibold mt-0.5 tabular-nums truncate">
                          {d.number}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary E-Commerce Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <a
                    href={directWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 fill-white text-[#25D366] shrink-0" />
                    <span>
                      {language === 'sw' ? 'Agiza WhatsApp' : 'Order on WhatsApp'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className={`w-full py-3.5 px-5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all font-mono cursor-pointer ${
                      justAdded
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#202124] hover:bg-[#D63A3A] text-white'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{language === 'sw' ? 'Imewekwa!' : 'Added to Cart!'}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>{language === 'sw' ? 'Weka Kwenye Oda' : 'Add to Cart'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* FULL-WIDTH BALANCED OVERVIEW & SPECIFICATIONS (NO EMPTY SPACE)        */}
        {/* ===================================================================== */}
        <section className="pt-8 border-t border-[#e8eaed] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left (5 cols): Overview, Cover Selector & Category Highlights */}
          <div className="lg:col-span-5 space-y-5">
            {(product.description || product.descriptionSw) && (
              <div className="space-y-2">
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#202124]">
                  {language === 'sw' ? 'Maelezo ya Bidhaa' : 'Product Overview'}
                </h2>
                <p className="text-sm text-[#5f6368] leading-relaxed">
                  {language === 'sw' && product.descriptionSw ? product.descriptionSw : product.description}
                </p>
              </div>
            )}

            {Array.isArray(product.colorOptions) && product.colorOptions.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#202124]">
                    {language === 'sw' ? 'Chagua Rangi / Jalada' : 'Select Cover / Color Option'}
                  </h3>
                  {selectedColor && (
                    <span className="text-xs font-bold text-[#D63A3A]">{selectedColor}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colorOptions.map((c, idx) => {
                    const isActive = selectedColor === c.name;
                    return (
                      <button
                        key={`${c.name}-${idx}`}
                        type="button"
                        onClick={() => {
                          setSelectedColor(c.name);
                          setImgError(false);
                          if (c.image) {
                            const matchIdx = galleryImages.findIndex((img) => img === c.image);
                            if (matchIdx >= 0) {
                              setSelectedImageIdx(matchIdx);
                            }
                          } else if (
                            typeof c.imageIndex === 'number' &&
                            c.imageIndex >= 0 &&
                            c.imageIndex < galleryImages.length
                          ) {
                            setSelectedImageIdx(c.imageIndex);
                          } else if (galleryImages.length > 1) {
                            setSelectedImageIdx(idx % galleryImages.length);
                          }
                        }}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-red-50 border-[#D63A3A] text-[#D63A3A] ring-2 ring-[#D63A3A]/20'
                            : 'bg-zinc-50 hover:bg-red-50/60 border-zinc-200 text-zinc-800'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: c.hex || '#D63A3A' }}
                        />
                        <span>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Category-Specific Highlight Badges */}
            {(() => {
              const cat = (product.category || '').toLowerCase();
              const badges = cat.includes('exercise')
                ? ['Smooth Writing Paper', 'Durable Stiff Cover', 'School & Bulk Ready']
                : cat.includes('bahasha') || cat.includes('envelope')
                ? ['Heavy Kraft Paper', 'Precision Die-Cut', 'Bulk Carton Savings']
                : cat.includes('register')
                ? ['Archival Hardcover', 'Numbered Ledger Format', 'Institutional Grade']
                : cat.includes('counter')
                ? ['70 GSM Bleed-Proof', 'Thread-Sewn Spine', 'Factory Carton Rate']
                : ['Genuine OMEGA Quality', 'Ready Stock Dispatch', 'Wholesale & Retail'];

              return (
                <div className="flex flex-wrap gap-2 pt-1">
                  {badges.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-semibold"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-[#D63A3A]" />
                      <span>{b}</span>
                    </span>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Right (7 cols): Full-Width Responsive Specifications Matrix */}
          <div className="lg:col-span-7">
            {(() => {
              const specItems: Array<{ label: string; value: string }> = [];
              const seenLabels = new Set<string>();
              const pushSpec = (label: string, value?: string | number | null) => {
                const valStr = value !== undefined && value !== null ? String(value).trim() : '';
                const key = label.trim().toLowerCase();
                if (!valStr || seenLabels.has(key)) return;
                seenLabels.add(key);
                specItems.push({ label, value: valStr });
              };

              if (Array.isArray(product.specifications)) {
                product.specifications.forEach((s) => pushSpec(s.label, s.value));
              }
              pushSpec(language === 'sw' ? 'Kategoria' : 'Category', product.category);
              pushSpec(language === 'sw' ? 'Kurasa' : 'Pages / Capacity', product.pageCount);
              pushSpec(language === 'sw' ? 'Quire' : 'Quire', product.quire);
              pushSpec(language === 'sw' ? 'Aina ya Karatasi' : 'Paper Grade', product.paperType);
              pushSpec(language === 'sw' ? 'Ufungaji / Mshono' : 'Binding', product.binding);
              pushSpec(language === 'sw' ? 'Katoni / Pakiti' : 'Packaging', product.packaging);
              pushSpec(language === 'sw' ? 'Usafirishaji' : 'Dispatch', product.dispatchTime);
              pushSpec('Barcode (EAN-13)', product.barcode);

              if (specItems.length === 0) return null;

              return (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#202124]">
                    {language === 'sw' ? 'Vipimo vya Bidhaa' : 'Product Specifications'}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {specItems.map((spec) => (
                      <div
                        key={spec.label}
                        className="px-3 py-2 rounded-lg bg-zinc-50/70 border border-zinc-200/80 flex flex-col justify-center min-w-0"
                      >
                        <span className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-500 leading-tight truncate">
                          {spec.label}
                        </span>
                        <span className="text-[11.5px] font-bold text-zinc-900 mt-0.5 leading-snug break-words">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </section>

        {/* ===================================================================== */}
        {/* STAR-BASED PRODUCT RATINGS & CUSTOMER REVIEWS SECTION                 */}
        {/* ===================================================================== */}
        <div id="reviews" className="pt-8 border-t border-[#e8eaed] scroll-mt-24">
          <ProductReviewsSection product={product} />
        </div>

        {/* ===================================================================== */}
        {/* RELATED COMPLEMENTARY PRODUCTS SECTION                                */}
        {/* ===================================================================== */}
        {relatedProducts.length > 0 && (
          <section className="pt-10 border-t border-[#e8eaed] space-y-6">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5f6368] block">
                  Frequently Purchased Together
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#202124] tracking-tight mt-0.5">
                  Complementary Books &amp; Stationery
                </h2>
              </div>
              <Link
                to={`/catalog?category=${encodeURIComponent(product.category)}`}
                className="text-xs sm:text-sm font-semibold text-[#D63A3A] hover:underline inline-flex items-center gap-1"
              >
                <span>View Full Catalog →</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ======================================================================= */}
      {/* HIGH-RES IMAGE LIGHTBOX MODAL                                           */}
      {/* ======================================================================= */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="absolute -top-12 right-0 p-2 text-white hover:text-zinc-300 transition-colors cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-8 h-8" />
            </button>

            <div className="w-full max-h-[75vh] bg-white rounded-2xl p-6 sm:p-10 flex items-center justify-center">
              <img
                src={currentImageSrc}
                alt={product.name}
                className="max-h-[65vh] max-w-full object-contain mix-blend-multiply"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2 mt-4 overflow-x-auto p-2">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white overflow-hidden border-2 transition-all p-1 cursor-pointer ${
                      selectedImageIdx === idx
                        ? 'border-[#D63A3A] scale-105'
                        : 'border-white/30 opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailsPage;
