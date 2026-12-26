import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Package,
  Star,
  Truck,
  Mail,
  CheckCircle2,
  Award,
  FileText,
  Sparkles,
  Tag,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/ProductCard';
import { SEOHead } from '@/components/SEOHead';
import { TRANSLATIONS } from '@/data/translations';
import { formatPrice } from '@/types/store';
import { DeferredSection } from '@/components/common/DeferredSection';
import {
  HaikeiWaveDivider,
  HaikeiBlobGlow,
} from '@/components/HaikeiBackgrounds';

export const HomePage: React.FC = () => {
  const { products, language } = useStore();
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const [activeTab, setActiveTab] = useState<
    'all' | 'counter' | 'exercise' | 'bahasha' | 'registers'
  >('all');
  const [activeCollectionSlide, setActiveCollectionSlide] = useState(0);
  const [selectedCollection, setSelectedCollection] = useState<any | null>(null);
  const [selectedGalleryImg, setSelectedGalleryImg] = useState<string>('');
  const [newsletterContact, setNewsletterContact] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const collectionScrollRef = React.useRef<HTMLDivElement>(null);
  const spotlightScrollRef = React.useRef<HTMLDivElement>(null);

  const scrollSpotlight = (dir: 'left' | 'right') => {
    const el = spotlightScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -460 : 460, behavior: 'smooth' });
  };

  const scrollToSlide = (index: number) => {
    setActiveCollectionSlide(index);
    const container = collectionScrollRef.current;
    if (container) {
      const targetChild = container.children[index] as HTMLElement | undefined;
      container.scrollTo({
        left: targetChild ? targetChild.offsetLeft : index * container.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleCollectionScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const children = Array.from(container.children) as HTMLElement[];
    if (children.length === 0) return;

    let closestIdx = 0;
    let smallestDelta = Infinity;
    for (let i = 0; i < children.length; i++) {
      const delta = Math.abs(container.scrollLeft - children[i].offsetLeft);
      if (delta < smallestDelta) {
        smallestDelta = delta;
        closestIdx = i;
      }
    }

    if (closestIdx !== activeCollectionSlide) {
      setActiveCollectionSlide(closestIdx);
    }
  };

  // Filter products for the catalog showcase
  const filteredProducts = useMemo(() => {
    if (activeTab === 'counter') return products.filter((p) => p.category === 'Counter Books');
    if (activeTab === 'exercise') return products.filter((p) => p.category === 'Exercise Books');
    if (activeTab === 'bahasha') return products.filter((p) => p.category === 'Bahasha & Envelopes');
    if (activeTab === 'registers')
      return products.filter((p) => p.category === 'Registers' || p.category === 'Ruled Paper');

    const featured = products.filter((p) => p.featured || p.bestSeller);
    const regular = products.filter((p) => !p.featured && !p.bestSeller);
    return [...featured, ...regular];
  }, [products, activeTab]);

  const displayedProducts = filteredProducts.slice(0, 10);

  // Curated products for the 2 E-Commerce Framed Showcase Blocks ("Widest collection" & "Interesting finds")
  const widestCollectionItems = useMemo(() => {
    const counterAndExercise = products.filter(
      (p) => p.category === 'Counter Books' || p.category === 'Exercise Books'
    );
    const source = counterAndExercise.length >= 4 ? counterAndExercise : products;
    const kickers = [
      language === 'sw' ? 'Maarufu Zaidi' : 'Popular',
      language === 'sw' ? 'Ofa Bora' : 'Best Deal',
      language === 'sw' ? 'Toleo Bora' : 'Top Collection',
      language === 'sw' ? 'Chaguo Maalum' : 'Hand-picked',
    ];
    return source.slice(0, 4).map((p, idx) => ({
      product: p,
      kicker: kickers[idx % kickers.length],
      offerLine: `${language === 'sw' ? 'Kuanzia' : 'From'} ${formatPrice(
        p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
          ? p.discountPrice
          : p.price,
        'TSh'
      )}`,
    }));
  }, [products, language]);

  const interestingFindsItems = useMemo(() => {
    const officeAndBahasha = products.filter(
      (p) =>
        p.category === 'Bahasha & Envelopes' ||
        p.category === 'Registers' ||
        p.category === 'Ruled Paper'
    );
    const fallback = products.slice(4, 8);
    const combined = [...officeAndBahasha, ...fallback];
    const unique = combined.filter(
      (item, index, self) => index === self.findIndex((x) => x.id === item.id)
    );
    const kickers = [
      language === 'sw' ? 'Bei ya Kiwandani' : 'Factory Direct',
      language === 'sw' ? 'Ubora wa Juu' : 'Top Rated',
      language === 'sw' ? 'Ofa ya Katoni' : 'Carton Saver',
      language === 'sw' ? 'Inahitajika Sana' : 'In High Demand',
    ];
    return unique.slice(0, 4).map((p, idx) => ({
      product: p,
      kicker: kickers[idx % kickers.length],
      offerLine: `${language === 'sw' ? 'Kuanzia' : 'From'} ${formatPrice(
        p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price
          ? p.discountPrice
          : p.price,
        'TSh'
      )}`,
    }));
  }, [products, language]);

  // 4 Collections matching user reference architecture (Horizontal card with features & book)
  const collections = useMemo(
    () => [
      {
        id: 'counter-books',
        number: '1',
        numBadge: '01',
        productId: 'prod-omega-cb-q3',
        badge: language === 'sw' ? 'JALADA GUMU' : 'ARCHIVAL SMYTH-SEWN',
        tag: 'QUIRE 2 - 4',
        title: language === 'sw' ? 'COUNTER BOOKS' : 'COUNTER BOOKS',
        subtitle:
          language === 'sw'
            ? 'Jalada Gumu la Archival, Q2, Q3 & Q4'
            : 'Hardcover Ledger Folios, Q2–Q4',
        features: [
          language === 'sw' ? 'Kurasa 192, 288 & 384' : '192, 288 & 384 Pages',
          language === 'sw' ? 'Smyth-Sewn 180° Flat' : 'Smyth-Sewn 180° Lay-Flat',
          language === 'sw' ? 'Karatasi ya 70 GSM Bond' : 'Pure 70 GSM Archival Bond',
        ],
        brand: 'Brand: OMEGA',
        cta: language === 'sw' ? 'EXPLORE' : 'EXPLORE',
        link: '/product/prod-omega-cb-q3',
        image: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/f316c70c4bd6-counter-book-desk-podium.jpg',
        bgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/052c13a66db3-counter-book-card-bg.jpg',
        verticalBgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/731f7a92e89d-counter-book-card-vertical.jpg',
        gallery: [
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/f316c70c4bd6-counter-book-desk-podium.jpg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/052c13a66db3-counter-book-card-bg.jpg',
          '/assets/aistudio/image_c7a05502.png',
          '/assets/aistudio/image_c6f045f0.png',
          '/omega-hero-book.webp',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/7094a43e9b80-omega-hardcover-counter-book-q3-288-pages-800.webp',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/5aba67f89e53-counter-book-q3-288p.jpeg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/6419750f3180-counter-book-q4-catalog.jpeg',
        ],
        variants: [
          {
            name: 'Quire 2 (Q2)',
            pages: '192 Pages',
            price: 'TSh 6,500',
            desc: 'Commercial Accounts & Store Ledgers',
          },
          {
            name: 'Quire 3 (Q3)',
            pages: '288 Pages',
            price: 'TSh 8,500',
            badge: 'BEST SELLER',
            desc: 'Secondary School & Institutional Standard',
          },
          {
            name: 'Quire 4 (Q4)',
            pages: '384 Pages',
            price: 'TSh 11,500',
            desc: 'Heavyweight Extended Ledger Folio',
          },
        ],
        specs: [
          'Pure 70 GSM archival white bond paper with zero ink bleed',
          'Precision Smyth-sewn binding opens 180° lay-flat',
          'Attractive rigid black & red hardcover board',
          'Manufactured to Tanzania institutional standards',
          'Daily bus cargo dispatch across all 31 regions',
        ],
      },
      {
        id: 'exercise-books',
        number: '2',
        numBadge: '02',
        productId: 'prod-omega-ex-200p-purple',
        badge: language === 'sw' ? 'VIWANGO VYA DARASA' : 'CLASSROOM BENCHMARK',
        tag: '70 GSM BOND',
        title: language === 'sw' ? 'EXERCISE BOOKS' : 'EXERCISE BOOKS',
        subtitle: language === 'sw' ? 'Madaftari ya Shule na Vyuo' : 'School & Classroom Editions',
        features: [
          language === 'sw' ? 'Kurasa 200, 100 & 80' : '200 Pages',
          language === 'sw' ? 'Mistari Moja na Miwili' : 'Single & Double Line Ruling',
          language === 'sw' ? 'Jalada Ngumu lenye Ramani' : 'Exercise Book',
        ],
        brand: 'Brand: OMEGA',
        cta: language === 'sw' ? 'EXPLORE' : 'EXPLORE',
        link: '/product/prod-omega-ex-200p-purple',
        image: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/Omega/products/omega-student-exercise-book-200-pages-single-line-1200.webp',
        bgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/f5788c9558c2-exercise-book-card-bg.jpg',
        verticalBgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/306f1ab29bb1-exercise-book-card-vertical.jpg',
        gallery: [
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/f5788c9558c2-exercise-book-card-bg.jpg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/Omega/products/omega-student-exercise-book-200-pages-single-line-1200.webp',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/ae78c98b7f8a-exercise-book-200p-sl-catalog.jpeg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/7e5eeb06bed9-exercise-book-100p-catalog.jpeg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/a44d9ea8a996-exercise-book-80p-catalog.jpeg',
        ],
        variants: [
          {
            name: '200 Pages (Single Line / Double Line / Grid)',
            pages: '200 Pages',
            price: 'TSh 2,500',
            badge: 'POPULAR',
            desc: 'Secondary & College High-Volume Note Taking',
          },
          {
            name: '100 Pages Single Line',
            pages: '100 Pages',
            price: 'TSh 1,500',
            desc: 'Standard Classroom Subject Exercise Book',
          },
          {
            name: '80 Pages Single & Double Line',
            pages: '80 Pages',
            price: 'TSh 1,200',
            desc: 'Term Exercise Book for Primary & Secondary',
          },
          {
            name: '32 Pages Exercise Book',
            pages: '32 Pages',
            price: 'TSh 600',
            desc: 'Kindergarten & Early Primary Writing',
          },
        ],
        specs: [
          '70 GSM bright white bond writing paper',
          'Stiff protective cover featuring Tanzania national map',
          'Indigo precision ruled margins conforming to official syllabus',
          'Available in wholesale cartons of 100 pcs and 200 pcs',
        ],
      },
      {
        id: 'kraft-bahasha',
        number: '3',
        numBadge: '03',
        productId: 'prod-omega-bahasha-a4-pack',
        badge: language === 'sw' ? 'USALAMA WA HATI' : 'PEEL & SEAL SECURITY',
        tag: 'TEAR-PROOF',
        title: language === 'sw' ? 'KRAFT BAHASHA' : 'ENVELOPE BAHASHA',
        subtitle: language === 'sw' ? 'Bahasha za Hati Zisizochanika' : 'Tear-Resistant Document Mailers',
        features: [
          language === 'sw' ? 'Vipimo vya A3, A4, A5 & A6' : 'A3, A4, A5 & A6 Standard Sizes',
          language === 'sw' ? 'Karatasi Imara ya Kraft' : 'Heavy Tear-Resistant Kraft Paper',
          language === 'sw' ? 'Gundi ya Kujifunga Yenyewe' : 'Self-Adhesive Peel & Seal Strip',
        ],
        brand: 'Brand: OMEGA',
        cta: language === 'sw' ? 'EXPLORE' : 'EXPLORE',
        link: '/product/prod-omega-bahasha-a4-pack',
        image: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/1d9c1a54b6db-omega-heavy-kraft-bahasha-envelopes-a4-pack-of-50-800.webp',
        bgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/6a543cc8f736-kraft-bahasha-card-bg.jpg',
        verticalBgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/4435497ca812-kraft-bahasha-card-vertical.jpg',
        gallery: [
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/6a543cc8f736-kraft-bahasha-card-bg.jpg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/1d9c1a54b6db-omega-heavy-kraft-bahasha-envelopes-a4-pack-of-50-800.webp',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/17e4a00acb57-bahasha-a4-catalog.png',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/8c1d587175e8-bahasha-a3-catalog.jpeg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/6da68b9cf63d-bahasha-a5-catalog.jpeg',
        ],
        variants: [
          {
            name: 'A3 Heavy Kraft Bahasha',
            pages: 'Box of 250',
            price: 'TSh 35,000 / Box',
            desc: 'Tenders, Architectural Folios & Contracts',
          },
          {
            name: 'A4 Official Document Mailer',
            pages: 'Box of 500',
            price: 'TSh 45,000 / Box',
            badge: 'HIGH DEMAND',
            desc: 'Standard Office Mailer with Instant Peel & Seal',
          },
          {
            name: 'A5 & A6 Waybill Envelopes',
            pages: 'Box of 500',
            price: 'TSh 28,000 / Box',
            desc: 'Bus Parcel & Cargo Waybills',
          },
        ],
        specs: [
          'Extra-heavy pure virgin kraft fiber paper',
          'Tamper-evident self-adhesive peel & seal strip',
          'Water-resistant and tear-resistant protective barrier',
          'Wholesale carton box packaging for high security',
        ],
      },
      {
        id: 'registers',
        number: '4',
        numBadge: '04',
        productId: 'prod-omega-visitors-reg',
        badge: language === 'sw' ? 'KUMBUKUMBU ZA OFISI' : 'OFFICE & INSTITUTION',
        tag: 'GOLD FOIL',
        title: language === 'sw' ? 'OFFICE REGISTERS' : 'STIFF COVER',
        subtitle: language === 'sw' ? 'Daftari za Wageni na Mahudhurio' : 'Institutional Ledger Folios',
        features: [
          language === 'sw' ? 'Wageni Getini na Mahudhurio' : 'Stiff Cover 200 Pages',
          language === 'sw' ? 'Karatasi Maalum ya 70 GSM' : 'SL, DL, SQ & 70 GSM Pure White Bond Paper',
          language === 'sw' ? 'Jalada Imara la Kudumu' : 'Rigid Foil Stamped Hardcover',
        ],
        brand: 'Brand: OMEGA',
        cta: language === 'sw' ? 'EXPLORE' : 'EXPLORE',
        link: '/product/prod-omega-visitors-reg',
        image: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/5c315f6431d6-omega-security-gate-visitors-register-executive-foil-800.webp',
        bgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/49651600738c-office-register-card-bg.jpg',
        verticalBgImage: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/60325ee0d3d7-office-register-card-vertical.jpg',
        gallery: [
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/49651600738c-office-register-card-bg.jpg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/5c315f6431d6-omega-security-gate-visitors-register-executive-foil-800.webp',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/93ce596f23e1-stiff-cover-200-catalog.jpeg',
          'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/338649a2f5b6-catalog-sheet-stiff-cover-200.jpeg',
        ],
        variants: [
          {
            name: 'Visitor Gate Register',
            pages: '200 Pages',
            price: 'TSh 9,500',
            desc: 'Security Gate, Check-In & Time Logs',
          },
          {
            name: 'Student & Staff Attendance Register',
            pages: '200 Pages',
            price: 'TSh 8,500',
            badge: 'INSTITUTIONAL',
            desc: 'Daily Official School & Ministry Attendance',
          },
          {
            name: 'Commercial Cash & Delivery Register',
            pages: '300 Pages',
            price: 'TSh 12,000',
            desc: 'Store Dispatch & Warehouse Waybills',
          },
        ],
        specs: [
          'Heavyweight stiff board binding with gold foil lettering',
          'Pure white 70 GSM ruled folio paper',
          'Reinforced spine engineered for years of frequent handling',
          'Compliant with TRA and corporate auditing guidelines',
        ],
      },
    ],
    [language]
  );

  return (
    <div className="bg-[var(--bg)] min-h-screen overflow-x-hidden font-sans text-[var(--text)] selection:bg-[var(--red)]/30 selection:text-white transition-colors duration-200">
      <SEOHead
        title="OMEGA Writing Notebooks & Stationery | Quality for Every Page | Tanzania"
        description="Tanzania's benchmark manufacturer of Smyth-sewn Counter Books (Q2, Q3, Q4), Exercise Books, Kraft Bahasha, and Office Files. Factory-direct wholesale and upcountry bus parcel delivery."
      />

      {/* ========================================================================= */}
      {/* 2. "IN THE SPOTLIGHT" 4-CARD PROMOTIONAL BANNERS (Client Official Copy)   */}
      {/* ========================================================================= */}
      <section
        aria-label="Promotional Banners"
        data-cms-section="hero-banners"
        className="relative max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-3 group/slider"
      >
        {/* Sleek desktop slider arrows */}
        <button
          type="button"
          onClick={() => scrollSpotlight('left')}
          aria-label="Previous banners"
          className="hidden md:flex absolute left-4 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#141416] text-zinc-800 hover:text-white border border-[#E5D7C3] shadow-md items-center justify-center transition-all opacity-90 hover:opacity-100 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollSpotlight('right')}
          aria-label="Next banners"
          className="hidden md:flex absolute right-4 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#141416] text-zinc-800 hover:text-white border border-[#E5D7C3] shadow-md items-center justify-center transition-all opacity-90 hover:opacity-100 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div
          ref={spotlightScrollRef}
          className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 sm:gap-5 pb-1 scroll-smooth items-stretch"
        >
          {[
            {
              tag: 'OMEGA PREMIUM',
              title: 'Counter Books Q2–Q4',
              subtitle: 'Strong Binding | Archival Finish',
              offer: 'Explore Counter Books',
              to: '/catalog?category=Counter+Books',
              bgImg: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/052c13a66db3-counter-book-card-bg.jpg',
              imgPos: 'object-right',
            },
            {
              tag: 'SCHOOL SUPPLY',
              title: 'Omega Exercise Books',
              subtitle: '32–200 Pages · SL/DL/SQ',
              offer: 'Shop Exercise Books',
              to: '/catalog?category=Exercise+Books',
              bgImg: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/f5788c9558c2-exercise-book-card-bg.jpg',
              imgPos: 'object-right',
            },
            {
              tag: 'WHOLESALE CARTONS',
              title: 'Kraft Bahasha A3–A6',
              subtitle: 'Strong Kraft Paper | All Sizes',
              offer: 'Explore Collection',
              to: '/catalog?category=Bahasha+%26+Envelopes',
              bgImg: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/6a543cc8f736-kraft-bahasha-card-bg.jpg',
              imgPos: 'object-right',
            },
            {
              tag: 'FACTORY DIRECT',
              title: 'Wholesale & Bulk',
              subtitle: 'Factory Rates · 31 Regions',
              offer: 'Wholesale Cartons',
              to: '/wholesale',
              bgImg: 'https://smyzmoglakbfewvmnqlk.supabase.co/storage/v1/object/public/omega-media/migrated/49651600738c-office-register-card-bg.jpg',
              imgPos: 'object-right',
            },
          ].map((spot, idx) => (
            <Link
              key={idx}
              to={spot.to}
              className="group relative isolate rounded-2xl overflow-hidden border border-[#E5D7C3] hover:border-[#D63A3A]/55 bg-[#F5EDE1] shadow-[0_4px_16px_-4px_rgba(20,20,22,0.06)] hover:shadow-[0_18px_36px_-10px_rgba(185,28,28,0.16)] hover:-translate-y-0.5 transition-all duration-300 min-h-[200px] sm:min-h-[224px] w-[88vw] sm:w-[400px] lg:w-[436px] shrink-0 snap-start flex flex-col justify-between p-5 text-left"
            >
              {/* Full-bleed landscape studio backdrop — keeps the whole book/box uncropped */}
              <img
                src={spot.bgImg}
                alt={spot.title}
                className={`absolute inset-0 w-full h-full object-cover ${spot.imgPos} group-hover:scale-105 transition-transform duration-500 ease-out`}
                loading="lazy"
              />
              {/* Pure smooth linear-gradient fade on the left — zero vertical seam, book stays 100% razor-sharp */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(251,246,238,0.97)_0%,rgba(251,246,238,0.9)_32%,rgba(251,246,238,0.45)_44%,rgba(251,246,238,0)_56%)]" />

              <div className="relative z-10 max-w-[50%] space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#E5D7C3] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D63A3A] shrink-0" />
                  <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.08em] text-[#7A5D38] whitespace-nowrap">
                    {spot.tag}
                  </span>
                </div>
                <h3 className="font-heading text-[15px] sm:text-[16px] font-extrabold text-[#141416] group-hover:text-[#D63A3A] transition-colors leading-[1.18] tracking-tight">
                  {spot.title}
                </h3>
                <p className="text-[11px] text-zinc-700 font-medium leading-snug font-sans">
                  {spot.subtitle}
                </p>
              </div>

              <div className="relative z-10 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#141416] group-hover:bg-[#D63A3A] text-white font-sans text-[10.5px] font-bold shadow-xs transition-all duration-200 whitespace-nowrap">
                  <span>{spot.offer}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. FRAMED E-COMMERCE COLLECTION CONTAINERS (OMEGA Dark Crimson-Obsidian Theme) */}
      {/* ========================================================================= */}
      <section
        aria-label="Curated Storefront Collections"
        data-cms-section="featured-collections"
        className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5"
      >
        <div className="flex flex-col gap-5 sm:gap-6">
          {/* Block 1: Widest collection */}
          <div className="relative overflow-hidden rounded-xl bg-[#111113] border border-[#dc2626]/30 p-3 sm:p-4 lg:p-5 shadow-xl">
            {/* Ambient Deep Crimson Glows matching Wholesale Hero Theme */}
            <div className="absolute -top-24 right-1/4 w-[420px] h-[420px] bg-[#dc2626]/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute -bottom-24 left-10 w-[360px] h-[360px] bg-[#b91c1c]/18 rounded-full blur-[110px] pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between gap-2 px-1 pb-3 sm:pb-3.5 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#e3bf9e] shrink-0" />
                <h2 className="text-sm sm:text-lg font-sans font-extrabold tracking-tight leading-snug">
                  {language === 'sw'
                    ? 'Mkusanyiko Mpana · Counter & Exercise'
                    : 'Widest collection · Counter & Exercise Books'}
                </h2>
              </div>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-sans font-bold text-white bg-gradient-to-r from-[#dc2626]/25 via-[#dc2626]/15 to-transparent hover:from-[#dc2626]/40 border border-[#dc2626]/40 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-all shrink-0"
              >
                <span>{language === 'sw' ? 'Zote' : 'All'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="relative z-10 flex flex-nowrap overflow-x-auto snap-x snap-mandatory no-scrollbar gap-2.5 pb-1 sm:pb-0 sm:grid sm:grid-cols-4 sm:gap-3.5 sm:overflow-visible">
              {widestCollectionItems.map(({ product, kicker, offerLine }) => {
                const pName =
                  language === 'sw' && product.nameSw ? product.nameSw : product.name;
                const imgSrc =
                  typeof product.image === 'string'
                    ? product.image
                    : product.image?.src || '/omega-hero-book.webp';
                return (
                  <Link
                    key={product.id}
                    to={`/product/${product.id}`}
                    className="group bg-white rounded-xl p-2 sm:p-2.5 flex flex-col hover:shadow-lg transition-all text-left border border-white/95 w-[44vw] min-w-[152px] max-w-[190px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none"
                  >
                    <div className="w-full aspect-square rounded-lg overflow-hidden bg-[#f8f9fa] mb-2">
                      <img
                        src={imgSrc}
                        alt={pName}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex flex-col flex-1">
                      <span className="block text-[10.5px] font-sans text-zinc-500 truncate">
                        {kicker}
                      </span>
                      <h3 className="text-[11.5px] sm:text-[13px] font-sans font-bold text-[#141416] line-clamp-2 leading-snug mt-0.5">
                        {pName}
                      </h3>
                      <span className="block text-[11.5px] sm:text-[13px] font-sans font-extrabold text-[#D63A3A] mt-auto pt-1 truncate">
                        {offerLine}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Block 2: Interesting finds */}
          <div className="relative overflow-hidden rounded-xl bg-[#111113] border border-[#dc2626]/30 p-3 sm:p-4 lg:p-5 shadow-xl">
            {/* Ambient Deep Crimson Glows matching Wholesale Hero Theme */}
            <div className="absolute -top-24 left-1/4 w-[420px] h-[420px] bg-[#dc2626]/18 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute -bottom-24 right-10 w-[360px] h-[360px] bg-[#b91c1c]/18 rounded-full blur-[110px] pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between gap-2 px-1 pb-3 sm:pb-3.5 text-white">
              <div className="flex items-center gap-2 min-w-0">
                <Tag className="w-4 h-4 sm:w-5 sm:h-5 text-[#e3bf9e] shrink-0" />
                <h2 className="text-sm sm:text-lg font-sans font-extrabold tracking-tight leading-snug">
                  {language === 'sw'
                    ? 'Vifaa Maalum · Ofisi & Bahasha'
                    : 'Interesting finds · Registers & Kraft Bahasha'}
                </h2>
              </div>
              <Link
                to="/wholesale"
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-sans font-bold text-white bg-gradient-to-r from-[#dc2626]/25 via-[#dc2626]/15 to-transparent hover:from-[#dc2626]/40 border border-[#dc2626]/40 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-all shrink-0"
              >
                <span>{language === 'sw' ? 'Jumla' : 'Wholesale'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="relative z-10 flex flex-nowrap overflow-x-auto snap-x snap-mandatory no-scrollbar gap-2.5 pb-1 sm:pb-0 sm:grid sm:grid-cols-4 sm:gap-3.5 sm:overflow-visible">
              {interestingFindsItems.map(({ product, kicker, offerLine }) => {
                const pName =
                  language === 'sw' && product.nameSw ? product.nameSw : product.name;
                const imgSrc =
                  typeof product.image === 'string'
                    ? product.image
                    : product.image?.src || '/omega-hero-book.webp';
                return (
                  <Link
                    key={product.id}
                    to={`/product/${product.id}`}
                    className="group bg-white rounded-xl p-2 sm:p-2.5 flex flex-col hover:shadow-lg transition-all text-left border border-white/95 w-[44vw] min-w-[152px] max-w-[190px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none"
                  >
                    <div className="w-full aspect-square rounded-lg overflow-hidden bg-[#f8f9fa] mb-2">
                      <img
                        src={imgSrc}
                        alt={pName}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex flex-col flex-1">
                      <span className="block text-[10.5px] font-sans text-zinc-500 truncate">
                        {kicker}
                      </span>
                      <h3 className="text-[11.5px] sm:text-[13px] font-sans font-bold text-[#141416] line-clamp-2 leading-snug mt-0.5">
                        {pName}
                      </h3>
                      <span className="block text-[11.5px] sm:text-[13px] font-sans font-extrabold text-[#D63A3A] mt-auto pt-1 truncate">
                        {offerLine}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. FOUR-PILLAR HALLMARK TRUST STRIP */}
      {/* ========================================================================= */}
      <section data-cms-section="trust-strip" className="bg-[var(--surface-1)] border-t border-b border-[var(--border)] py-5 sm:py-6 relative z-10 transition-colors duration-200">
        <div className="omega-fluid-container">
          <div className="omega-trust-grid">
            {/* 1. Pure 70 GSM Bond */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="flex items-center gap-3.5 text-left p-2.5 rounded-xl hover:bg-[var(--surface-2)]/60 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-[var(--red)]/10 border border-[var(--red)]/30 flex items-center justify-center text-[var(--red)] shrink-0 shadow-sm">
                <Award className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text)] font-heading leading-tight">
                  Quality Products
                </h4>
                <p className="text-[11px] text-[var(--text-muted)] leading-tight mt-0.5 font-sans">
                  Carefully selected materials for dependable everyday use.
                </p>
              </div>
            </motion.div>

            {/* 2. Thread-Sewn Spines */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.12 }}
              className="flex items-center gap-3.5 text-left p-2.5 rounded-xl hover:bg-[var(--surface-2)]/60 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-[var(--gold)]/10 border border-[var(--gold)]/30 flex items-center justify-center text-[var(--gold)] shrink-0 shadow-sm">
                <ShieldCheck className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text)] font-heading leading-tight">
                  RELIABLE QUALITY &amp; FINISHING
                </h4>
                <p className="text-[11px] text-[var(--text-muted)] leading-tight mt-0.5 font-sans">
                  Well-finished stationery products made for everyday needs.
                </p>
              </div>
            </motion.div>

            {/* 3. Factory Direct Pricing */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.18 }}
              className="flex items-center gap-3.5 text-left p-2.5 rounded-xl hover:bg-[var(--surface-2)]/60 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-[var(--red)]/10 border border-[var(--red)]/30 flex items-center justify-center text-[var(--red)] shrink-0 shadow-sm">
                <FileText className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text)] font-heading leading-tight">
                  FACTORY DIRECT WHOLESALE
                </h4>
                <p className="text-[11px] text-[var(--text-muted)] leading-tight mt-0.5 font-sans">
                  Transparent wholesale &amp; retail value
                </p>
              </div>
            </motion.div>

            {/* 4. 31 Regions Cargo */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.24 }}
              className="flex items-center gap-3.5 text-left p-2.5 rounded-xl hover:bg-[var(--surface-2)]/60 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-[var(--gold)]/10 border border-[var(--gold)]/30 flex items-center justify-center text-[var(--gold)] shrink-0 shadow-sm">
                <Truck className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[var(--text)] font-heading leading-tight">
                  TANZANIA-WIDE DELIVERY
                </h4>
                <p className="text-[11px] text-[var(--text-muted)] leading-tight mt-0.5 font-sans">
                  Convenient bus parcel dispatch options across Tanzania.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6.FEATURED STATIONERY CATALOG GRID (Main Storefront Product Grid) */}
      {/* ========================================================================= */}
      <section data-cms-section="categories-grid" className="py-10 sm:py-14 bg-[var(--bg)] transition-colors duration-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Header & Filter Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-left space-y-1">
              <span className="text-[10.5px] font-mono font-bold tracking-widest uppercase text-[#D63A3A] block">
                ★ OFFICIAL FACTORY STOREFRONT
              </span>
              <h2 className="font-sans text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[var(--text)]">
                {language === 'sw' ? 'Mkusanyiko wa Vitabu na Vifaa' : 'Featured Books & Stationery'}
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div className="w-full md:w-auto overflow-x-auto no-scrollbar">
              <div className="inline-flex h-10 items-center rounded-xl bg-zinc-100 p-1 border border-zinc-200/80 gap-1">
                {[
                  { id: 'all', label: t.allProducts || 'All Products' },
                  { id: 'counter', label: 'Counter Books' },
                  { id: 'exercise', label: 'Exercise Books' },
                  { id: 'bahasha', label: 'Envelope Bahasha' },
                  { id: 'registers', label: 'Registers' },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-sans font-bold transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#202124] shadow-2xs ring-1 ring-black/5'
                          : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/60'
                      }`}
                    >
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D63A3A] mr-1.5 inline-block shrink-0" />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Product Cards Grid */}
          <div className="omega-product-grid">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Secondary Button: "View All Products" */}
          <div className="pt-2 text-center">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-white border border-zinc-300 hover:border-[#202124] text-[#202124] text-xs font-sans font-bold uppercase tracking-wider transition-all group shadow-2xs"
            >
              <span>{language === 'sw' ? 'TAZAMA BIDHAA ZOTE' : 'VIEW ALL PRODUCTS'}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 stroke-[2]" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. BELOW-THE-FOLD SECTIONS (Progressive Lazy-Load on Scroll)              */}
      {/* ========================================================================= */}
      <DeferredSection minHeight="320px">
      {/* 7. SHOP BY COLLECTION (Interactive Studio Podium Cards) */}
      <section data-cms-section="catalog-showcase" className="pt-6 sm:pt-10 pb-6 sm:pb-10 bg-[var(--bg)] border-t border-[var(--border)] relative overflow-hidden transition-colors duration-200">
        <HaikeiBlobGlow color="gold" position="top-right" size="md" className="opacity-20" />
        <HaikeiBlobGlow color="red" position="bottom-left" size="lg" className="opacity-15" />

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 relative z-10">
          <div className="flex items-center justify-between">
            <div className="text-left">
              <span className="text-[10.5px] font-mono font-bold tracking-widest uppercase text-[var(--gold)] block">
                ★ TANZANIA BENCHMARK SERIES
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-sans font-extrabold tracking-tight text-[var(--text)] mt-0.5">
                {language === 'sw' ? 'Chagua kwa Aina ya Kitabu' : 'Shop by Flagship Series'}
              </h2>
            </div>
            <Link
              to="/catalog"
              className="text-xs sm:text-sm font-sans font-bold text-[#D63A3A] hover:underline inline-flex items-center gap-1"
            >
              <span>{language === 'sw' ? 'Katalogi Kamili' : 'Full Catalog'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div
            ref={collectionScrollRef}
            onScroll={handleCollectionScroll}
            className="flex lg:grid lg:grid-cols-2 gap-5 sm:gap-7 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-3 lg:pb-0 scrollbar-none scroll-smooth items-stretch"
          >
            {collections.map((col: any, idx) => {
              const hasFullBg = Boolean(col.bgImage);
              return (
                <motion.div
                  key={col.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  onClick={() => {
                    setSelectedCollection(col);
                    setSelectedGalleryImg(col.image);
                  }}
                  className="w-full sm:w-[560px] lg:w-full shrink-0 snap-center relative isolate rounded-2xl border border-[#DFCBB5]/90 hover:border-[#D63A3A]/50 bg-[#F3EADF] p-4 sm:p-6 lg:p-7 shadow-[0_6px_24px_-8px_rgba(20,20,22,0.1)] hover:shadow-[0_20px_44px_-14px_rgba(185,28,28,0.18)] group text-left cursor-pointer transition-all duration-300 flex flex-row items-stretch justify-between gap-3 sm:gap-5 overflow-hidden min-h-[210px] sm:min-h-[276px] lg:min-h-[304px]"
                >
                  {/* Full-bleed landscape studio backdrop — keeps books & boxes completely uncropped */}
                  {hasFullBg ? (
                    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                      <img
                        src={col.bgImage}
                        alt={col.title}
                        className="w-full h-full object-cover object-right transition-transform duration-700 ease-out group-hover:scale-105"
                        loading="eager"
                      />
                      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(248,241,231,0.97)_0%,rgba(248,241,231,0.9)_34%,rgba(248,241,231,0.4)_46%,rgba(248,241,231,0)_58%)]" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-br from-[#FAF8F5] via-white to-[#F3ECE2]" />
                  )}

                  {/* Index badge & diagonal arrow anchored cleanly at top-right */}
                  <div className="absolute top-3 right-3 sm:top-5 sm:right-5 z-20 flex items-center gap-1 sm:gap-1.5">
                    <span className="inline-flex items-center justify-center rounded-full bg-white/95 backdrop-blur-md px-2 py-0.5 sm:px-2.5 sm:py-1 font-mono text-[9.5px] sm:text-[11px] font-bold text-zinc-900 shadow-sm">
                      0{idx + 1}
                    </span>
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-md text-zinc-900 group-hover:bg-[#D63A3A] group-hover:text-white transition-colors flex items-center justify-center shadow-sm">
                      <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>

                  {/* LEFT COLUMN: Editorial Typography, Specs & CTA */}
                  <div className="w-[50%] sm:w-[48%] min-w-0 flex flex-col justify-between self-stretch z-10">
                    <div>
                      <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 mb-2 sm:mb-3">
                        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-white/95 border border-[#E5D7C3] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[7.5px] sm:text-[9.5px] font-mono font-bold tracking-wider uppercase text-zinc-800 leading-none shadow-2xs">
                          {col.badge}
                        </span>
                        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#D63A3A]/10 border border-[#D63A3A]/20 px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-[7.5px] sm:text-[9.5px] font-mono font-bold tracking-wider uppercase text-[#B91C1C] leading-none">
                          {col.tag}
                        </span>
                      </div>

                      <h3 className="font-serif text-[17px] sm:text-2xl lg:text-[28px] font-bold tracking-tight text-zinc-900 group-hover:text-[#D63A3A] transition-colors leading-[1.08]">
                        {col.title}
                      </h3>
                      <p className="text-[10.5px] sm:text-[13px] text-zinc-700 font-sans mt-1 sm:mt-1.5 mb-2 sm:mb-3.5 font-medium leading-snug">
                        {col.subtitle}
                      </p>

                      <ul className="space-y-1 sm:space-y-2 text-[9.5px] sm:text-xs text-zinc-800 mb-2.5 sm:mb-4">
                        {col.features.map((feat: string, fIdx: number) => (
                          <li key={fIdx} className="flex items-center gap-1.5 sm:gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D63A3A] shrink-0" />
                            <span className="font-sans text-[9.5px] sm:text-xs text-zinc-800 font-medium leading-snug">
                              {feat}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-1 flex flex-wrap items-center gap-2 sm:gap-3 mt-auto">
                      <Link
                        to={col.link}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-zinc-900 hover:bg-[#D63A3A] active:scale-95 text-white font-mono text-[9px] sm:text-[11px] font-bold tracking-wider uppercase px-3.5 py-1.5 sm:px-5 sm:py-2.5 shadow-sm hover:shadow-md transition-all duration-200 group/btn whitespace-nowrap"
                      >
                        <span>{col.cta}</span>
                        <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
                      </Link>
                      <span className="text-[9px] sm:text-[11px] font-mono text-zinc-600 font-medium whitespace-nowrap">
                        {col.brand}
                      </span>
                    </div>
                  </div>

                  {hasFullBg ? (
                    <div className="w-[46%] sm:w-[48%] shrink-0 z-10 pointer-events-none" aria-hidden="true" />
                  ) : (
                    <div className="flex w-[46%] sm:w-[48%] h-36 sm:h-60 relative items-center justify-center shrink-0 z-10 self-center">
                      <img
                        src={col.image}
                        alt={col.title}
                        className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="flex lg:hidden items-center justify-center gap-2 pt-1 pb-2">
            {collections.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={() => scrollToSlide(dotIdx)}
                aria-label={`Go to slide ${dotIdx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeCollectionSlide === dotIdx
                    ? 'w-7 bg-[var(--red)] shadow-2xs'
                    : 'w-2 bg-[var(--border)] hover:bg-[var(--gold)]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* EXCLUSIVE BOOK DETAILS SLIDE-OVER DRAWER */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {selectedCollection && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setSelectedCollection(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
              aria-label="Close modal overlay"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 w-full max-w-lg bg-[var(--surface-1)] h-full shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-[var(--border)]"
            >
              <div className="sticky top-0 z-20 bg-[var(--surface-1)]/95 backdrop-blur-md p-5 border-b border-[var(--border)] flex items-center justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center whitespace-nowrap px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-700 bg-zinc-100 border-0 leading-none">
                      {selectedCollection.badge}
                    </span>
                    <span className="inline-flex items-center whitespace-nowrap text-[10px] font-mono font-bold tracking-wider uppercase text-[#7A6852] bg-[#F4F1EA] px-2.5 py-1 rounded-full border-0 leading-none">
                      {selectedCollection.tag}
                    </span>
                  </div>
                  <h2 className="font-heading font-black text-xl text-[var(--text)] mt-1.5 leading-tight">
                    {selectedCollection.title}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
                    {selectedCollection.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCollection(null)}
                  className="w-10 h-10 rounded-full bg-[var(--surface-2)] hover:bg-[var(--red)] text-[var(--text)] hover:text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer border border-[var(--border)] shrink-0"
                  aria-label="Close"
                >
                  <X size={18} strokeWidth={2.5} />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-6 flex-1 text-left">
                <div className="w-full aspect-[4/3] rounded-2xl bg-[#FAF8F5] border border-[#E7E5E0] overflow-hidden flex items-center justify-center p-4 relative">
                  <img
                    src={selectedGalleryImg || selectedCollection.image}
                    alt={selectedCollection.title}
                    className="max-h-full max-w-full object-contain mix-blend-multiply transition-all duration-300"
                  />
                </div>

                {selectedCollection.gallery && selectedCollection.gallery.length > 1 && (
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                      Official Factory Photos ({selectedCollection.gallery.length})
                    </span>
                    <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                      {selectedCollection.gallery.map((imgUrl: string, gIdx: number) => (
                        <button
                          key={gIdx}
                          type="button"
                          onClick={() => setSelectedGalleryImg(imgUrl)}
                          className={`w-16 h-16 rounded-xl overflow-hidden p-1 bg-[#FAF8F5] border-2 transition-all shrink-0 cursor-pointer ${
                            (selectedGalleryImg || selectedCollection.image) === imgUrl
                              ? 'border-[#111113] shadow-sm'
                              : 'border-[#E7E5E0] hover:border-[var(--gold)] opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt="Thumbnail"
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block mb-2.5">
                    Available Quires & Editions
                  </span>
                  <div className="space-y-2">
                    {selectedCollection.variants?.map((v: any, vIdx: number) => (
                      <div
                        key={vIdx}
                        className="p-3.5 rounded-xl bg-white border border-[var(--border)] hover:border-[var(--gold)] transition-colors flex items-center justify-between gap-3 shadow-2xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-[var(--text)] font-heading leading-tight">
                              {v.name}
                            </h4>
                            {v.badge && (
                              <span className="px-2 py-0.5 rounded-full bg-[var(--red)] text-white text-[9px] font-mono font-bold">
                                {v.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-[var(--text-muted)] mt-0.5">{v.desc}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-extrabold text-sm text-[var(--text)] block">
                            {v.price}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--text-muted)]">
                            {v.pages}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] block mb-2.5">
                    Certified Technical Specifications
                  </span>
                  <ul className="space-y-2 text-xs text-[var(--text)]">
                    {selectedCollection.specs?.map((spec: string, sIdx: number) => (
                      <li key={sIdx} className="flex items-start gap-2.5">
                        <span className="w-4.5 h-4.5 rounded-full bg-[var(--red)]/10 text-[var(--red)] flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                        </span>
                        <span className="leading-relaxed">{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="sticky bottom-0 z-20 bg-[var(--surface-1)] border-t border-[var(--border)] p-4 sm:p-5 space-y-2.5">
                <Link
                  to={selectedCollection.link}
                  onClick={() => setSelectedCollection(null)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#D63A3A] hover:bg-[#b91c1c] text-white text-xs sm:text-sm font-bold tracking-wide transition-all shadow-md cursor-pointer"
                >
                  <span>View Product Details & Order</span>
                  <ArrowRight size={16} />
                </Link>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono px-1">
                  <span>Factory Direct Dispatch</span>
                  <span>31 Regions Cargo</span>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* 8. PROMOTIONAL WHOLESALE CARTON RATES BANNER (OMEGA Dark Crimson-Obsidian Theme) */}
      {/* ========================================================================= */}
      <section data-cms-section="wholesale-cta" className="bg-[#111113] text-white border-t border-b border-[#dc2626]/30 py-9 sm:py-11 relative overflow-hidden">
        {/* Soft Ambient Deep Crimson Glows matching Wholesale Hero Theme */}
        <div className="absolute -top-24 right-1/4 w-[420px] h-[420px] bg-[#dc2626]/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-24 left-10 w-[360px] h-[360px] bg-[#b91c1c]/18 rounded-full blur-[110px] pointer-events-none" />

        <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="flex items-center gap-4 shrink-0">
              <div className="font-serif font-black text-4xl sm:text-5xl lg:text-6xl bg-gradient-to-r from-[#e3bf9e] via-[#dc2626] to-[#e3bf9e] bg-clip-text text-transparent tracking-tight leading-none">
                20<span className="text-xl sm:text-2xl font-sans">%</span>
                <span className="block text-[11px] font-mono font-bold tracking-widest uppercase text-[#e3bf9e] mt-1">
                  OFF CARTONS
                </span>
              </div>
              <div className="w-px h-12 bg-white/15 hidden md:block" />
            </div>

            <div className="space-y-1.5 max-w-xl w-full px-1 sm:px-0">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white tracking-wide leading-snug">
                {language === 'sw'
                  ? 'Kwa sababu taasisi yako inastahili ubora usio na kifani.'
                  : 'Quality Products. Reliable Supply. Better Value.'}
              </h3>
              <p className="text-xs sm:text-[13px] text-stone-300 font-sans leading-relaxed">
                {language === 'sw'
                  ? 'Furahia punguzo la kiwandani kwa oda zote za jumla za katoni za vitabu na bahasha.'
                  : 'Discover our complete range of Omega books and stationery, available for retailers, schools, businesses and bulk buyers.'}
              </p>
            </div>

            <div className="shrink-0">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/wholesale"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-mono font-bold tracking-wider uppercase transition-colors shadow-lg shadow-red-950/50 border border-[#dc2626]/50 cursor-pointer"
                >
                  <span>{language === 'sw' ? 'BEI ZA JUMLA' : 'EXPLORE WHOLESALE PRODUCTS'}</span>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 10. "LOVED BY OUR CLIENTS" */}
      {/* ========================================================================= */}
      <section data-cms-section="quality-standards" className="py-12 sm:py-16 bg-[var(--bg)] border-b border-[var(--border)] transition-colors duration-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-2"
          >
            <span className="text-[10.5px] font-mono font-bold tracking-widest uppercase text-[var(--gold)] block">
              CUSTOMER TESTIMONIALS
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              {language === 'sw' ? 'WATEJA WETU WANASEMAJE' : 'Trusted by Our Customers'}
            </h2>
            <div className="w-12 h-0.5 bg-[var(--gold)] mx-auto opacity-70" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.05 }}
              whileHover={{ y: -4 }}
              className="p-6 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] hover:border-[var(--gold)]/40 space-y-4 flex flex-col justify-between transition-colors shadow-sm"
            >
              <div className="pb-3.5 border-b border-[var(--border)] flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--gold)] font-mono font-bold flex items-center justify-center text-xs shrink-0 border border-[var(--border)]">
                    EK
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[var(--text)] truncate">Retailer</h4>
                    <p className="text-[10.5px] text-[var(--text-muted)] font-mono truncate">
                      Chief Accountant · Dar es Salaam
                    </p>
                  </div>
                </div>
                <div className="flex gap-0.5 text-[var(--gold)] shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[var(--gold)] text-[var(--gold)]" />
                  ))}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text)] italic leading-relaxed font-sans text-left">
                &ldquo;OMEGA books offer dependable quality and professional finishing. A reliable
                choice for our stationery business.&rdquo;
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.12 }}
              whileHover={{ y: -4 }}
              className="p-6 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] hover:border-[var(--gold)]/40 space-y-4 flex flex-col justify-between transition-colors shadow-sm"
            >
              <div className="pb-3.5 border-b border-[var(--border)] flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--gold)] font-mono font-bold flex items-center justify-center text-xs shrink-0 border border-[var(--border)]">
                    GM
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[var(--text)] truncate">School</h4>
                    <p className="text-[10.5px] text-[var(--text-muted)] font-mono truncate">
                      Head of Academics · Arusha
                    </p>
                  </div>
                </div>
                <div className="flex gap-0.5 text-[var(--gold)] shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[var(--gold)] text-[var(--gold)]" />
                  ))}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text)] italic leading-relaxed font-sans text-left">
                &ldquo;We appreciate the consistent quality and variety of OMEGA exercise books for
                our students.&rdquo;
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.18 }}
              whileHover={{ y: -4 }}
              className="p-6 rounded-lg bg-[var(--surface-1)] border border-[var(--border)] hover:border-[var(--gold)]/40 space-y-4 flex flex-col justify-between transition-colors shadow-sm"
            >
              <div className="pb-3.5 border-b border-[var(--border)] flex items-center justify-between gap-3 text-left">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--gold)] font-mono font-bold flex items-center justify-center text-xs shrink-0 border border-[var(--border)]">
                    JM
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[var(--text)] truncate">Wholesale Customer</h4>
                    <p className="text-[10.5px] text-[var(--text-muted)] font-mono truncate">
                      Stationery Store Owner · Mwanza
                    </p>
                  </div>
                </div>
                <div className="flex gap-0.5 text-[var(--gold)] shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[var(--gold)] text-[var(--gold)]" />
                  ))}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text)] italic leading-relaxed font-sans text-left">
                &ldquo;Good product selection, convenient bulk ordering and reliable delivery
                service.&rdquo;
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 11. VIP CONCIERGE & PRICE ALERTS */}
      {/* ========================================================================= */}
      <section data-cms-section="brand-story" className="py-12 sm:py-16 bg-[var(--surface-1)] text-[var(--text)] relative overflow-hidden transition-colors duration-200">
        <HaikeiBlobGlow color="red" position="top-right" size="lg" className="opacity-25" />

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">
              {language === 'sw' ? 'Ungana na OMEGA Stationery' : 'Stay Connected with OMEGA'}
            </h2>

            <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-lg mx-auto leading-relaxed font-sans">
              {language === 'sw'
                ? 'Pata taarifa za bei mpya za jumla, katalogi ya 2026 na ofa maalum za vifaa vya shule na ofisi.'
                : 'Explore our latest books, stationery collections and wholesale updates. Stay informed about new products and company news.'}
            </p>

            {newsletterSubmitted ? (
              <div className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium mt-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {language === 'sw'
                    ? 'Asante! Tumepokea mawasiliano yako.'
                    : 'Thank you! We received your details.'}
                </span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterContact.trim()) {
                    setNewsletterSubmitted(true);
                    setNewsletterContact('');
                  }
                }}
                className="flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-md mx-auto pt-3"
              >
                <div className="relative w-full">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.75]" />
                  <input
                    type="text"
                    required
                    value={newsletterContact}
                    onChange={(e) => setNewsletterContact(e.target.value)}
                    placeholder={
                      language === 'sw'
                        ? 'Weka namba au barua pepe...'
                        : 'Enter your email or phone number...'
                    }
                    className="w-full pl-11 pr-4 py-3 rounded-full text-xs sm:text-sm bg-[var(--surface-2)] text-[var(--text)] placeholder:text-[var(--text-muted)] border border-[var(--border)] focus:outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)] transition-all font-sans"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  className="w-full sm:w-auto px-7 py-3 rounded-full bg-[var(--red)] hover:bg-[var(--red-hover)] text-white text-xs sm:text-sm font-bold uppercase tracking-wider font-mono transition-all shadow-md shrink-0 flex items-center justify-center gap-1.5 cursor-pointer shadow-red-950/40"
                >
                  <span>{language === 'sw' ? 'JIUNGE' : 'SUBSCRIBE'}</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2]" />
                </motion.button>
              </form>
            )}

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-3 text-[11px] font-mono text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--gold)] stroke-[2]" />
                <span>Zero Spam Guarantee</span>
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[var(--red)] stroke-[2]" />
                <span>Instant 2026 Price Catalog</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <HaikeiWaveDivider topFill="var(--surface-1)" fill="var(--bg)" />
      </DeferredSection>
    </div>
  );
};

export default HomePage;
