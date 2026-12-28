import React from 'react';

/**
 * Top Progress Bar + Clean Skeleton Grid Loader matching modern progressive-load UX.
 * First paints the top bar & layout skeleton instead of blocking with a spinner modal.
 */
export const RouteLoader: React.FC = () => {
  return (
    <div className="min-h-[75vh] w-full bg-[#FAFAFA]">
      {/* Top Slim Animated Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-zinc-200/80 overflow-hidden z-50">
        <div
          className="h-full bg-gradient-to-r from-[#B91C1C] via-[#D63A3A] to-[#EF4444] animate-[pulse_1.1s_ease-in-out_infinite] transition-all duration-300"
          style={{ width: '65%' }}
        />
      </div>

      {/* Skeleton Layout Grid (Sidebar + 3x2 Product Cards) */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Filter / Info Skeleton */}
          <div className="hidden lg:block lg:col-span-3 space-y-5 animate-pulse">
            <div className="h-4 w-28 bg-zinc-200/80 rounded" />
            <div className="h-3 w-36 bg-zinc-200/60 rounded" />
            <div className="h-3 w-24 bg-zinc-200/60 rounded" />
            <div className="pt-4 space-y-3">
              <div className="h-8 w-8 rounded-full bg-zinc-200/70" />
              <div className="h-3 w-32 bg-zinc-200/60 rounded" />
              <div className="h-3 w-28 bg-zinc-200/60 rounded" />
            </div>
          </div>

          {/* Right Cards Skeleton Grid (matches exact ProductCard.tsx layout) */}
          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 animate-pulse">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg p-2.5 sm:p-3 flex flex-col justify-between border border-[#E6E0D5] shadow-[0_1px_4px_rgba(20,20,22,0.04)]"
              >
                {/* Square image placeholder with discount pill & wishlist button */}
                <div className="relative w-full aspect-square rounded-md bg-zinc-100/90 overflow-hidden">
                  <div className="absolute top-2 left-2 w-10 h-4 rounded bg-red-100/90" />
                  <div className="absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-[#E6E0D5]" />
                </div>

                {/* Details matching ProductCard */}
                <div className="mt-2.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-2/3 bg-zinc-200/70 rounded" />
                    <div className="h-3.5 w-full bg-zinc-200/85 rounded" />
                    <div className="h-3.5 w-3/4 bg-zinc-200/70 rounded" />
                    <div className="flex items-center gap-2 pt-0.5">
                      <div className="h-5 w-12 rounded bg-emerald-100/90" />
                      <div className="h-2.5 w-16 rounded bg-zinc-200/60" />
                    </div>
                  </div>

                  {/* Price & Add button row */}
                  <div className="flex items-end justify-between gap-2 pt-2">
                    <div className="space-y-1.5">
                      <div className="h-4 w-20 bg-zinc-300/70 rounded" />
                      <div className="h-2.5 w-16 bg-zinc-200/70 rounded" />
                    </div>
                    <div className="h-9 w-16 sm:w-18 rounded-lg bg-zinc-200/90 shrink-0" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteLoader;
