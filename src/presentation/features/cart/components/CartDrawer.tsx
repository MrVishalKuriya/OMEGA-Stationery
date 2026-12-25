import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  ShoppingBag,
  ArrowRight,
  MessageCircle,
  Truck,
  CheckCircle2,
  Copy,
  Check,
  Package,
  Layers,
  BookOpen,
  FileText,
  Plus,
  Minus,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/types/store';
import { toast } from 'sonner';
import { getProductImageSrc } from '@/components/ProductImage';
import {
  getProductFamilyOptions,
  normalizeQuireBadge,
  ResolvedProductOption,
} from '@/utils/productVariants';

export const CartDrawer: React.FC = () => {
  const {
    currentUser,
    products,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    detailedCart,
    cartItemCount,
    subtotal,
    estimatedDelivery,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    addToCart,
    storeConfig,
    language,
  } = useStore();

  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  const currency = storeConfig.currencySymbol || 'TSh';
  const freeThreshold = storeConfig.freeDeliveryThreshold || 150000;
  const progressPercent = Math.min(100, Math.round((subtotal / freeThreshold) * 100));
  const remainingForFree = Math.max(0, freeThreshold - subtotal);

  // Formatted WhatsApp order message
  const cleanWhatsappDigits = (storeConfig.whatsappNumber || '255624265480').replace(/\D/g, '');
  const itemsText = detailedCart
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.product.name} (SKU: ${item.product.sku}) — Qty: ${item.quantity} × ${currency} ${item.effectiveUnitPrice.toLocaleString()} = ${currency} ${item.lineTotal.toLocaleString()}`
    )
    .join('\n');

  const rawOrderSummary =
    `*${storeConfig.businessName || 'OMEGA STATIONERY'} — ORDER*\n` +
    `----------------------------------------\n` +
    `${itemsText}\n\n` +
    `Subtotal: ${currency} ${subtotal.toLocaleString()}\n` +
    `Delivery: ${estimatedDelivery === 0 ? 'FREE' : `${currency} ${estimatedDelivery.toLocaleString()}`}\n` +
    `*Total: ${currency} ${cartTotal.toLocaleString()}*`;

  const whatsappCheckoutUrl = `https://wa.me/${cleanWhatsappDigits}?text=${encodeURIComponent(
    rawOrderSummary
  )}`;

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(rawOrderSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied!');
  };

  const handleRemoveWithUndo = (productId: string, productName: string, qty: number) => {
    removeFromCart(productId);
    toast('Removed', {
      description: productName,
      action: {
        label: 'Undo',
        onClick: () => addToCart(productId, qty),
      },
    });
  };

  const handleSwitchCartItemVariant = (
    currentProductId: string,
    currentQty: number,
    targetOption: ResolvedProductOption
  ) => {
    if (!targetOption.targetProduct || targetOption.targetProduct.id === currentProductId) return;
    removeFromCart(currentProductId);
    addToCart(targetOption.targetProduct.id, currentQty);
    toast.success(`${targetOption.shortLabel} · ${formatPrice(targetOption.price, currency)}`);
  };

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <motion.div
          key="cart-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 overflow-hidden bg-black/55 backdrop-blur-sm flex justify-end"
          onClick={() => setIsCartDrawerOpen(false)}
        >
          <motion.div
            key="cart-drawer-panel"
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : { type: 'spring', stiffness: 360, damping: 34 }
            }
            className="relative w-full max-w-[370px] sm:max-w-[396px] bg-[var(--bg)]/96 backdrop-blur-2xl h-full shadow-2xl flex flex-col justify-between overflow-hidden border-l border-[var(--border)] text-[var(--text)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* ================= 1. CLEAN MODERN HEADER ================= */}
            <div className="bg-white px-4 py-3.5 border-b border-stone-200/90 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-stone-100 border border-stone-200 text-stone-800 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-[#dc2626]" />
                </div>
                <div className="leading-tight">
                  <h2 className="font-sans text-sm font-bold text-[#111113] tracking-tight">
                    {language === 'sw' ? 'Kikapu Chako' : 'Your Cart'}
                  </h2>
                  {currentUser && (
                    <p className="text-[11px] text-stone-500 font-medium tabular-nums">
                      {cartItemCount}{' '}
                      {language === 'sw'
                        ? cartItemCount === 1 ? 'bidhaa' : 'bidhaa'
                        : cartItemCount === 1 ? 'item' : 'items'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {currentUser && detailedCart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      toast('Bag cleared');
                    }}
                    title="Clear bag"
                    aria-label="Clear bag"
                    className="px-2 h-8 rounded-lg text-[11px] font-semibold text-stone-500 hover:text-red-600 hover:bg-red-50 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-[#111113] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* ================= 2. CLEAN FREE DELIVERY BAR ================= */}
            {currentUser && (
              <div className="bg-stone-50 px-4 py-2.5 border-b border-stone-200/80 space-y-1.5 shrink-0">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-stone-700">
                    {remainingForFree > 0 ? (
                      <Truck className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    {remainingForFree > 0
                      ? language === 'sw'
                        ? `Ongeza ${formatPrice(remainingForFree, currency)} kwa usafirishaji bure`
                        : `Add ${formatPrice(remainingForFree, currency)} for Free Delivery`
                      : language === 'sw'
                      ? 'Usafirishaji wa bure umefunguliwa!'
                      : 'Free Delivery unlocked!'}
                  </span>
                </div>
                <div className="w-full bg-stone-200/80 rounded-full h-1.5 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className={`h-full rounded-full ${
                      remainingForFree > 0 ? 'bg-[#111113]' : 'bg-emerald-500'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* ================= 3. CLEAN CART ITEMS LIST ================= */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 bg-[#F8F7F4]">
              {!currentUser ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-28 h-24 mx-auto flex items-center justify-center">
                    <svg
                      viewBox="0 0 160 120"
                      className="w-full h-full"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <ellipse cx="84" cy="106" rx="44" ry="6" fill="#EFECE6" />
                      <rect x="74" y="12" width="18" height="22" rx="3" fill="#D63A3A" />
                      <rect x="77" y="16" width="12" height="3" rx="1" fill="#FFFFFF" />
                      <path
                        d="M46 30H58L66 76H114L122 42H61"
                        stroke="#D0CCC3"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="#F7F5F0"
                      />
                      <circle cx="72" cy="90" r="6" fill="#C4C0B7" />
                      <circle cx="106" cy="90" r="6" fill="#C4C0B7" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-[var(--text)]">
                      {language === 'sw' ? 'Bidhaa za Kikapu Hazionekani?' : 'Missing Cart items?'}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {language === 'sw'
                        ? 'Ingia kwenye akaunti yako kuona kikapu chako.'
                        : 'Login to see the items you added previously'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/login');
                    }}
                    className="w-full max-w-[180px] py-2.5 rounded-lg bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    {language === 'sw' ? 'Ingia (Login)' : 'Login'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/catalog');
                    }}
                    className="text-xs font-semibold text-[#D63A3A] hover:underline cursor-pointer"
                  >
                    {language === 'sw' ? 'Endelea Kununua' : 'Continue Shopping'}
                  </button>
                </div>
              ) : detailedCart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--surface-1)] border border-[var(--gold)]/35 flex items-center justify-center text-[var(--red)] shadow-sm">
                    <ShoppingBag className="w-6 h-6 stroke-[1.75]" />
                  </div>
                  <p className="text-sm font-bold text-[var(--text)]">
                    {language === 'sw' ? 'Kikapu Kiko Wazi' : 'Empty Bag'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/catalog');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--red)] hover:opacity-92 text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{language === 'sw' ? 'Katalogi' : 'Catalog'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                detailedCart.map((item) => {
                  const imgSrc = getProductImageSrc(item.product.image);
                  const familyOptions = getProductFamilyOptions(item.product, products).filter(
                    (opt) => opt.targetProduct
                  );
                  const qBadge = normalizeQuireBadge(
                    item.product.quire,
                    item.product.name,
                    item.product.category
                  );
                  const shortPages = item.product.pageCount
                    ? item.product.pageCount.replace(/\s*Pages/i, 'P')
                    : null;
                  const shortPack = item.product.packaging
                    ? item.product.packaging.match(/(\d+)\s*(?:Pcs|Boxes|Pkts|Sheets|Sets|Rolls)/i)?.[1]
                    : null;

                  return (
                    <div
                      key={item.product.id}
                      className="p-3 rounded-2xl bg-white border border-stone-200/90 shadow-2xs hover:border-stone-300 transition-colors space-y-2"
                    >
                      <div className="flex gap-2.5 items-center">
                        {/* Compact 52x52 Thumbnail */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsCartDrawerOpen(false);
                            navigate(`/product/${item.product.id}`);
                          }}
                          className="w-13 h-13 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-1 shrink-0 flex items-center justify-center overflow-hidden hover:border-[var(--red)] transition-colors cursor-pointer"
                        >
                          <img
                            src={imgSrc}
                            alt={item.product.name}
                            className="max-w-full max-h-full object-contain"
                            loading="lazy"
                          />
                        </button>

                        {/* Compact Info & Controls */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setIsCartDrawerOpen(false);
                                navigate(`/product/${item.product.id}`);
                              }}
                              className="text-left text-xs font-bold text-[var(--text)] hover:text-[var(--red)] transition-colors truncate cursor-pointer"
                            >
                              {language === 'sw' && item.product.nameSw
                                ? item.product.nameSw
                                : item.product.name}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveWithUndo(
                                  item.product.id,
                                  item.product.name,
                                  item.quantity
                                )
                              }
                              className="text-[var(--text-muted)] hover:text-[var(--red)] p-0.5 rounded transition-colors shrink-0 cursor-pointer"
                              title="Remove"
                              aria-label="Remove"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Micro Icon Chips */}
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            {qBadge && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[var(--red)]/10 text-[var(--red)] text-[9.5px] font-mono font-bold">
                                <BookOpen className="w-2.5 h-2.5" />
                                {qBadge}
                              </span>
                            )}
                            {shortPages && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--text-muted)] text-[9.5px] font-mono">
                                <FileText className="w-2.5 h-2.5" />
                                {shortPages}
                              </span>
                            )}
                            {shortPack && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--text-muted)] text-[9.5px] font-mono">
                                <Package className="w-2.5 h-2.5 text-[var(--gold)]" />
                                {shortPack}/Box
                              </span>
                            )}
                          </div>

                          {/* Stepper & Price on 1 Compact Line */}
                          <div className="flex items-center justify-between gap-2 mt-1.5">
                            <div className="inline-flex items-center border border-[var(--border)] rounded-lg bg-[var(--surface-2)] h-6 px-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.quantity <= 1) {
                                    handleRemoveWithUndo(
                                      item.product.id,
                                      item.product.name,
                                      item.quantity
                                    );
                                  } else {
                                    updateCartQuantity(item.product.id, item.quantity - 1);
                                  }
                                }}
                                className="w-5 h-5 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-1)] rounded transition-all cursor-pointer active:scale-90"
                                aria-label="Decrease"
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                              <span className="w-6 text-center text-[11px] font-mono font-extrabold text-[var(--text)] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(
                                    item.product.id,
                                    Math.min(999, item.quantity + 1)
                                  )
                                }
                                className="w-5 h-5 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-1)] rounded transition-all cursor-pointer active:scale-90"
                                aria-label="Increase"
                              >
                                <Plus className="w-2.5 h-2.5" />
                              </button>
                            </div>

                            <span className="text-xs font-black font-mono text-[var(--text)] tabular-nums">
                              {formatPrice(item.lineTotal, currency)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Ultra-Compact 1-Line Edition Pill Bar (e.g. Q2 | Q3 | Q4) */}
                      {familyOptions.length > 1 && (
                        <div className="pt-1.5 border-t border-[var(--border)]/70 flex items-center justify-between gap-1.5">
                          <span className="text-[9.5px] font-mono font-bold text-[var(--text-muted)] inline-flex items-center gap-1 shrink-0">
                            <Layers className="w-2.5 h-2.5 text-[var(--red)]" />
                          </span>
                          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                            {familyOptions.map((opt) => {
                              const isCurrent = opt.id === item.product.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    handleSwitchCartItemVariant(
                                      item.product.id,
                                      item.quantity,
                                      opt
                                    )
                                  }
                                  title={`${opt.shortLabel} · ${formatPrice(opt.price, currency)}`}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border transition-all cursor-pointer whitespace-nowrap ${
                                    isCurrent
                                      ? 'bg-[var(--red)] text-white border-[var(--red)]'
                                      : 'bg-[var(--surface-2)] text-[var(--text)] border-[var(--border)] hover:border-[var(--gold)]'
                                  }`}
                                >
                                  {opt.shortLabel}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* ================= 4. CLEAR BILL SUMMARY & ACTIONS ================= */}
            {currentUser && detailedCart.length > 0 && (
              <div className="p-4 bg-white border-t border-stone-200 space-y-3 shrink-0 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
                {/* Itemized Bill Summary */}
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-stone-600">
                    <span>
                      {language === 'sw' ? 'Jumla ndogo' : 'Subtotal'} ({cartItemCount}{' '}
                      {cartItemCount === 1 ? 'item' : 'items'})
                    </span>
                    <span className="font-mono font-semibold text-stone-800 tabular-nums">
                      {formatPrice(subtotal, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-stone-600">
                    <span className="inline-flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-stone-400" />
                      {language === 'sw' ? 'Usafirishaji' : 'Delivery'}
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        estimatedDelivery === 0 ? 'text-emerald-600' : 'text-stone-800'
                      }`}
                    >
                      {estimatedDelivery === 0 ? 'Free' : formatPrice(estimatedDelivery, currency)}
                    </span>
                  </div>
                  <div className="pt-1.5 mt-1 border-t border-stone-200 flex items-center justify-between">
                    <span className="font-bold text-[#111113]">
                      {language === 'sw' ? 'Jumla ya Kulipa' : 'Total Payable'}
                    </span>
                    <span className="font-mono text-base font-black text-[#dc2626] tabular-nums">
                      {formatPrice(cartTotal, currency)}
                    </span>
                  </div>
                </div>

                {/* Clean Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/cart');
                    }}
                    className="flex-1 h-11 px-4 rounded-xl bg-[#111113] hover:bg-[#dc2626] text-white text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <span>{language === 'sw' ? 'Weka Oda' : 'Place Order'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={whatsappCheckoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-3.5 rounded-xl bg-[#25D366] hover:bg-[#1fa851] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs shrink-0"
                    title="Order via WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyOrder}
                    title={copied ? 'Copied!' : 'Copy order summary'}
                    aria-label="Copy order summary"
                    className="w-11 h-11 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
