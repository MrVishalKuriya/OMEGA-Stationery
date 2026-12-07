import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { CustomerOrderInput, DemoOrderRecord } from '@/types/store';
import { SEOHead } from '@/components/SEOHead';
import { TRANSLATIONS } from '@/data/translations';
import { CartEmptyState } from '../components/CartEmptyState';
import { CartItemList } from '../components/CartItemList';
import { CheckoutForm } from '../components/CheckoutForm';
import { AppStepper } from '@/components/ui/ReactBitsAppUI';

export const CartAndCheckoutPage: React.FC = () => {
  const {
    currentUser,
    detailedCart,
    subtotal,
    estimatedDelivery,
    storeConfig,
    language,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    recordDemoOrder,
  } = useStore();

  const t = TRANSLATIONS[language];
  const [selectedWhatsAppNumber, setSelectedWhatsAppNumber] = useState<string>('255624265480');

  const [formData, setFormData] = useState<CustomerOrderInput>({
    customerName: '',
    phoneNumber: '',
    deliveryAddress: '',
    fulfillmentType: 'Home Delivery',
    paymentPreference: 'Mobile Money (M-Pesa / Tigo / Airtel)',
    orderNotes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [, setGeneratedOrderRecord] = useState<DemoOrderRecord | null>(null);

  const effectiveDeliveryFee =
    formData.fulfillmentType === 'In-Store Pickup' ? 0 : estimatedDelivery;
  const finalTotal = subtotal + effectiveDeliveryFee;
  const currency = storeConfig.currencySymbol || 'TSh';

  const checkoutStepIndex = useMemo(() => {
    const hasContact =
      formData.customerName.trim().length >= 2 &&
      formData.phoneNumber.replace(/\D/g, '').length >= 9;
    const hasDelivery =
      formData.fulfillmentType === 'In-Store Pickup' ||
      formData.deliveryAddress.trim().length >= 4;
    if (hasContact && hasDelivery) return 2;
    if (hasContact) return 1;
    return 0;
  }, [formData]);

  const checkoutSteps = useMemo(
    () => [
      {
        id: 'bag',
        label: language === 'sw' ? 'Kagua Kikapu' : 'Review Bag',
        description: language === 'sw' ? 'Idadi na bidhaa' : 'Items & quantities',
      },
      {
        id: 'details',
        label: language === 'sw' ? 'Usafiri & Dawati' : 'Delivery & Desk',
        description: language === 'sw' ? 'Mawasiliano na mkoa' : 'Contact & dispatch',
      },
      {
        id: 'invoice',
        label: language === 'sw' ? 'Tuma WhatsApp' : 'Confirm Invoice',
        description: language === 'sw' ? 'Oda ya moja kwa moja' : 'Direct WhatsApp dispatch',
      },
    ],
    [language]
  );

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
    if (typeof window !== 'undefined') {
      window.open(whatsappOrderUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // ============================================================================
  // WITHOUT LOGIN: SHOW "Missing Cart items?" LOGIN SCREEN (MATCHES REFERENCE UI)
  // ============================================================================
  if (!currentUser) {
    return (
      <div className="bg-[#F7F4EE] min-h-[75vh] py-6 sm:py-10 px-3 sm:px-6 flex items-center justify-center font-sans">
        <SEOHead
          title="Shopping Cart — Login to View Cart | OMEGA Stationery Tanzania"
          description="Sign in to view your saved OMEGA Stationery cart items and wholesale carton orders."
        />
        <div className="w-full max-w-[1160px] bg-white rounded-xl border border-[#E6E0D5] shadow-2xs py-14 sm:py-20 px-4 sm:px-8 text-center">
          {/* Shopping Cart Illustration with OMEGA Crimson Book Accent */}
          <div className="w-36 h-28 mx-auto mb-4 flex items-center justify-center relative">
            <svg
              viewBox="0 0 160 120"
              className="w-full h-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Soft Shadow Oval */}
              <ellipse cx="84" cy="106" rx="44" ry="6" fill="#EFECE6" />
              {/* Motion Lines */}
              <line x1="22" y1="44" x2="48" y2="44" stroke="#E0DCD3" strokeWidth="3" strokeLinecap="round" />
              <line x1="16" y1="58" x2="42" y2="58" stroke="#E0DCD3" strokeWidth="3" strokeLinecap="round" />
              <line x1="26" y1="72" x2="48" y2="72" stroke="#E0DCD3" strokeWidth="3" strokeLinecap="round" />
              {/* OMEGA Crimson Book Dropping Into Cart */}
              <rect x="74" y="12" width="18" height="22" rx="3" fill="#D63A3A" />
              <rect x="77" y="16" width="12" height="3" rx="1" fill="#FFFFFF" />
              <circle cx="83" cy="25" r="3.5" stroke="#FFFFFF" strokeWidth="1.8" />
              {/* Cart Handle & Basket */}
              <path
                d="M46 30H58L66 76H114L122 42H61"
                stroke="#D0CCC3"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="#F7F5F0"
              />
              {/* Basket Inner Vertical Bars */}
              <line x1="80" y1="52" x2="80" y2="66" stroke="#D0CCC3" strokeWidth="3" strokeLinecap="round" />
              <line x1="96" y1="52" x2="96" y2="66" stroke="#D0CCC3" strokeWidth="3" strokeLinecap="round" />
              {/* Cart Wheels */}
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
              className="inline-flex items-center justify-center min-w-[160px] px-10 py-2.5 rounded-lg bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-sm font-bold shadow-xs transition-colors"
            >
              {language === 'sw' ? 'Ingia (Login)' : 'Login'}
            </Link>

            <Link
              to="/catalog"
              className="text-xs sm:text-sm font-semibold text-[#D63A3A] hover:underline transition-colors"
            >
              {language === 'sw' ? 'Endelea Kununua' : 'Continue Shopping'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (detailedCart.length === 0) {
    return <CartEmptyState language={language} exploreCatalogText={t.exploreCatalog} />;
  }

  return (
    <div className="bg-[var(--bg)] min-h-screen text-[var(--text)] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-7 w-full overflow-hidden">
        <SEOHead
          title="Review Order &amp; WhatsApp Checkout — OMEGA"
          description="Submit your writing notebooks and stationery order directly to OMEGA sales specialists in Tanzania."
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-4 sm:pb-5">
          <div>
            <h1 className="text-xl sm:text-3xl font-black text-[var(--text)]">
              {language === 'sw' ? 'Kikapu & Oda ya WhatsApp' : 'Cart & WhatsApp Checkout'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              {language === 'sw'
                ? 'Kagua bidhaa ulizochagua kisha tuma oda moja kwa moja kwa wauzaji wetu kupitia WhatsApp.'
                : 'Review your items and send your order directly to our sales desk on WhatsApp.'}
            </p>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="self-start sm:self-auto text-xs text-[var(--red)] hover:opacity-80 font-bold uppercase tracking-wider cursor-pointer"
          >
            {language === 'sw' ? 'Futa Yote' : 'Clear All'}
          </button>
        </div>

        <AppStepper steps={checkoutSteps} activeStep={checkoutStepIndex} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column: Cart Items List */}
          <CartItemList
            detailedCart={detailedCart}
            currency={currency}
            language={language}
            updateCartQuantity={updateCartQuantity}
            removeFromCart={removeFromCart}
          />

          {/* Right Column: Customer Info & WhatsApp Order Generator */}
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
    </div>
  );
};
export default CartAndCheckoutPage;
