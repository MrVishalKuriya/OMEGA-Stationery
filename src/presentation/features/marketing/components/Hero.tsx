import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '@/context/StoreContext';

interface HeroSlide {
  id: string;
  titleLine1: string;
  titleLine2: string;
  titleLine3: string;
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
    id: 'slide-q3-benchmark',
    titleLine1: 'OMEGA',
    titleLine2: 'Q3',
    titleLine3: 'BENCHMARK',
    subEn: 'The Perfect Choice for Your Business.',
    subSw: 'Chaguo Bora Zaidi kwa Biashara na Ofisi Yako.',
    primaryCtaEn: 'Shop Now',
    primaryCtaSw: 'Nunua Sasa',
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
    image: '/omega-hero-q3.png',
    alt: 'OMEGA Counter Book Q3 288 Pages Archival Ledger',
  },
  {
    id: 'slide-counter-books',
    titleLine1: 'THE ULTIMATE',
    titleLine2: 'OMEGA',
    titleLine3: 'COUNTER BOOK',
    subEn: 'Built Strong for Every Scholar, Creator & Professional.',
    subSw: 'Imejengwa Imara kwa Kila Mwanafunzi, Mbunifu na Mtaalamu.',
    primaryCtaEn: 'Shop Now',
    primaryCtaSw: 'Nunua Sasa',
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
    id: 'slide-exercise-books',
    titleLine1: 'CLASSROOM',
    titleLine2: 'OMEGA',
    titleLine3: 'EXERCISE BOOKS',
    subEn: 'Single Line, Double Line & Square Grid 200, 100 & 80 Pages with durable stiff covers.',
    subSw: 'Madaftari ya Mazoezi ya Wanafunzi (Kurasa 200, 100 na 80) yenye jalada ngumu na ramani.',
    primaryCtaEn: 'Shop Now',
    primaryCtaSw: 'Nunua Sasa',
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
    titleLine1: 'HEAVY-DUTY',
    titleLine2: 'OMEGA',
    titleLine3: 'KRAFT BAHASHA',
    subEn: 'Archival envelopes, registers, and office stationery manufactured for long-term durability.',
    subSw: 'Bahasha za khaki, rejesta na vifaa vya kiofisi vilivyotengenezwa kwa uimara wa kudumu.',
    primaryCtaEn: 'Shop Now',
    primaryCtaSw: 'Nunua Sasa',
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
 * Rich Dark Crimson Luxury Backdrop matching the OMEGA Q3 Benchmark Hero design.
 */
const CrimsonBenchmarkBackdrop: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0" aria-hidden="true">
      {/* Subtle Crimson Spotlight Glow behind the product */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 75% 42%, rgba(220, 38, 38, 0.42) 0%, rgba(127, 29, 29, 0.22) 40%, transparent 72%)',
        }}
      />

      {/* Sweeping Vibrant Crimson Accent Ribbon along the bottom-right */}
      <svg
        className="absolute bottom-0 right-0 w-full h-[180px] sm:h-[260px] lg:h-[320px] opacity-90"
        viewBox="0 0 1440 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="omegaCrimsonSweep" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#991B1B" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#DC2626" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M 0 320 C 380 315, 760 220, 1440 90 L 1440 320 Z"
          fill="url(#omegaCrimsonSweep)"
        />
        <path
          d="M 240 320 C 640 290, 980 210, 1440 145 L 1440 320 Z"
          fill="#B91C1C"
          opacity="0.45"
        />
      </svg>
    </div>
  );
};

export const Hero: React.FC = () => {
  const { language } = useStore();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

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
      className="relative w-full overflow-hidden bg-gradient-to-br from-[#0D0404] via-[#450A0A] to-[#991B1B] text-white min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] flex items-center"
    >
      {/* Dynamic Dark Crimson Backdrop */}
      <CrimsonBenchmarkBackdrop />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 xl:px-20 pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          
          {/* ========================================================
              LEFT COLUMN: Bold White Typography, White Pill CTA & Metrics
              ======================================================== */}
          <div className="lg:col-span-6 xl:col-span-6 max-w-xl text-left space-y-5 sm:space-y-6">
            
            {/* Animated Headline & Subtitle */}
            <div className="min-h-[180px] sm:min-h-[210px] flex flex-col justify-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-3 sm:space-y-4"
                >
                  <h1 className="font-sans font-black tracking-tight leading-[0.98] text-white text-4xl sm:text-5xl lg:text-[58px] xl:text-[66px] uppercase drop-shadow-sm">
                    <span className="block">{slide.titleLine1}</span>
                    <span className="block mt-1">{slide.titleLine2}</span>
                    <span className="block mt-1">{slide.titleLine3}</span>
                  </h1>

                  <p className="text-base sm:text-lg lg:text-[19px] text-red-100/95 font-medium leading-relaxed max-w-md pt-1">
                    {language === 'sw' ? slide.subSw : slide.subEn}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* CTA Buttons: Crisp White Pill ("Shop Now ->") + Subtle Glass Outline */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
              <Link
                to={slide.primaryHref}
                className="inline-flex items-center justify-center gap-2.5 px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-white hover:bg-red-50 active:scale-95 text-[#7F1D1D] text-xs sm:text-sm font-black tracking-wide shadow-xl shadow-black/25 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>{language === 'sw' ? slide.primaryCtaSw : slide.primaryCtaEn}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>

              <Link
                to={slide.secondaryHref}
                className="inline-flex items-center justify-center px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-bold backdrop-blur-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>{language === 'sw' ? slide.secondaryCtaSw : slide.secondaryCtaEn}</span>
              </Link>
            </div>

            {/* Metrics & Quality Specs */}
            <div className="pt-6 sm:pt-7 border-t border-white/15 max-w-md">
              <div className="flex items-center gap-8 sm:gap-10">
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {slide.metric1Value}
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold text-red-100/80 mt-0.5">
                    {language === 'sw' ? slide.metric1LabelSw : slide.metric1LabelEn}
                  </div>
                </div>

                <div className="h-10 w-px bg-white/20" />

                <div>
                  <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {slide.metric2Value}
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold text-red-100/80 mt-0.5">
                    {language === 'sw' ? slide.metric2LabelSw : slide.metric2LabelEn}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ========================================================
              RIGHT COLUMN: 3D Product Showcase & Floating Badge
              ======================================================== */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-center justify-center relative">
            <div className="relative w-full max-w-[460px] sm:max-w-[520px] xl:max-w-[560px] mx-auto flex flex-col items-center justify-center">
              
              {/* Floating Quality Seal Badge */}
              <div
                className="absolute -top-2 sm:-top-4 right-2 sm:right-6 z-20 w-[72px] h-[72px] sm:w-[86px] sm:h-[86px] rounded-full bg-white shadow-2xl flex flex-col items-center justify-center text-center p-1.5 border border-red-100 rotate-6 hover:rotate-0 transition-transform duration-300 pointer-events-none select-none"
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

              {/* Transparent Product Render */}
              <div className="relative w-full aspect-[1000/700] flex items-center justify-center overflow-visible">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={slide.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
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
                        className="w-full h-auto max-h-[380px] sm:max-h-[440px] object-contain drop-shadow-[0_28px_45px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </picture>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Carousel Indicator Dots at Bottom */}
              <div
                role="tablist"
                aria-label="Hero slider pagination"
                className="flex items-center justify-center gap-2.5 mt-4 sm:mt-5 z-20"
              >
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous slide"
                  className="sm:hidden w-7 h-7 rounded-full flex items-center justify-center text-white/70 hover:text-white"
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
                          ? 'w-8 bg-white shadow-xs'
                          : 'w-2 bg-white/35 hover:bg-white/60'
                      }`}
                    />
                  );
                })}

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next slide"
                  className="sm:hidden w-7 h-7 rounded-full flex items-center justify-center text-white/70 hover:text-white"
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
