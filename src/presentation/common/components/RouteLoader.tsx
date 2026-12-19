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

          {/* Right Cards Skeleton Grid */}
          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 animate-pulse">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-zinc-200/70 overflow-hidden shadow-2xs"
              >
                <div className="aspect-[4/3] bg-zinc-200/70" />
                <div className="p-3.5 space-y-2.5">
                  <div className="h-2.5 w-1/2 bg-zinc-200/70 rounded" />
                  <div className="h-3.5 w-5/6 bg-zinc-200/80 rounded" />
                  <div className="h-4 w-2/5 bg-red-100/80 rounded mt-1" />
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
