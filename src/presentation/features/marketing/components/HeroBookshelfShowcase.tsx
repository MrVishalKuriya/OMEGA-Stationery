import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

export interface ShelfBookItem {
  id: string;
  slideIndex?: number; // Maps to HERO_SLIDES index (0=Q2, 1=Q3, 2=Q4)
  spineTitle: string;
  coverTitle: string;
  subtitle: string;
  authorLine: string;
  specBadge: string;
  bgColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  heightPx: number;
  spineWidthPx: number;
  coverMotif:
    | 'numeral-2'
    | 'gold-sun'
    | 'numeral-4'
    | 'ivory-plate'
    | 'ampersand'
    | 'triple-dots'
    | 'arch'
    | 'waves';
  bottomSymbol: 'triangle' | 'circle' | 'diamond' | 'bars';
  visibilityClass?: string;
}

export const OMEGA_SHELF_BOOKS: ShelfBookItem[] = [
  {
    id: 'book-exercise-100',
    spineTitle: 'Exercise 100P',
    coverTitle: 'Exercise 100',
    subtitle: '70 GSM Ruled · A5',
    authorLine: 'OMEGA School',
    specBadge: '100 Pages',
    bgColor: '#E5DEC9',
    textColor: '#23201B',
    mutedColor: '#665E52',
    accentColor: '#B85432',
    heightPx: 274,
    spineWidthPx: 38,
    coverMotif: 'ampersand',
    bottomSymbol: 'triangle',
    visibilityClass: 'hidden xl:block',
  },
  {
    id: 'book-q2',
    slideIndex: 0,
    spineTitle: 'Counter Book Q2',
    coverTitle: 'Counter Q2',
    subtitle: '2 Quire · 192 Pages',
    authorLine: 'OMEGA Commercial',
    specBadge: '2Q · 192P',
    bgColor: '#43576B',
    textColor: '#ECE7DC',
    mutedColor: '#BCC6D1',
    accentColor: '#8B9EB3',
    heightPx: 296,
    spineWidthPx: 40,
    coverMotif: 'numeral-2',
    bottomSymbol: 'circle',
  },
  {
    id: 'book-stiff-200',
    spineTitle: 'Stiff Cover',
    coverTitle: 'Stiff Cover',
    subtitle: 'Hardbound · 200 Pages',
    authorLine: 'OMEGA Classic',
    specBadge: '200 Pages',
    bgColor: '#6E242B',
    textColor: '#F3ECE2',
    mutedColor: '#D6B6B9',
    accentColor: '#EAE1CE',
    heightPx: 252,
    spineWidthPx: 34,
    coverMotif: 'ivory-plate',
    bottomSymbol: 'triangle',
  },
  {
    id: 'book-shorthand',
    spineTitle: 'Shorthand Pad',
    coverTitle: 'Shorthand',
    subtitle: 'Pitman Ruled · 160P',
    authorLine: 'OMEGA Office',
    specBadge: '160 Pages',
    bgColor: '#C99B3B',
    textColor: '#1E1A12',
    mutedColor: '#544522',
    accentColor: '#241E14',
    heightPx: 272,
    spineWidthPx: 36,
    coverMotif: 'arch',
    bottomSymbol: 'diamond',
    visibilityClass: 'hidden sm:block',
  },
  {
    id: 'book-q3',
    slideIndex: 1,
    spineTitle: 'Counter Book Q3',
    coverTitle: 'Counter Q3',
    subtitle: '3 Quire · 288 Pages',
    authorLine: 'OMEGA Flagship',
    specBadge: '★ 3Q · 288P',
    bgColor: '#1E2E42',
    textColor: '#F2ECE0',
    mutedColor: '#A9B8C9',
    accentColor: '#DDA243',
    heightPx: 316,
    spineWidthPx: 44,
    coverMotif: 'gold-sun',
    bottomSymbol: 'diamond',
  },
  {
    id: 'book-graph-lab',
    spineTitle: 'Graph & Lab',
    coverTitle: 'Graph & Lab',
    subtitle: '2mm Grid · 96 Pages',
    authorLine: 'OMEGA Science',
    specBadge: '96 Pages',
    bgColor: '#565D3B',
    textColor: '#EFEBD9',
    mutedColor: '#C4C9B0',
    accentColor: '#DDA243',
    heightPx: 304,
    spineWidthPx: 42,
    coverMotif: 'triple-dots',
    bottomSymbol: 'circle',
  },
  {
    id: 'book-q4',
    slideIndex: 2,
    spineTitle: 'Counter Book Q4',
    coverTitle: 'Counter Q4',
    subtitle: '4 Quire · 384 Pages',
    authorLine: 'OMEGA Heavyweight',
    specBadge: '4Q · 384P',
    bgColor: '#A9522F',
    textColor: '#FAF3EB',
    mutedColor: '#E8C5B5',
    accentColor: '#F0CFB8',
    heightPx: 290,
    spineWidthPx: 38,
    coverMotif: 'numeral-4',
    bottomSymbol: 'triangle',
  },
  {
    id: 'book-cash-ledger',
    spineTitle: 'Cash Ledger',
    coverTitle: 'Cash Ledger',
    subtitle: 'Archival · 400 Pages',
    authorLine: 'OMEGA Accounts',
    specBadge: '400 Pages',
    bgColor: '#416560',
    textColor: '#EEF2EF',
    mutedColor: '#B2C8C5',
    accentColor: '#D6E4E1',
    heightPx: 308,
    spineWidthPx: 40,
    coverMotif: 'waves',
    bottomSymbol: 'bars',
    visibilityClass: 'hidden xl:block',
  },
];

const BottomGlyph: React.FC<{
  symbol: ShelfBookItem['bottomSymbol'];
  color: string;
}> = ({ symbol, color }) => {
  if (symbol === 'triangle') {
    return (
      <svg width="8" height="8" viewBox="0 0 10 10" fill={color} aria-hidden="true">
        <polygon points="5,1 9,9 1,9" />
      </svg>
    );
  }
  if (symbol === 'circle') {
    return (
      <span
        aria-hidden="true"
        className="block w-[7px] h-[7px] rounded-full"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (symbol === 'diamond') {
    return (
      <span
        aria-hidden="true"
        className="block w-[6px] h-[6px] rotate-45"
        style={{ backgroundColor: color }}
      />
    );
  }
  return (
    <span aria-hidden="true" className="flex flex-col gap-[2px]">
      <span className="block w-[8px] h-[1.5px]" style={{ backgroundColor: color }} />
      <span className="block w-[8px] h-[1.5px]" style={{ backgroundColor: color }} />
    </span>
  );
};

const SpineTopEmblem: React.FC<{ book: ShelfBookItem }> = ({ book }) => {
  switch (book.coverMotif) {
    case 'ampersand':
      return (
        <span
          className="font-serif text-lg font-bold leading-none select-none"
          style={{ color: book.accentColor }}
        >
          &amp;
        </span>
      );
    case 'numeral-2':
      return (
        <span
          className="font-sans text-base font-semibold leading-none select-none"
          style={{ color: book.textColor }}
        >
          2
        </span>
      );
    case 'numeral-4':
      return (
        <span
          className="font-sans text-base font-semibold leading-none select-none"
          style={{ color: book.textColor }}
        >
          4
        </span>
      );
    case 'gold-sun':
      return (
        <span
          className="block w-3.5 h-3.5 rounded-full shadow-xs"
          style={{ backgroundColor: book.accentColor }}
        />
      );
    case 'triple-dots':
      return (
        <span className="flex flex-col items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E9E4D2]" />
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: book.accentColor }} />
          <span className="w-1.5 h-1.5 rounded-full bg-[#E9E4D2]" />
        </span>
      );
    case 'arch':
      return (
        <span
          className="block w-2.5 h-3.5 rounded-t-full opacity-80"
          style={{ backgroundColor: book.textColor }}
        />
      );
    case 'waves':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 18 18"
          fill="none"
          stroke={book.accentColor}
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <path d="M2 5c2-1.5 3.5 1.5 5.5 0s3.5 1.5 5.5 0 2.5 1 3 0" />
          <path d="M2 9c2-1.5 3.5 1.5 5.5 0s3.5 1.5 5.5 0 2.5 1 3 0" />
          <path d="M2 13c2-1.5 3.5 1.5 5.5 0s3.5 1.5 5.5 0 2.5 1 3 0" />
        </svg>
      );
    default:
      return null;
  }
};

const BookCoverArtwork: React.FC<{ book: ShelfBookItem }> = ({ book }) => {
  switch (book.coverMotif) {
    case 'numeral-2':
      return (
        <div className="relative w-full h-full flex flex-col justify-between p-4 pl-6 overflow-hidden">
          <div className="relative z-10 text-left">
            <h3
              className="font-sans text-[20px] sm:text-[22px] font-semibold tracking-tight leading-tight"
              style={{ color: book.textColor }}
            >
              {book.coverTitle}
            </h3>
            <p className="text-[11px] font-sans mt-1" style={{ color: book.mutedColor }}>
              {book.subtitle}
            </p>
          </div>

          {/* Giant Editorial Watermark Numeral (Matching showcase-9 Reference #1) */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-8 -right-2 font-sans font-semibold text-[188px] leading-none tracking-tighter opacity-45"
            style={{ color: book.accentColor }}
          >
            2
          </span>

          <div className="relative z-10 flex items-center justify-between">
            <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
            <span
              className="text-[9px] font-mono uppercase tracking-widest opacity-80"
              style={{ color: book.textColor }}
            >
              OMEGA
            </span>
          </div>
        </div>
      );

    case 'gold-sun':
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-between py-6 px-4 pl-6 text-center overflow-hidden">
          {/* Iconic Large Gold Sun Circle (Matching showcase-9 Reference #2) */}
          <div className="flex-1 flex items-center justify-center w-full">
            <div
              className="w-[116px] h-[116px] sm:w-[132px] sm:h-[132px] rounded-full shadow-[inset_0_2px_12px_rgba(255,255,255,0.22)]"
              style={{ backgroundColor: book.accentColor }}
            />
          </div>

          <div className="space-y-1 mt-3">
            <h3
              className="font-serif text-[22px] sm:text-[24px] font-medium tracking-tight leading-none"
              style={{ color: book.textColor }}
            >
              {book.coverTitle}
            </h3>
            <p className="text-[11px] font-serif tracking-wide" style={{ color: book.mutedColor }}>
              {book.subtitle}
            </p>
          </div>

          <div className="pt-3 flex items-center justify-center">
            <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
          </div>
        </div>
      );

    case 'numeral-4':
      return (
        <div className="relative w-full h-full flex flex-col justify-between p-4 pl-6 overflow-hidden">
          <div className="relative z-10 text-left">
            <span
              className="text-[9px] font-mono uppercase tracking-[0.2em] block mb-1"
              style={{ color: book.mutedColor }}
            >
              {book.authorLine}
            </span>
            <h3
              className="font-serif text-[21px] sm:text-[23px] font-semibold tracking-tight leading-tight"
              style={{ color: book.textColor }}
            >
              {book.coverTitle}
            </h3>
            <p className="text-[11px] font-sans mt-1" style={{ color: book.mutedColor }}>
              {book.subtitle}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-7 -right-1 font-sans font-semibold text-[182px] leading-none tracking-tighter opacity-25"
            style={{ color: book.accentColor }}
          >
            4
          </span>

          <div className="relative z-10 flex items-center justify-between">
            <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
            <span
              className="text-[9px] font-mono uppercase tracking-widest opacity-85"
              style={{ color: book.textColor }}
            >
              70 GSM
            </span>
          </div>
        </div>
      );

    case 'ivory-plate':
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-between py-5 px-4 pl-6 text-center">
          <div
            className="w-full py-5 px-3 rounded-[2px] shadow-xs border border-black/10"
            style={{ backgroundColor: book.accentColor }}
          >
            <h3 className="font-serif text-[17px] font-bold text-[#3D1518] leading-tight">
              {book.coverTitle}
            </h3>
            <p className="text-[10px] font-mono text-[#6E242B] mt-1">{book.subtitle}</p>
          </div>
          <div className="space-y-2 flex flex-col items-center">
            <span className="text-[10px] font-serif tracking-wide" style={{ color: book.mutedColor }}>
              {book.authorLine}
            </span>
            <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
          </div>
        </div>
      );

    case 'triple-dots':
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-between py-6 px-4 pl-6 text-center">
          <div className="flex items-center gap-2.5 pt-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#EFEBD9]" />
            <span className="w-4 h-4 rounded-full" style={{ backgroundColor: book.accentColor }} />
            <span className="w-3.5 h-3.5 rounded-full bg-[#EFEBD9]" />
          </div>
          <div className="space-y-1">
            <h3
              className="font-serif text-[21px] font-medium tracking-tight"
              style={{ color: book.textColor }}
            >
              {book.coverTitle}
            </h3>
            <p className="text-[11px] font-sans" style={{ color: book.mutedColor }}>
              {book.subtitle}
            </p>
          </div>
          <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
        </div>
      );

    case 'ampersand':
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-between py-6 px-4 pl-6 text-center">
          <span
            className="font-serif text-[64px] leading-none font-normal mt-2"
            style={{ color: book.accentColor }}
          >
            &amp;
          </span>
          <div className="space-y-1">
            <h3 className="font-serif text-[20px] font-semibold" style={{ color: book.textColor }}>
              {book.coverTitle}
            </h3>
            <p className="text-[11px] font-sans" style={{ color: book.mutedColor }}>
              {book.subtitle}
            </p>
          </div>
          <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
        </div>
      );

    case 'arch':
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-between py-6 px-4 pl-6 text-center">
          <div
            className="w-16 h-24 rounded-t-full opacity-90 mt-1"
            style={{ backgroundColor: book.accentColor }}
          />
          <div className="space-y-1">
            <h3 className="font-serif text-[20px] font-bold" style={{ color: book.textColor }}>
              {book.coverTitle}
            </h3>
            <p className="text-[11px] font-sans" style={{ color: book.mutedColor }}>
              {book.subtitle}
            </p>
          </div>
          <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
        </div>
      );

    case 'waves':
      return (
        <div className="relative w-full h-full flex flex-col items-center justify-between py-6 px-4 pl-6 text-center">
          <svg
            width="68"
            height="44"
            viewBox="0 0 68 44"
            fill="none"
            stroke={book.accentColor}
            strokeWidth="2.2"
            className="mt-4 opacity-85"
            aria-hidden="true"
          >
            <path d="M4 10c8-6 14 6 22 0s14 6 22 0 10 4 16 0" />
            <path d="M4 22c8-6 14 6 22 0s14 6 22 0 10 4 16 0" />
            <path d="M4 34c8-6 14 6 22 0s14 6 22 0 10 4 16 0" />
          </svg>
          <div className="space-y-1">
            <h3 className="font-serif text-[20px] font-medium" style={{ color: book.textColor }}>
              {book.coverTitle}
            </h3>
            <p className="text-[11px] font-sans" style={{ color: book.mutedColor }}>
              {book.subtitle}
            </p>
          </div>
          <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
        </div>
      );
  }
};

interface HeroBookshelfShowcaseProps {
  activeBookId: string;
  onSelectBook: (book: ShelfBookItem) => void;
}

export const HeroBookshelfShowcase: React.FC<HeroBookshelfShowcaseProps> = ({
  activeBookId,
  onSelectBook,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isMobileViewport, setIsMobileViewport] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <div className="w-full select-none">
      {/* Studio Dark Architectural Shelf Stage (Faithful to React Bits Pro showcase-9) */}
      <div className="relative w-full rounded-[24px] bg-[#141416] border border-white/10 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.52)] overflow-hidden pt-6 sm:pt-9">
        {/* Subtle studio overhead soft ambient wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white/[0.04] to-transparent"
        />

        {/* Books Row Standing Flush on Shelf */}
        <div
          role="listbox"
          aria-label="OMEGA Stationery Bookshelf Showcase"
          className="relative z-10 flex items-end justify-center gap-[5px] sm:gap-[6px] px-3 sm:px-5 h-[296px] sm:h-[330px]"
        >
          {OMEGA_SHELF_BOOKS.map((book) => {
            const isOpen = book.id === activeBookId;
            const openWidth = isMobileViewport ? 162 : 196;
            const closedWidth = isMobileViewport
              ? Math.max(30, book.spineWidthPx - 5)
              : book.spineWidthPx;

            return (
              <motion.button
                key={book.id}
                type="button"
                role="option"
                aria-selected={isOpen}
                aria-label={`${book.coverTitle} — ${book.subtitle}`}
                onClick={() => onSelectBook(book)}
                initial={false}
                animate={{
                  width: isOpen ? openWidth : closedWidth,
                  y: 0,
                }}
                whileHover={isOpen || prefersReducedMotion ? undefined : { y: -5 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.05 }
                    : {
                        type: 'spring',
                        stiffness: 290,
                        damping: 30,
                        mass: 0.85,
                      }
                }
                style={{
                  height: `${isMobileViewport ? Math.round(book.heightPx * 0.88) : book.heightPx}px`,
                  backgroundColor: book.bgColor,
                }}
                className={`${
                  book.visibilityClass || 'block'
                } relative shrink-0 rounded-t-[3px] rounded-b-[1px] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B44C] shadow-[0_12px_24px_rgba(0,0,0,0.55)]`}
              >
                {/* Cylindrical Spine Lighting Overlay (when closed) OR Flat Matte Cover + Binding Groove (when open) */}
                {!isOpen ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 18%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.26) 86%, rgba(0,0,0,0.44) 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)',
                    }}
                  />
                ) : (
                  <>
                    {/* Left Hardcover Spine Hinge Groove (exact showcase-9 detail) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-[13px] z-20"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.16) 45%, rgba(0,0,0,0.26) 76%, rgba(255,255,255,0.12) 92%, rgba(0,0,0,0) 100%)',
                      }}
                    />
                    {/* Subtle Matte Paper Cover Illumination */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20"
                      style={{
                        background:
                          'linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 48%, rgba(0,0,0,0.18) 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
                      }}
                    />
                  </>
                )}

                {/* Animated Face Switch: Spine vs Front Cover */}
                <AnimatePresence mode="wait" initial={false}>
                  {isOpen ? (
                    <motion.div
                      key="cover"
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -8 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="relative z-10 w-full h-full"
                    >
                      <BookCoverArtwork book={book} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="spine"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="relative z-10 w-full h-full flex flex-col items-center justify-between py-3.5 px-1"
                    >
                      {/* Top Spine Emblem */}
                      <div className="h-6 flex items-center justify-center shrink-0">
                        <SpineTopEmblem book={book} />
                      </div>

                      {/* Vertical Spine Title (writing-mode: vertical-rl) */}
                      {book.coverMotif === 'ivory-plate' ? (
                        <div
                          className="my-1 px-1 py-2.5 rounded-[1px] shadow-2xs flex items-center justify-center"
                          style={{ backgroundColor: book.accentColor }}
                        >
                          <span
                            className="font-serif text-[11px] font-semibold tracking-wide whitespace-nowrap"
                            style={{
                              writingMode: 'vertical-rl',
                              color: '#3D1518',
                            }}
                          >
                            {book.spineTitle}
                          </span>
                        </div>
                      ) : (
                        <span
                          className="font-serif text-[12.5px] font-medium tracking-wide whitespace-nowrap leading-none"
                          style={{
                            writingMode: 'vertical-rl',
                            color: book.textColor,
                          }}
                        >
                          {book.spineTitle}
                        </span>
                      )}

                      {/* Lower Spine Spec / Maker + Bottom Geometric Mark */}
                      <div className="flex flex-col items-center gap-2.5 shrink-0">
                        <span
                          className="font-serif text-[9.5px] tracking-wider whitespace-nowrap opacity-80"
                          style={{
                            writingMode: 'vertical-rl',
                            color: book.mutedColor,
                          }}
                        >
                          {book.specBadge}
                        </span>
                        <BottomGlyph symbol={book.bottomSymbol} color={book.textColor} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {/* Sleek Architectural Shelf Ledge Beneath Books */}
        <div className="relative z-20 w-full h-[18px] bg-[#1C1C1F] border-t border-white/[0.08] shadow-[inset_0_4px_10px_rgba(0,0,0,0.65)]">
          {/* Contact Ambient Shadow Line Directly Under Books */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[5px] bg-gradient-to-b from-black/75 to-transparent"
          />
        </div>
      </div>
    </div>
  );
};

export default HeroBookshelfShowcase;
