import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '@/context/StoreContext';

interface HeroSlide {
  id: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  subEn: string;
  subSw: string;
  primaryCtaEn: string;
  primaryCtaSw: string;
  primaryHref: string;
  secondaryCtaEn: string;
  secondaryCtaSw: string;
  secondaryHref: string;
  metric1Value: string;
  metric1LabelEn: string;
  metric1LabelSw: string;
  metric2Value: string;
  metric2LabelEn: string;
  metric2LabelSw: string;
  image: string;
  image2x?: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-counter-books',
    titlePrefix: 'THE ULTIMATE',
    titleHighlight: 'OMEGA',
    titleSuffix: 'COUNTER BOOK',
    subEn: 'Built Strong for Every Scholar, Creator & Professional.',
    subSw: 'Imejengwa Imara kwa Kila Mwanafunzi, Mbunifu na Mtaalamu.',
    primaryCtaEn: 'Shop Online',
    primaryCtaSw: 'Nunua Mtandaoni',
    primaryHref: '/catalog?category=Counter+Books',
    secondaryCtaEn: 'Explore Variety',
    secondaryCtaSw: 'Gundua Mkusanyiko',
    secondaryHref: '/catalog',
    metric1Value: '192 & 384',
    metric1LabelEn: 'Pages Available',
    metric1LabelSw: 'Kurasa Zinazopatikana',
    metric2Value: 'Premium',
    metric2LabelEn: 'Paper Quality',
    metric2LabelSw: 'Ubora wa Karatasi',
    image: '/assets/omega-dual-counter-books.png',
    image2x: '/assets/omega-dual-counter-books@2x.png',
    alt: 'THE ULTIMATE OMEGA COUNTER BOOK - 192 & 384 Pages Hardcover',
  },
  {
    id: 'slide-q3-ledger',
    titlePrefix: 'INSTITUTIONAL',
    titleHighlight: 'OMEGA',
    titleSuffix: 'Q3 BENCHMARK',
    subEn: 'The national standard 3-Quire archival ledger with reinforced crimson spine & 288 numbered pages.',
    subSw: 'Kiwango cha taifa cha madaftari ya kaunta Quire 3 (Kurasa 288) yenye mshono imara wa nyuzi.',
    primaryCtaEn: 'Shop Q3 Ledger',
    primaryCtaSw: 'Nunua Quire 3',
    primaryHref: '/product/prod-omega-cb-q3',
    secondaryCtaEn: 'Explore Variety',
    secondaryCtaSw: 'Gundua Mkusanyiko',
    secondaryHref: '/catalog?category=Counter+Books',
    metric1Value: '288 Pages',
    metric1LabelEn: '3-Quire Archival',
    metric1LabelSw: 'Quire 3 ya Ofisi',
    metric2Value: '70 GSM',
    metric2LabelEn: 'Zero Ink Bleed',
    metric2LabelSw: 'Haitoboi Wino',
    image: '/omega-hero-q3.webp',
    alt: 'OMEGA Counter Book Q3 288 Pages Archival Ledger',
  },
  {
    id: 'slide-exercise-books',
    titlePrefix: 'CLASSROOM',
    titleHighlight: 'OMEGA',
    titleSuffix: 'EXERCISE BOOKS',
    subEn: 'Single Line, Double Line & Square Grid 200, 100 & 80 Pages with durable stiff covers.',
    subSw: 'Madaftari ya Mazoezi ya Wanafunzi (Kurasa 200, 100 na 80) yenye jalada ngumu na ramani.',
    primaryCtaEn: 'Shop Exercise Books',
    primaryCtaSw: 'Nunua Madaftari',
    primaryHref: '/catalog?category=Exercise+Books',
    secondaryCtaEn: 'School Tenders',
    secondaryCtaSw: 'Zabuni za Shule',
    secondaryHref: '/wholesale',
    metric1Value: '200 & 100',
    metric1LabelEn: 'Pages Available',
    metric1LabelSw: 'Kurasa za Madaftari',
    metric2Value: 'Top Quality',
    metric2LabelEn: 'Smooth Writing',
    metric2LabelSw: 'Uandishi Mwanana',
    image: '/assets/omega-hero-exercise-books.png',
    alt: 'OMEGA Classroom Exercise Books',
  },
  {
    id: 'slide-office-stationery',
    titlePrefix: 'HEAVY-DUTY',
    titleHighlight: 'OMEGA',
    titleSuffix: 'KRAFT BAHASHA',
    subEn: 'Archival envelopes, registers, and office stationery manufactured for long-term durability.',
    subSw: 'Bahasha za khaki, rejesta na vifaa vya kiofisi vilivyotengenezwa kwa uimara wa kudumu.',
    primaryCtaEn: 'Shop Stationery',
    primaryCtaSw: 'Nunua Vifaa',
    primaryHref: '/catalog',
    secondaryCtaEn: 'Explore Variety',
    secondaryCtaSw: 'Gundua Mkusanyiko',
    secondaryHref: '/catalog',
    metric1Value: 'A3, A4, A5',
    metric1LabelEn: 'Envelopes in Stock',
    metric1LabelSw: 'Bahasha za Khaki',
    metric2Value: 'Nationwide',
    metric2LabelEn: 'Direct Dispatch',
    metric2LabelSw: 'Usafirishaji Nchi Nzima',
    image: '/assets/omega-hero-bahasha.png',
    alt: 'OMEGA Heavy Kraft Bahasha & Office Stationery',
  },
];

/**
 * Dynamic background with curved wave ribbons matching the OMEGA brand visual identity.
 * Features bold dynamic charcoal & crimson curves on the right side behind the books.
 */
const DynamicWaveBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0" aria-hidden="true">
      {/* Right Side Bold Dynamic Charcoal & Red Waves: Flowing behind the book showcase */}
      <svg
        className="absolute top-0 right-0 w-[55%] lg:w-[50%] xl:w-[46%] h-full opacity-95 hidden sm:block"
        viewBox="0 0 650 650"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="charcoalGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1C1C1F" />
            <stop offset="50%" stopColor="#141416" />
            <stop offset="100%" stopColor="#18181B" />
          </linearGradient>
          <linearGradient id="crimsonGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="50%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>

        {/* Deep Charcoal Backdrop Wave */}
        <path
          d="M 120 0 C 180 160, 80 300, 20 440 C -20 520, 30 610, 90 650 L 650 650 L 650 0 Z"
          fill="url(#charcoalGrad)"
        />

        {/* Sweeping Crimson Red Ribbon */}
        <path
          d="M 210 0 C 160 130, 240 240, 290 350 C 330 450, 270 560, 190 650 L 340 650 C 410 540, 450 410, 400 300 C 350 190, 300 90, 340 0 Z"
          fill="url(#crimsonGrad)"
          opacity="0.95"
        />

        {/* Secondary Vibrant Red Curve Swoosh */}
        <path
          d="M 360 0 C 300 110, 370 220, 450 310 C 530 400, 550 530, 490 650 L 590 650 C 650 500, 610 370, 530 270 C 450 170, 420 70, 460 0 Z"
          fill="#D63A3A"
          opacity="0.85"
        />

        {/* Subtle Silver Dashed Accent Line */}
        <path
          d="M 160 20 C 210 170, 150 290, 80 420"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeDasharray="6 4"
          opacity="0.3"
        />
        {/* Dynamic Curved Red Accent Lines */}
        <path
          d="M 260 30 C 220 160, 290 270, 340 380"
          stroke="#F87171"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M 10 480 C 70 540, 160 580, 260 610"
          stroke="#DC2626"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </div>
  );
};

export const Hero: React.FC = () => {
  const { language } = useStore();
  const [currentIdx, setCurrentIdx] = useState(0); // Default: Slide 0 (The Ultimate OMEGA Counter Book)
  const [isPaused, setIsPaused] = useState(false);

  // Auto-advance slides every 6 seconds unless user is hovering
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const slide = HERO_SLIDES[currentIdx];

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      aria-label="Hero Showcase"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full overflow-hidden bg-white min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] flex items-center transition-colors duration-200"
    >
      {/* Dynamic Background SVG Waves (Matches Reference Mockup) */}
      <DynamicWaveBackground />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          
          {/* ========================================================
              LEFT COLUMN: Typography, CTAs, and Trust Metrics (7 cols)
              ======================================================== */}
          <div className="lg:col-span-7 max-w-2xl text-left space-y-5 sm:space-y-6">
            
            {/* Animated Headline & Subtitle */}
            <div className="min-h-[170px] sm:min-h-[200px] flex flex-col justify-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3 sm:space-y-4"
                >
                  {/* Headline: Exact match to reference mockup */}
                  <div>
                    {/* Line 1: Kicker / Prefix in bold black */}
                    <div className="text-zinc-950 font-black text-2xl sm:text-4xl lg:text-[44px] xl:text-[48px] tracking-tight uppercase leading-none mb-1.5 sm:mb-2">
                      {slide.titlePrefix}
                    </div>

                    {/* Lines 2 & 3: Brand & Product in bold crimson red */}
                    <h1 className="font-sans font-black tracking-tight leading-[0.92] text-[#D63A3A] text-4xl sm:text-6xl lg:text-[68px] xl:text-[76px] uppercase">
                      <span className="block">{slide.titleHighlight}</span>
                      <span className="block mt-1 sm:mt-2">{slide.titleSuffix}</span>
                    </h1>
                  </div>

                  {/* Subtitle */}
                  <p className="text-sm sm:text-base lg:text-[17px] text-zinc-600 font-medium leading-relaxed max-w-lg pt-1">
                    {language === 'sw' ? slide.subSw : slide.subEn}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* CTA Buttons: Shop Online (Red Pill) + Explore Variety (White Pill) */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
              {/* Primary Action Button (Red Filled Pill) */}
              <Link
                to={slide.primaryHref}
                className="inline-flex items-center justify-center gap-2.5 px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-[#D63A3A] hover:bg-[#B91C1C] active:scale-95 text-white text-xs sm:text-sm font-bold tracking-wide shadow-lg shadow-red-600/30 hover:shadow-red-600/40 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>{language === 'sw' ? slide.primaryCtaSw : slide.primaryCtaEn}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Secondary Action Button (White Bordered Pill) */}
              <Link
                to={slide.secondaryHref}
                className="inline-flex items-center justify-center px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-white hover:bg-zinc-50 border border-zinc-300 hover:border-zinc-800 text-zinc-900 text-xs sm:text-sm font-bold shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>{language === 'sw' ? slide.secondaryCtaSw : slide.secondaryCtaEn}</span>
              </Link>
            </div>

            {/* Metrics & Quality Specs (Two Columns with Vertical Divider) */}
            <div className="pt-6 sm:pt-7 border-t border-zinc-200/90 max-w-md">
              <div className="flex items-center gap-8 sm:gap-10">
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">
                    {slide.metric1Value}
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold text-zinc-500 mt-0.5">
                    {language === 'sw' ? slide.metric1LabelSw : slide.metric1LabelEn}
                  </div>
                </div>

                <div className="h-10 w-px bg-zinc-300" />

                <div>
                  <div className="text-2xl sm:text-3xl font-black text-[#111111] tracking-tight">
                    {slide.metric2Value}
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold text-zinc-500 mt-0.5">
                    {language === 'sw' ? slide.metric2LabelSw : slide.metric2LabelEn}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ========================================================
              RIGHT COLUMN: 3D Books Showcase & Floating Quality Badge (5 cols)
              ======================================================== */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <div className="relative w-full max-w-[480px] sm:max-w-[540px] xl:max-w-[600px] mx-auto flex flex-col items-center justify-center">
              
              {/* Floating Quality Seal Badge (Top-Right of Books) */}
              <div
                className="absolute -top-3 sm:-top-5 right-2 sm:right-6 z-20 w-[74px] h-[74px] sm:w-[88px] sm:h-[88px] rounded-full bg-white shadow-xl flex flex-col items-center justify-center text-center p-1.5 border border-zinc-200 rotate-6 hover:rotate-0 transition-transform duration-300 pointer-events-none select-none"
                style={{
                  boxShadow: '0 12px 28px -4px rgba(0, 0, 0, 0.16), 0 8px 12px -6px rgba(0, 0, 0, 0.1)',
                }}
              >
                <div className="w-full h-full rounded-full border border-dashed border-zinc-300 flex flex-col items-center justify-center p-1 bg-gradient-to-b from-white to-zinc-50">
                  <span className="text-[9px] sm:text-[10px] font-bold text-zinc-800 leading-tight uppercase tracking-tight">
                    Premium
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-black text-[#D63A3A] leading-tight uppercase tracking-tight">
                    Paper
                  </span>
                  <span className="text-[8px] sm:text-[9px] font-bold text-zinc-600 leading-tight uppercase tracking-tight">
                    Quality
                  </span>
                </div>
              </div>

              {/* The Books Composition Showcase */}
              <div className="relative w-full aspect-[1000/700] flex items-center justify-center overflow-visible">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={slide.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full flex items-center justify-center cursor-pointer"
                    onClick={handleNext}
                  >
                    <picture className="w-full h-full flex items-center justify-center">
                      {slide.image2x && (
                        <source srcSet={`${slide.image} 1x, ${slide.image2x} 2x`} />
                      )}
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        width={1000}
                        height={700}
                        loading="eager"
                        fetchPriority="high"
                        decoding="sync"
                        className="w-full h-auto max-h-[380px] sm:max-h-[430px] object-contain drop-shadow-[0_24px_35px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:scale-[1.02]"
                      />
                    </picture>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Carousel Indicator Dots at Bottom (Active Red Pill + Inactive Dots) */}
              <div
                role="tablist"
                aria-label="Hero slider pagination"
                className="flex items-center justify-center gap-2.5 mt-4 sm:mt-5 z-20"
              >
                {/* Mobile Previous Button */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous slide"
                  className="sm:hidden w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {HERO_SLIDES.map((s, idx) => {
                  const isActive = idx === currentIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View slide ${idx + 1}`}
                      onClick={() => setCurrentIdx(idx)}
                      className={`relative h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-8 bg-[#D63A3A] shadow-xs'
                          : 'w-2 bg-zinc-300 hover:bg-zinc-400'
                      }`}
                    />
                  );
                })}

                {/* Mobile Next Button */}
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next slide"
                  className="sm:hidden w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
