import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Wrench,
  X,
  Archive,
  Trash2,
  Star,
  Info,
  Plus,
  Minus,
  CheckCircle2,
  Truck,
  MapPin,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/context/StoreContext';
import {
  CustomerOrderInput,
  DemoOrderRecord,
  Product,
  ProductImageMeta,
  formatPrice,
} from '@/types/store';
import { SEOHead } from '@/components/SEOHead';
import { TRANSLATIONS } from '@/data/translations';
import { CheckoutForm } from '../components/CheckoutForm';
import { DeliveryLocationData } from '@/presentation/common/layout/navbar/DeliveryLocationDrawer';

const resolveImageSrc = (img: string | ProductImageMeta | undefined): string => {
  if (!img) return '/omega-hero-book.webp';
  return typeof img === 'string' ? img : img.src;
};

export const CartAndCheckoutPage: React.FC = () => {
  const {
    currentUser,
    products,
    detailedCart,
    subtotal,
    estimatedDelivery,
    storeConfig,
    language,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    recordDemoOrder,
  } = useStore();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const currency = storeConfig.currencySymbol || 'TSh';

  // Sync with the global DeliveryLocationDrawer selection
  const [selectedLocation, setSelectedLocation] = useState<DeliveryLocationData | null>(() => {
    try {
      const saved = localStorage.getItem('omega_selected_delivery_location');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleLocationChange = (e: Event) => {
      const customEvt = e as CustomEvent<DeliveryLocationData>;
      if (customEvt.detail) {
        setSelectedLocation(customEvt.detail);
      }
    };
    window.addEventListener('omega-delivery-location-changed', handleLocationChange);
    return () => {
      window.removeEventListener('omega-delivery-location-changed', handleLocationChange);
    };
  }, []);

  // Dismissed protection plans per product id
  const [dismissedPlans, setDismissedPlans] = useState<Record<string, boolean>>({});
  // Saved for later items
  const [savedForLaterIds, setSavedForLaterIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('omega_saved_for_later_ids');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  // Toggle Place Order Checkout Modal
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [showPriceDetailsBreakup, setShowPriceDetailsBreakup] = useState(true);
  const [selectedWhatsAppNumber, setSelectedWhatsAppNumber] = useState<string>('255624265480');
  const [isSiteRatingOpen, setIsSiteRatingOpen] = useState(false);
  const [siteRatingStars, setSiteRatingStars] = useState<number>(5);
  const [siteRatingHover, setSiteRatingHover] = useState<number>(0);
  const [siteRatingComment, setSiteRatingComment] = useState('');
  const [siteRatingSubmitted, setSiteRatingSubmitted] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);

  const [formData, setFormData] = useState<CustomerOrderInput>({
    customerName: currentUser?.name || '',
    phoneNumber: currentUser?.phone || '',
    deliveryAddress: selectedLocation
      ? `${selectedLocation.area}, ${selectedLocation.region} (${selectedLocation.pinCode})`
      : '',
    fulfillmentType: 'Home Delivery',
    paymentPreference: 'Mobile Money (M-Pesa / Tigo / Airtel)',
    orderNotes: '',
  });

  useEffect(() => {
    if (selectedLocation) {
      setFormData((prev) => ({
        ...prev,
        deliveryAddress: `${selectedLocation.area}, ${selectedLocation.region} (${selectedLocation.pinCode})`,
      }));
    }
  }, [selectedLocation]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [, setGeneratedOrderRecord] = useState<DemoOrderRecord | null>(null);

  const effectiveDeliveryFee =
    detailedCart.length === 0
      ? 0
      : formData.fulfillmentType === 'In-Store Pickup'
      ? 0
      : estimatedDelivery;
  const finalTotal = subtotal + effectiveDeliveryFee;

  // Original MRP total & savings calculation
  const { totalMrp, totalSavings } = useMemo(() => {
    let mrp = 0;
    detailedCart.forEach((item) => {
      const unitOriginal =
        item.product.price > item.effectiveUnitPrice
          ? item.product.price
          : Math.round(item.effectiveUnitPrice * 1.18);
      mrp += unitOriginal * item.quantity;
    });
    return {
      totalMrp: mrp,
      totalSavings: Math.max(0, mrp - subtotal),
    };
  }, [detailedCart, subtotal]);

  // Curated 5-product lists for the 3 recommendation rows
  const cartProductIds = useMemo(
    () => new Set(detailedCart.map((item) => item.product.id)),
    [detailedCart]
  );

  const suggestedProducts = useMemo(() => {
    const nonCart = products.filter((p) => !cartProductIds.has(p.id));
    const source = nonCart.length >= 5 ? nonCart : products;
    return source.slice(0, 5);
  }, [products, cartProductIds]);

  const missedProducts = useMemo(() => {
    const bahashaAndRegisters = products.filter(
      (p) =>
        (p.category === 'Bahasha & Envelopes' ||
          p.category === 'Registers' ||
          p.category === 'Exercise Books') &&
        !cartProductIds.has(p.id)
    );
    const fallback = products.slice(3, 10);
    const combined = [...bahashaAndRegisters, ...fallback];
    const unique = combined.filter(
      (item, idx, self) => idx === self.findIndex((x) => x.id === item.id)
    );
    return unique.slice(0, 5);
  }, [products, cartProductIds]);

  const recentlyViewedProducts = useMemo(() => {
    const reversed = [...products].reverse();
    return reversed.slice(0, 5);
  }, [products]);

  const savedForLaterProducts = useMemo(
    () => products.filter((p) => savedForLaterIds.includes(p.id)),
    [products, savedForLaterIds]
  );

  const handleSaveForLater = (product: Product) => {
    removeFromCart(product.id);
    if (!savedForLaterIds.includes(product.id)) {
      const next = [product.id, ...savedForLaterIds];
      setSavedForLaterIds(next);
      try {
        localStorage.setItem('omega_saved_for_later_ids', JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    if (toggleWishlist) {
      toggleWishlist(product.id);
    }
    toast.success(`${product.name} saved for later`);
  };

  const handleMoveToCartFromSaved = (product: Product) => {
    const next = savedForLaterIds.filter((id) => id !== product.id);
    setSavedForLaterIds(next);
    try {
      localStorage.setItem('omega_saved_for_later_ids', JSON.stringify(next));
    } catch {
      // ignore
    }
    addToCart(product.id, 1);
    toast.success(`${product.name} moved to cart`);
  };

  const handleRemoveFromSaved = (productId: string) => {
    const next = savedForLaterIds.filter((id) => id !== productId);
    setSavedForLaterIds(next);
    try {
      localStorage.setItem('omega_saved_for_later_ids', JSON.stringify(next));
    } catch {
      // ignore
    }
    toast('Removed from Saved for Later');
  };

  const handleQuickAddRecommendation = (product: Product) => {
    addToCart(product.id, 1);
    toast.success(`Added ${product.name} to cart`);
  };

  const readableOrderSummary = useMemo(() => {
    const lines: string[] = [
      `*${storeConfig.businessName} — Order Request*`,
      `----------------------------------------`,
      `Customer Name: ${formData.customerName.trim() || '[Customer Name]'}`,
      `Contact Phone: ${formData.phoneNumber.trim() || '[Phone Number]'}`,
      `Delivery Type: ${formData.fulfillmentType}`,
      `Delivery Location: ${
        formData.fulfillmentType === 'In-Store Pickup'
          ? `In-Store Pickup (${storeConfig.shopAddress})`
          : formData.deliveryAddress.trim() || '[Location / City]'
      }`,
      `Payment Preference: ${formData.paymentPreference}`,
      `----------------------------------------`,
      `*Products Ordered:*`,
    ];

    detailedCart.forEach((item, index) => {
      lines.push(
        `${index + 1}. ${item.product.name} (${item.product.sku})`,
        `   Qty: ${item.quantity} × ${currency} ${item.effectiveUnitPrice.toLocaleString()} = ${currency} ${item.lineTotal.toLocaleString()}`
      );
    });

    lines.push(
      `----------------------------------------`,
      `Subtotal: ${currency} ${subtotal.toLocaleString()}`,
      `Delivery Fee: ${
        effectiveDeliveryFee === 0
          ? 'Free / In-Store'
          : `${currency} ${effectiveDeliveryFee.toLocaleString()}`
      }`,
      `*Total Amount: ${currency} ${finalTotal.toLocaleString()}*`
    );

    if (formData.orderNotes.trim()) {
      lines.push(`Notes / School: ${formData.orderNotes.trim()}`);
    }

    lines.push(
      `----------------------------------------`,
      `Please confirm availability, wholesale discounts, and delivery time.`
    );

    return lines.join('\n');
  }, [
    storeConfig.businessName,
    storeConfig.shopAddress,
    formData,
    detailedCart,
    subtotal,
    effectiveDeliveryFee,
    finalTotal,
    currency,
  ]);

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (formData.customerName.trim().length < 2) {
      nextErrors.customerName =
        language === 'sw'
          ? 'Tafadhali weka jina lako kamili.'
          : 'Please enter your full name (at least 2 characters).';
    }

    const digitsOnly = formData.phoneNumber.replace(/\D/g, '');
    if (digitsOnly.length < 9) {
      nextErrors.phoneNumber =
        language === 'sw'
          ? 'Tafadhali weka namba sahihi ya simu / WhatsApp.'
          : 'Please enter a valid phone or WhatsApp number.';
    }

    if (
      formData.fulfillmentType !== 'In-Store Pickup' &&
      formData.deliveryAddress.trim().length < 4
    ) {
      nextErrors.deliveryAddress =
        language === 'sw'
          ? 'Tafadhali weka eneo, mji au stendi ya kupokelea mzigo.'
          : 'Please specify your delivery address, city, or regional bus terminal.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const whatsappOrderUrl = `https://wa.me/${selectedWhatsAppNumber}?text=${encodeURIComponent(
    readableOrderSummary
  )}`;

  const handlePrepareOrderSummary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    const rec = recordDemoOrder(formData);
    setGeneratedOrderRecord(rec);
    setLastOrderId(rec?.orderReference || null);
    setIsCheckoutModalOpen(false);
    setSiteRatingSubmitted(false);
    setSiteRatingComment('');
    setSiteRatingStars(5);
    setIsSiteRatingOpen(true);
    if (typeof window !== 'undefined') {
      window.open(whatsappOrderUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSubmitSiteRating = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      rating: siteRatingStars,
      comment: siteRatingComment.trim(),
      order_ref: lastOrderId,
      customer_name: formData.customerName || currentUser?.name || 'Customer',
      created_at: new Date().toISOString(),
    };
    try {
      const existing = JSON.parse(localStorage.getItem('omega_site_ratings') || '[]');
      localStorage.setItem('omega_site_ratings', JSON.stringify([payload, ...existing].slice(0, 50)));
    } catch {}
    try {
      const { supabase } = await import('@/lib/supabase');
      await supabase.from('site_ratings').insert([payload]);
    } catch {}
    setSiteRatingSubmitted(true);
    toast.success(
      language === 'sw'
        ? `Asante kwa nyota ${siteRatingStars}!`
        : `Thank you for rating OMEGA ${siteRatingStars} ★!`
    );
    setTimeout(() => setIsSiteRatingOpen(false), 1600);
  };

  // ============================================================================
  // WITHOUT LOGIN: SHOW "Missing Cart items?" LOGIN SCREEN
  // ============================================================================
  if (!currentUser) {
    return (
      <div data-cms-section="cart-empty" className="bg-[#F1F3F6] min-h-[75vh] py-6 sm:py-10 px-3 sm:px-6 flex items-center justify-center font-sans">
        <SEOHead
          title="Shopping Cart — Login to View Cart | OMEGA Stationery Tanzania"
          description="Sign in to view your saved OMEGA Stationery cart items and wholesale carton orders."
        />
        <div className="w-full max-w-[1160px] bg-white rounded-lg border border-zinc-200/80 shadow-2xs py-14 sm:py-20 px-4 sm:px-8 text-center">
          <div className="w-36 h-28 mx-auto mb-4 flex items-center justify-center relative">
            <svg
              viewBox="0 0 160 120"
              className="w-full h-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <ellipse cx="84" cy="106" rx="44" ry="6" fill="#EFECE6" />
              <line x1="22" y1="44" x2="48" y2="44" stroke="#E0DCD3" strokeWidth="3" strokeLinecap="round" />
              <line x1="16" y1="58" x2="42" y2="58" stroke="#E0DCD3" strokeWidth="3" strokeLinecap="round" />
              <line x1="26" y1="72" x2="48" y2="72" stroke="#E0DCD3" strokeWidth="3" strokeLinecap="round" />
              <rect x="74" y="12" width="18" height="22" rx="3" fill="#D63A3A" />
              <rect x="77" y="16" width="12" height="3" rx="1" fill="#FFFFFF" />
              <circle cx="83" cy="25" r="3.5" stroke="#FFFFFF" strokeWidth="1.8" />
              <path
                d="M46 30H58L66 76H114L122 42H61"
                stroke="#D0CCC3"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="#F7F5F0"
              />
              <line x1="80" y1="52" x2="80" y2="66" stroke="#D0CCC3" strokeWidth="3" strokeLinecap="round" />
              <line x1="96" y1="52" x2="96" y2="66" stroke="#D0CCC3" strokeWidth="3" strokeLinecap="round" />
              <circle cx="72" cy="90" r="6" fill="#C4C0B7" />
              <circle cx="106" cy="90" r="6" fill="#C4C0B7" />
            </svg>
          </div>

          <h1 className="text-lg sm:text-xl font-bold text-[#161518] tracking-tight">
            {language === 'sw' ? 'Bidhaa za Kikapu Hazionekani?' : 'Missing Cart items?'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 max-w-md mx-auto">
            {language === 'sw'
              ? 'Ingia kwenye akaunti yako ili kuona vitabu na bidhaa ulizoweka kwenye kikapu.'
              : 'Login to see the stationery items and wholesale cartons you added previously.'}
          </p>

          <div className="mt-6 flex flex-col items-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center justify-center min-w-[160px] px-10 py-2.5 rounded-md bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-sm font-bold shadow-xs transition-colors"
            >
              {language === 'sw' ? 'Ingia (Login)' : 'Login'}
            </Link>

            <Link
              to="/catalog"
              className="text-xs sm:text-sm font-semibold text-[#2563EB] hover:underline transition-colors"
            >
              {language === 'sw' ? 'Endelea Kununua' : 'Continue Shopping'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const renderRecommendationRow = (
    title: string,
    subtitle: string | undefined,
    items: Product[]
  ) => (
    <div className="bg-white rounded-md border border-zinc-200/80 shadow-2xs p-4 sm:p-5 text-left">
      <div className="mb-3.5">
        <h2 className="text-sm sm:text-base font-bold text-[#1F2024]">{title}</h2>
        {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {items.map((prod) => {
          const effPrice =
            prod.discountPrice && prod.discountPrice > 0 && prod.discountPrice < prod.price
              ? prod.discountPrice
              : prod.price;
          const origPrice =
            prod.price > effPrice ? prod.price : Math.round(effPrice * 1.18);
          const discPct = Math.round(((origPrice - effPrice) / origPrice) * 100);
          const pName = language === 'sw' && prod.nameSw ? prod.nameSw : prod.name;

          return (
            <div
              key={prod.id}
              className="rounded-md border border-zinc-200/80 p-2.5 flex flex-col justify-between bg-white hover:shadow-sm transition-shadow"
            >
              <div>
                <Link
                  to={`/product/${prod.id}`}
                  className="block w-full aspect-square rounded overflow-hidden bg-[#FAF8F5] mb-2"
                >
                  <img
                    src={resolveImageSrc(prod.image)}
                    alt={pName}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <Link
                  to={`/product/${prod.id}`}
                  className="text-xs font-medium text-[#1F2024] hover:text-[#D63A3A] line-clamp-1 block"
                  title={pName}
                >
                  {pName}
                </Link>
                <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-xs font-extrabold text-[#1F2024]">
                    {formatPrice(effPrice, currency)}
                  </span>
                  <span className="text-[10.5px] text-zinc-400 line-through">
                    {origPrice.toLocaleString()}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-emerald-700">
                    {discPct}% off
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleQuickAddRecommendation(prod)}
                className="mt-2.5 w-full py-1.5 px-2 rounded border border-zinc-300 hover:border-[#2563EB] hover:bg-blue-50/40 text-[#2563EB] text-xs font-bold transition-colors cursor-pointer"
              >
                Add to cart
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div data-cms-section="cart-checkout" className="bg-[#F1F3F6] min-h-screen text-[#1F2024] py-4 sm:py-6 font-sans">
      <SEOHead
        title="Shopping Cart & Wholesale Order Summary | OMEGA Stationery Tanzania"
        description="Review your OMEGA Counter Books, Exercise Books, and Kraft Bahasha cart items, select your Tanzania delivery region, and place your order."
      />

      <div className="max-w-[1260px] mx-auto px-3 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* =================================================================== */}
          {/* LEFT MAIN COLUMN (8 Cols): Address Bar + Cart Items + Recommendations */}
          {/* =================================================================== */}
          <div className="lg:col-span-8 space-y-3.5">
            {/* 1. Top Delivery Address Strip ("From Saved Addresses" + "Enter Delivery Pincode") */}
            <div className="bg-white rounded-md border border-zinc-200/80 shadow-2xs px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0 text-left">
                {selectedLocation ? (
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-[#1F2024]">
                        Deliver to:{' '}
                        <span className="font-extrabold">
                          {selectedLocation.region} - {selectedLocation.pinCode}
                        </span>
                      </span>
                      {selectedLocation.tag && (
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 font-mono text-[9.5px] font-bold uppercase">
                          {selectedLocation.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-zinc-500 truncate mt-0.5">
                      {selectedLocation.area} · {selectedLocation.eta}
                    </p>
                  </div>
                ) : (
                  <span className="text-xs sm:text-sm font-bold text-[#1F2024]">
                    From Saved Addresses
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent('omega-open-location-drawer'))
                }
                className="px-3.5 py-2 rounded border border-zinc-300 hover:border-[#2563EB] text-[#2563EB] text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 bg-white"
              >
                {selectedLocation ? 'Change Address' : 'Enter Delivery Pincode'}
              </button>
            </div>

            {/* 2. Cart Items Card (or Empty Cart Notice) */}
            {detailedCart.length === 0 ? (
              <div className="bg-white rounded-md border border-zinc-200/80 shadow-2xs py-12 px-4 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-red-50 text-[#D63A3A] flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#1F2024]">
                  Your OMEGA cart is currently empty
                </h2>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  Add Counter Books (Q2–Q4), Classroom Exercise Books, or Kraft Bahasha from the suggestions below or browse our full catalog.
                </p>
                <div className="pt-1">
                  <Link
                    to="/catalog"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors"
                  >
                    <span>Shop Stationery Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                {detailedCart.map((item) => {
                  const prod = item.product;
                  const pName = language === 'sw' && prod.nameSw ? prod.nameSw : prod.name;
                  const origUnit =
                    prod.price > item.effectiveUnitPrice
                      ? prod.price
                      : Math.round(item.effectiveUnitPrice * 1.18);
                  const discPct = Math.round(
                    ((origUnit - item.effectiveUnitPrice) / origUnit) * 100
                  );
                  const ratingVal =
                    typeof prod.rating === 'number' && prod.rating > 0
                      ? prod.rating.toFixed(1)
                      : '4.9';
                  const revCount = prod.reviewCount || 1479;

                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-md border border-zinc-200/80 shadow-2xs overflow-hidden text-left"
                    >
                      {/* Main Product Info Row */}
                      <div className="p-4 sm:p-5 flex items-start gap-4">
                        {/* Left Thumbnail + Quantity Stepper */}
                        <div className="flex flex-col items-center gap-2.5 shrink-0">
                          <Link
                            to={`/product/${prod.id}`}
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden border border-zinc-200 bg-[#FAF8F5] block"
                          >
                            <img
                              src={resolveImageSrc(prod.image)}
                              alt={pName}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          {/* Quantity Stepper */}
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (item.quantity <= 1) {
                                  removeFromCart(prod.id);
                                } else {
                                  updateCartQuantity(prod.id, item.quantity - 1);
                                }
                              }}
                              aria-label="Decrease quantity"
                              className="w-6 h-6 rounded-full border border-zinc-300 hover:border-zinc-500 flex items-center justify-center text-zinc-700 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 h-6 rounded border border-zinc-300 flex items-center justify-center text-xs font-bold text-[#1F2024] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(prod.id, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-6 h-6 rounded-full border border-zinc-300 hover:border-zinc-500 flex items-center justify-center text-zinc-700 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Right Details */}
                        <div className="flex-1 min-w-0 space-y-1">
                          <Link
                            to={`/product/${prod.id}`}
                            className="text-sm sm:text-base font-bold text-[#1F2024] hover:text-[#D63A3A] line-clamp-1 block transition-colors"
                          >
                            {pName}
                          </Link>

                          <div className="text-xs text-zinc-500 font-mono">
                            {[prod.sku, prod.pageCount || prod.size].filter(Boolean).join(' · ')}
                          </div>

                          {/* Proper Fractional 5-Star Rating Row */}
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((starNum) => {
                                const fillPct = Math.max(
                                  0,
                                  Math.min(100, (Number(ratingVal) - (starNum - 1)) * 100)
                                );
                                return (
                                  <span
                                    key={starNum}
                                    className="relative inline-block w-3.5 h-3.5 shrink-0"
                                  >
                                    <Star className="w-3.5 h-3.5 fill-zinc-200 text-zinc-300 absolute inset-0" />
                                    {fillPct > 0 && (
                                      <span
                                        className="absolute inset-y-0 left-0 overflow-hidden"
                                        style={{ width: `${fillPct}%` }}
                                      >
                                        <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                                      </span>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                            <span className="text-xs font-bold text-emerald-700">
                              {Number(ratingVal).toFixed(1)}
                            </span>
                            <span className="text-xs text-zinc-500 font-medium">
                              • ({revCount.toLocaleString()})
                            </span>
                          </div>

                          {/* Price Row */}
                          <div className="pt-1 flex items-baseline gap-2 flex-wrap">
                            <span className="text-sm sm:text-base font-extrabold text-[#1F2024]">
                              {formatPrice(item.lineTotal, currency)}
                            </span>
                            <span className="text-xs text-zinc-400 line-through">
                              {formatPrice(origUnit * item.quantity, currency)}
                            </span>
                            <span className="text-xs font-bold text-emerald-700">
                              {discPct}% off
                            </span>
                            {item.quantity > 1 && (
                              <span className="text-[11px] font-mono text-zinc-500">
                                ({formatPrice(item.effectiveUnitPrice, currency)} / unit)
                              </span>
                            )}
                          </div>

                          {/* Pincode / Stock Dispatch Status */}
                          <div className="pt-1">
                            {!selectedLocation ? (
                              <button
                                type="button"
                                onClick={() =>
                                  window.dispatchEvent(
                                    new CustomEvent('omega-open-location-drawer')
                                  )
                                }
                                className="text-xs text-[#D63A3A] hover:underline font-medium cursor-pointer"
                              >
                                Enter pincode to see regional bus cargo ETA &amp; stock status
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                                <Truck className="w-3.5 h-3.5" />
                                <span>
                                  In Stock · Dispatch to {selectedLocation.region} (
                                  {selectedLocation.pinCode}) — {selectedLocation.eta}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* 3 Institutional Protection & Service Rows (Matches Reference Screenshot) */}
                      <div className="mx-4 mb-4 rounded-lg bg-[#FAFAFA] border border-zinc-200/80 divide-y divide-zinc-200/70">
                        {!dismissedPlans[`${prod.id}-plan1`] && (
                          <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <ShieldCheck className="w-4 h-4 text-zinc-700 mt-0.5 shrink-0" />
                              <div>
                                <div className="text-xs font-semibold text-[#1F2024]">
                                  Waterproof Carton Shrink-Wrap Protection Plan
                                </div>
                                <div className="text-[11.5px] font-medium text-emerald-700 mt-0.5">
                                  Included Free on Factory Cartons
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setDismissedPlans((prev) => ({
                                  ...prev,
                                  [`${prod.id}-plan1`]: true,
                                }))
                              }
                              aria-label="Dismiss row"
                              className="text-zinc-400 hover:text-zinc-700 p-1 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                        {!dismissedPlans[`${prod.id}-plan2`] && (
                          <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <Wrench className="w-4 h-4 text-zinc-700 mt-0.5 shrink-0" />
                              <div>
                                <div className="text-xs font-semibold text-[#1F2024]">
                                  Custom School Crest &amp; Cover Branding Setup
                                </div>
                                <div className="text-[11.5px] font-medium text-[#D63A3A] mt-0.5">
                                  Available for 500+ Books Tender Orders
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setDismissedPlans((prev) => ({
                                  ...prev,
                                  [`${prod.id}-plan2`]: true,
                                }))
                              }
                              aria-label="Dismiss row"
                              className="text-zinc-400 hover:text-zinc-700 p-1 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                        {!dismissedPlans[`${prod.id}-plan3`] && (
                          <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <ShieldCheck className="w-4 h-4 text-zinc-700 mt-0.5 shrink-0" />
                              <div>
                                <div className="text-xs font-semibold text-[#1F2024]">
                                  OMEGA 70 GSM Archival Quality Trust Shield
                                </div>
                                <div className="text-[11.5px] font-medium text-emerald-700 mt-0.5">
                                  100% Bleed-Proof Replacement Guarantee
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setDismissedPlans((prev) => ({
                                  ...prev,
                                  [`${prod.id}-plan3`]: true,
                                }))
                              }
                              aria-label="Dismiss row"
                              className="text-zinc-400 hover:text-zinc-700 p-1 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Bottom 2-Column Action Bar: [ Save for later | Remove ] */}
                      <div className="grid grid-cols-2 border-t border-zinc-200 divide-x divide-zinc-200 bg-white">
                        <button
                          type="button"
                          onClick={() => handleSaveForLater(prod)}
                          className="py-3 px-4 flex items-center justify-center gap-2 text-xs sm:text-[13px] font-bold text-zinc-700 hover:bg-zinc-50 hover:text-[#1F2024] transition-colors cursor-pointer"
                        >
                          <Archive className="w-4 h-4 text-zinc-500" />
                          <span>Save for later</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeFromCart(prod.id);
                            toast(`${pName} removed from cart`, {
                              action: {
                                label: 'Undo',
                                onClick: () => addToCart(prod.id, item.quantity),
                              },
                            });
                          }}
                          className="py-3 px-4 flex items-center justify-center gap-2 text-xs sm:text-[13px] font-bold text-zinc-700 hover:bg-red-50/50 hover:text-[#D63A3A] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-zinc-500" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Saved For Later Section (if user clicked "Save for later") */}
            {savedForLaterProducts.length > 0 && (
              <div className="bg-white rounded-md border border-zinc-200/80 shadow-2xs p-4 sm:p-5 text-left space-y-3">
                <h3 className="text-sm sm:text-base font-bold text-[#1F2024]">
                  Saved For Later ({savedForLaterProducts.length})
                </h3>
                <div className="divide-y divide-zinc-200/70">
                  {savedForLaterProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={resolveImageSrc(prod.image)}
                          alt={prod.name}
                          className="w-14 h-14 rounded object-cover border border-zinc-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/product/${prod.id}`}
                            className="text-xs sm:text-sm font-bold text-[#1F2024] hover:text-[#D63A3A] truncate block"
                          >
                            {prod.name}
                          </Link>
                          <span className="text-xs font-extrabold text-[#1F2024] block mt-0.5">
                            {formatPrice(prod.discountPrice || prod.price, currency)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveToCartFromSaved(prod)}
                          className="px-3 py-1.5 rounded border border-[#2563EB] text-[#2563EB] hover:bg-blue-50 text-xs font-bold cursor-pointer"
                        >
                          Move to cart
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFromSaved(prod.id)}
                          className="p-1.5 text-zinc-400 hover:text-[#D63A3A] cursor-pointer"
                          aria-label="Remove saved item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Recommendation Row 1: "Suggested for You" */}
            {renderRecommendationRow(
              'Suggested for You',
              'Based on Your Activity',
              suggestedProducts
            )}

            {/* 4. Recommendation Row 2: "Items you may have missed" */}
            {renderRecommendationRow(
              'Items you may have missed',
              undefined,
              missedProducts
            )}

            {/* 5. Recommendation Row 3: "Recently Viewed" */}
            {renderRecommendationRow(
              'Recently Viewed',
              undefined,
              recentlyViewedProducts
            )}
          </div>

          {/* =================================================================== */}
          {/* RIGHT STICKY COLUMN (4 Cols): Trust Banner + Price Details + Place Order */}
          {/* =================================================================== */}
          <div className="lg:col-span-4 space-y-3.5 lg:sticky lg:top-28">
            {/* Top Security Trust Strip */}
            <div className="flex items-center gap-2.5 px-2 py-1 text-left text-zinc-500">
              <ShieldCheck className="w-6 h-6 text-zinc-400 shrink-0 stroke-[1.8]" />
              <p className="text-xs font-semibold leading-snug text-zinc-500">
                Safe and secure payments. Easy returns. 100% Authentic products.
              </p>
            </div>

            {/* Right Order Summary & Place Order Card */}
            <div className="bg-white rounded-md border border-zinc-200/80 shadow-2xs p-4 sm:p-5 text-left space-y-4">
              {/* Pincode / Delivery Availability Status Message */}
              {!selectedLocation ? (
                <div className="text-xs font-semibold text-[#1F2024] flex items-center justify-between gap-2">
                  <span>Please select your delivery pincode / region</span>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(new CustomEvent('omega-open-location-drawer'))
                    }
                    className="text-[#2563EB] font-bold hover:underline cursor-pointer shrink-0"
                  >
                    Select
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50/70 px-3 py-2 rounded border border-emerald-200/70">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Delivering to {selectedLocation.region} ({selectedLocation.pinCode})
                  </span>
                </div>
              )}

              {/* Price Details Breakdown */}
              {detailedCart.length > 0 && showPriceDetailsBreakup && (
                <div className="pt-2 border-t border-zinc-100 space-y-2.5 text-xs">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400">
                    PRICE DETAILS ({detailedCart.length}{' '}
                    {detailedCart.length === 1 ? 'Item' : 'Items'})
                  </div>

                  <div className="flex items-center justify-between text-zinc-700">
                    <span>Total MRP</span>
                    <span className="font-mono">{formatPrice(totalMrp, currency)}</span>
                  </div>

                  <div className="flex items-center justify-between text-emerald-700 font-semibold">
                    <span>Wholesale / Storefront Discount</span>
                    <span className="font-mono">- {formatPrice(totalSavings, currency)}</span>
                  </div>

                  <div className="flex items-center justify-between text-zinc-700">
                    <span>Regional Bus Cargo / Delivery</span>
                    <span className="font-mono font-semibold text-emerald-700">
                      {effectiveDeliveryFee === 0
                        ? 'FREE'
                        : formatPrice(effectiveDeliveryFee, currency)}
                    </span>
                  </div>

                  <div className="pt-2.5 border-t border-dashed border-zinc-200 flex items-center justify-between text-sm font-extrabold text-[#1F2024]">
                    <span>Total Amount</span>
                    <span className="font-mono">{formatPrice(finalTotal, currency)}</span>
                  </div>

                  {totalSavings > 0 && (
                    <div className="pt-1 text-[11.5px] font-bold text-emerald-700">
                      You will save {formatPrice(totalSavings, currency)} on this order
                    </div>
                  )}
                </div>
              )}

              {/* Total + Place Order Action Row (Matches Reference Screenshot Right Card) */}
              <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-extrabold text-[#1F2024] tabular-nums">
                    {detailedCart.length === 0 ? '0' : formatPrice(finalTotal, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPriceDetailsBreakup((prev) => !prev)}
                    title="Toggle Price Breakdown"
                    className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={detailedCart.length === 0}
                  onClick={() => setIsCheckoutModalOpen(true)}
                  className={`px-6 py-2.5 rounded font-bold text-xs sm:text-sm transition-all ${
                    detailedCart.length === 0
                      ? 'bg-zinc-400 text-white cursor-not-allowed'
                      : 'bg-[#D63A3A] hover:bg-[#B91C1C] text-white shadow-xs cursor-pointer'
                  }`}
                >
                  Place order
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* PLACE ORDER / WHATSAPP & M-PESA DISPATCH CONFIRMATION MODAL           */}
      {/* ===================================================================== */}
      {isCheckoutModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-label="Complete Your Order"
        >
          <div className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-white rounded-xl border border-zinc-200 shadow-2xl p-4 sm:p-6 text-left">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#D63A3A]" />
                <h2 className="text-base sm:text-lg font-extrabold text-[#1F2024]">
                  Confirm Delivery &amp; Place Order
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <CheckoutForm
              formData={formData}
              setFormData={setFormData}
              selectedWhatsAppNumber={selectedWhatsAppNumber}
              setSelectedWhatsAppNumber={setSelectedWhatsAppNumber}
              errors={errors}
              onSubmit={handlePrepareOrderSummary}
              subtotal={subtotal}
              effectiveDeliveryFee={effectiveDeliveryFee}
              finalTotal={finalTotal}
              currency={currency}
              language={language}
              t={t}
            />
          </div>
        </div>
      )}

      {/* Post-Order 1–5 Star Website Rating Card */}
      {isSiteRatingOpen && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-white rounded-2xl border border-zinc-200 shadow-2xl p-4 sm:p-5 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#D63A3A]">
                {language === 'sw' ? 'TATHMINI YA TOVUTI' : 'RATE YOUR EXPERIENCE'}
              </p>
              <h3 className="text-sm font-bold text-[#161518] mt-0.5">
                {language === 'sw'
                  ? 'Je, umefurahia kuagiza OMEGA?'
                  : 'How was ordering on OMEGA?'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsSiteRatingOpen(false)}
              aria-label="Close rating card"
              className="p-1 rounded-lg hover:bg-zinc-100 text-zinc-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {siteRatingSubmitted ? (
            <div className="py-5 text-center space-y-1.5">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="text-xs font-bold text-emerald-800">
                {language === 'sw'
                  ? 'Asante sana kwa maoni yako!'
                  : 'Thank you for your feedback!'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitSiteRating} className="mt-3 space-y-3">
              <div
                className="flex items-center justify-center gap-1.5"
                onMouseLeave={() => setSiteRatingHover(0)}
              >
                {[1, 2, 3, 4, 5].map((s) => {
                  const active = s <= (siteRatingHover || siteRatingStars);
                  return (
                    <button
                      key={s}
                      type="button"
                      onMouseEnter={() => setSiteRatingHover(s)}
                      onClick={() => setSiteRatingStars(s)}
                      aria-label={`Rate ${s} stars`}
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                        active
                          ? 'bg-amber-50 border-amber-300 scale-105'
                          : 'bg-zinc-50 border-zinc-200 hover:border-amber-200'
                      }`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          active ? 'fill-amber-400 text-amber-400' : 'text-zinc-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={siteRatingComment}
                onChange={(e) => setSiteRatingComment(e.target.value)}
                placeholder={
                  language === 'sw'
                    ? 'Maoni mafupi (hiari)...'
                    : 'Quick feedback (optional)...'
                }
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 focus:bg-white focus:outline-none focus:border-[#D63A3A] text-xs"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#161518] hover:bg-[#D63A3A] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {language === 'sw'
                  ? `Tuma Nyota ${siteRatingStars}`
                  : `Submit ${siteRatingStars}★ Rating`}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default CartAndCheckoutPage;
