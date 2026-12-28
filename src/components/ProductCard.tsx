import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Check,
  Plus,
  Minus,
  BellRing,
  Star,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { Product, ProductImageMeta, formatPrice } from '../types/store';
import { useStore } from '../context/StoreContext';
import { isProductSubscribedForAlert } from '../services/api';

interface ProductCardProps {
  product: Product;
}

const resolveImageSrc = (img: string | ProductImageMeta | undefined): string => {
  if (!img) return '/omega-hero-book.webp';
  return typeof img === 'string' ? img : img.src;
};

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const {
    addToCart,
    cart,
    currentUser,
    updateCartQuantity,
    removeFromCart,
    language,
    isInWishlist,
    toggleWishlist,
  } = useStore();

  const [justAdded, setJustAdded] = useState(false);
  const [hasAlertSubscription, setHasAlertSubscription] = useState<boolean>(() =>
    Boolean(isProductSubscribedForAlert(product.id))
  );

  useEffect(() => {
    setHasAlertSubscription(Boolean(isProductSubscribedForAlert(product.id)));
    const handleAlertUpdate = () => {
      setHasAlertSubscription(Boolean(isProductSubscribedForAlert(product.id)));
    };
    window.addEventListener('omega-stock-alert-updated', handleAlertUpdate);
    return () => {
      window.removeEventListener('omega-stock-alert-updated', handleAlertUpdate);
    };
  }, [product.id]);

  const effectivePrice =
    product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  const hasDiscount =
    Boolean(product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price);

  const discountPercentage = hasDiscount
    ? Math.round(((product.price - (product.discountPrice || 0)) / product.price) * 100)
    : 0;

  const isFavorited = isInWishlist ? isInWishlist(product.id) : false;
  const isOutOfStock =
    product.stockStatus === 'Out of Stock' ||
    (typeof product.stockQuantity === 'number' && product.stockQuantity <= 0);
  const productName = language === 'sw' && product.nameSw ? product.nameSw : product.name;

  const ratingValue =
    typeof product.rating === 'number' && product.rating > 0 ? product.rating.toFixed(1) : '4.9';
  const reviewCount =
    typeof product.reviewCount === 'number' && product.reviewCount > 0 ? product.reviewCount : 384;

  // Cart quantity state (hidden when logged out)
  const cartItem = cart?.find((item) => item.productId === product.id);
  const inCartQty = currentUser && cartItem ? cartItem.quantity : 0;

  const handleOpenProductPage = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigate(`/product/${product.id}`);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) {
      navigate(`/product/${product.id}`);
      return;
    }
    if (!currentUser) {
      navigate('/cart');
      return;
    }
    addToCart(product.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);

    toast.success(language === 'sw' ? 'Imeongezwa kwenye kikapu' : 'Added to cart', {
      description: productName,
      action: {
        label: language === 'sw' ? 'Tazama' : 'View Cart',
        onClick: () => navigate('/cart'),
      },
    });
  };

  const handleQtyChange = (e: React.MouseEvent, delta: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCartQty + delta <= 0) {
      removeFromCart(product.id);
      toast(language === 'sw' ? 'Imeondolewa kwenye kikapu' : 'Removed from cart', {
        action: {
          label: language === 'sw' ? 'Rudisha' : 'Undo',
          onClick: () => addToCart(product.id, 1),
        },
      });
    } else {
      updateCartQuantity(product.id, inCartQty + delta);
    }
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (toggleWishlist) {
      toggleWishlist(product.id);
      const wasFav = isFavorited;
      toast(wasFav ? 'Removed from wishlist' : 'Saved to wishlist', {
        action: {
          label: 'Undo',
          onClick: () => toggleWishlist(product.id),
        },
      });
    }
  };

  const imageUrl = resolveImageSrc(product.image);

  return (
    <div className="omega-card-container h-full">
      <motion.div
        whileHover={{ y: -3, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
        onClick={() => navigate(`/product/${product.id}`)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(`/product/${product.id}`);
          }
        }}
        className="omega-card-inner omega-hover-lift group relative bg-white rounded-lg p-2.5 sm:p-3 flex flex-col justify-between transition-all duration-200 h-full text-left border border-[#E6E0D5] hover:border-[#D63A3A]/50 shadow-[0_1px_4px_rgba(20,20,22,0.04)] hover:shadow-md cursor-pointer"
      >
        {/* Top Image Box: Full-Bleed Product Photo + Bottom-Left Rating Pill */}
        <div
          onClick={handleOpenProductPage}
          title={
            language === 'sw'
              ? 'Bonyeza kuona ukurasa kamili wa bidhaa'
              : 'Click to view full product page'
          }
          className="relative w-full aspect-square rounded-md overflow-hidden bg-white flex items-center justify-center cursor-pointer"
        >
          {/* Top-Right Floating Wishlist Button */}
          <div className="absolute top-2 right-2 z-20">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.88 }}
              animate={isFavorited ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              type="button"
              onClick={handleWishlistToggle}
              aria-label={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer border backdrop-blur-sm ${
                isFavorited
                  ? 'bg-[#D63A3A] border-[#D63A3A] text-white shadow-[0_4px_12px_rgba(214,58,58,0.32)] hover:bg-[#c03030]'
                  : 'bg-white/95 hover:bg-rose-50 text-zinc-500 hover:text-[#D63A3A] border-zinc-200/90 hover:border-[#D63A3A]/35 shadow-[0_2px_8px_rgba(0,0,0,0.06)]'
              }`}
            >
              <Heart
                size={15}
                strokeWidth={2.2}
                className={`transition-transform duration-200 ${
                  isFavorited ? 'fill-white text-white' : ''
                }`}
              />
            </motion.button>
          </div>

          {/* Top-Left OMEGA Books Palette Badges */}
          <div className="absolute top-2 left-2 z-20 flex flex-col gap-1 pointer-events-none">
            {isOutOfStock ? (
              <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[9px] sm:text-[10px] font-sans font-bold uppercase tracking-wider leading-tight shadow-2xs">
                {language === 'sw' ? 'Imeisha' : 'Out of Stock'}
              </span>
            ) : hasDiscount ? (
              <span className="px-2 py-0.5 rounded bg-[#D63A3A] text-white text-[9.5px] sm:text-[10px] font-sans font-bold uppercase tracking-wider leading-tight shadow-2xs">
                -{discountPercentage}%
              </span>
            ) : null}
          </div>

          {/* Full-Bleed Product Photo */}
          <img
            src={imageUrl}
            alt={productName}
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.fallbackApplied === '1') return;
              img.dataset.fallbackApplied = '1';
              img.src = 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/7a4db0228fea-omega-carton-box-branded.jpeg';
              img.classList.add('object-contain', 'p-4', 'opacity-70');
            }}
            className={`w-full h-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-105 select-none ${
              isOutOfStock ? 'opacity-70' : ''
            }`}
          />
        </div>

        {/* Middle Content: Brand + Title + OMEGA Assured + Price */}
        <div className="mt-2.5 space-y-1 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-sans font-semibold text-zinc-500 uppercase tracking-wider truncate">
                {product.pageCount
                  ? `${product.pageCount}${product.packaging ? ` · ${product.packaging}` : ''}`
                  : product.packaging
                  ? `${product.category} · ${product.packaging}`
                  : product.category || 'OMEGA Stationery'}
              </span>
            </div>

            <Link
              to={`/product/${product.id}`}
              onClick={(e) => e.stopPropagation()}
              className="omega-card-title font-sans text-[14px] sm:text-[15px] font-bold text-[#161518] hover:text-[#D63A3A] line-clamp-2 leading-snug transition-colors block mt-1"
              title={productName}
            >
              {productName}
            </Link>

            {/* Rating & Reviews Row */}
            <Link
              to={`/product/${product.id}#reviews`}
              onClick={(e) => e.stopPropagation()}
              className="mt-1.5 inline-flex items-center gap-1.5 group/rev"
            >
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10.5px] font-sans font-bold leading-none">
                <span>{ratingValue}</span>
                <Star className="w-2.5 h-2.5 fill-white text-white shrink-0" />
              </span>
              <span className="text-[11px] font-sans font-medium text-zinc-500 group-hover/rev:text-[#D63A3A] transition-colors">
                {reviewCount.toLocaleString()} {language === 'sw' ? 'maoni' : 'reviews'}
              </span>
            </Link>
          </div>

          {/* Price Row & Action Button */}
          <div className="pt-2">
            <div className="flex items-center justify-between gap-1.5">
              {/* Price Block */}
              <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
                <span className="omega-card-price text-[16px] sm:text-[18px] font-sans font-extrabold text-[#161518] tabular-nums tracking-tight leading-none">
                  {formatPrice(effectivePrice, 'TSh')}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-[10.5px] text-zinc-400 line-through font-sans tabular-nums leading-none">
                      {formatPrice(product.price, 'TSh')}
                    </span>
                    <span className="text-[10.5px] font-sans font-bold text-[#D63A3A] leading-none">
                      {discountPercentage}% off
                    </span>
                  </>
                )}
              </div>

              {/* Action Button */}
              <div className="flex items-center shrink-0">
                {isOutOfStock ? (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={handleOpenProductPage}
                    aria-label="Notify me when back in stock"
                    className={`h-7 sm:h-8 px-2.5 rounded-md flex items-center justify-center gap-1 font-sans text-[10px] sm:text-[11px] font-bold transition-all duration-200 cursor-pointer shadow-2xs ${
                      hasAlertSubscription
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#25D366] hover:bg-[#1ebe5d] text-white'
                    }`}
                  >
                    {hasAlertSubscription ? (
                      <>
                        <Check size={11} strokeWidth={2.5} />
                        <span>{language === 'sw' ? 'Imewekwa' : 'Alert'}</span>
                      </>
                    ) : (
                      <>
                        <BellRing size={11} strokeWidth={2.2} />
                        <span>{language === 'sw' ? 'Nijulishe' : 'Notify'}</span>
                      </>
                    )}
                  </motion.button>
                ) : inCartQty > 0 ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 bg-red-50 rounded-md px-1 py-0.5 border border-red-200"
                  >
                    <button
                      type="button"
                      onClick={(e) => handleQtyChange(e, -1)}
                      className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-zinc-700 hover:bg-white rounded transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={11} strokeWidth={2.5} />
                    </button>
                    <span className="text-xs font-sans font-bold text-[#161518] px-1 tabular-nums">
                      {inCartQty}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleQtyChange(e, 1)}
                      className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-zinc-700 hover:bg-white rounded transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus size={11} strokeWidth={2.5} />
                    </button>
                  </div>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={handleQuickAdd}
                    title="Add to cart"
                    aria-label="Add to cart"
                    className={`h-7 sm:h-8 px-2.5 sm:px-3 rounded-md flex items-center justify-center gap-1 font-sans text-[10.5px] sm:text-[11px] font-bold text-white transition-all duration-200 cursor-pointer ${
                      justAdded
                        ? 'bg-emerald-600 shadow-2xs'
                        : 'bg-[#161518] hover:bg-[#D63A3A] shadow-2xs'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {justAdded ? (
                        <motion.div
                          key="check"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          className="flex items-center gap-1"
                        >
                          <Check size={12} strokeWidth={2.5} />
                          <span>{language === 'sw' ? 'Sawa' : 'Added'}</span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="bag"
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          className="flex items-center gap-1"
                        >
                          <ShoppingBag size={12} strokeWidth={2.2} />
                          <span>{language === 'sw' ? 'Weka' : 'Add'}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProductCard;
