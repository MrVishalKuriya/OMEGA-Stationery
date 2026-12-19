import React, { useState, useEffect, useRef } from 'react';

interface DeferredSectionProps {
  children: React.ReactNode;
  minHeight?: string;
  rootMargin?: string;
}

/**
 * Progressive Loader: Defers mounting below-the-fold sections & their images
 * until the user scrolls near them, keeping initial page load ultra-fast.
 */
export const DeferredSection: React.FC<DeferredSectionProps> = ({
  children,
  minHeight = '260px',
  rootMargin = '320px 0px',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible, rootMargin]);

  if (!isVisible) {
    return (
      <div
        ref={ref}
        style={{ minHeight }}
        className="w-full py-10 px-4 sm:px-6 lg:px-8 max-w-[1360px] mx-auto animate-pulse"
        aria-hidden="true"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-44 rounded-2xl bg-zinc-200/70" />
          <div className="h-44 rounded-2xl bg-zinc-200/70 hidden sm:block" />
          <div className="h-44 rounded-2xl bg-zinc-200/70 hidden sm:block" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default DeferredSection;
