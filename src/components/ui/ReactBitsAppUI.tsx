import React, { useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  Search,
  ShoppingBag,
  User,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
} from 'motion/react';

/**
 * 1. AppScrollProgressBar
 * Ultra-slim GPU-composited crimson-to-gold reading/scroll progress line
 * anchored cleanly to the bottom edge of the global sticky Navbar.
 */
export const AppScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#D63A3A] via-[#E9B44C] to-[#D63A3A] z-50"
    />
  );
};

/**
 * 2. AppPageTransition
 * Smooth, zero-jank route transition wrapper for all application pages.
 */
interface AppPageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
}

export const AppPageTransition: React.FC<AppPageTransitionProps> = ({
  routeKey,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
};

/**
 * 3. AppSpotlightCard
 * React Bits Pro App UI surface with pointer-tracking warm gold/crimson radial rim sheen.
 * Uses direct DOM CSS custom properties for 60fps zero-rerender performance.
 */
interface AppSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

export const AppSpotlightCard: React.FC<AppSpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(214, 58, 58, 0.11)',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    el.style.setProperty('--spot-opacity', '1');
  }, []);

  const handleMouseLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--spot-opacity', '0');
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      style={
        {
          '--spot-x': '50%',
          '--spot-y': '50%',
          '--spot-opacity': '0',
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          background: `radial-gradient(420px circle at var(--spot-x) var(--spot-y), ${spotlightColor}, transparent 68%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/**
 * 4. AppToast
 * React Bits Pro spring-animated notification toast with draining timer hairline.
 */
interface AppToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const AppToast: React.FC<AppToastProps> = ({ message, onDismiss }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          role="status"
          aria-live="polite"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="fixed bottom-[144px] left-4 right-4 md:bottom-6 md:left-6 md:right-auto z-50 md:max-w-sm rounded-2xl bg-[var(--surface-1)]/95 backdrop-blur-xl text-[var(--text)] border border-[var(--gold)]/35 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.28)] overflow-hidden"
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-xl bg-[var(--red)]/12 text-[var(--red)] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />
            </div>
            <span className="text-xs font-semibold leading-snug flex-1">{message}</span>
            <button
              type="button"
              onClick={onDismiss}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {!prefersReducedMotion && (
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3.4, ease: 'linear' }}
              className="h-[2px] w-full origin-left bg-gradient-to-r from-[#D63A3A] to-[#B8862B]"
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * 5. AppMobileDock
 * React Bits Pro Mobile Bottom App Dock with sliding active indicator pill.
 * Shown only on mobile (< md) and never on Admin pages.
 */
interface AppMobileDockProps {
  cartItemCount: number;
  isAuthenticated: boolean;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export const AppMobileDock: React.FC<AppMobileDockProps> = ({
  cartItemCount,
  isAuthenticated,
  onOpenSearch,
  onOpenCart,
}) => {
  const location = useLocation();
  const pathname = location.pathname;

  const activeTab =
    pathname === '/'
      ? 'home'
      : pathname.startsWith('/catalog') || pathname.startsWith('/product')
      ? 'catalog'
      : pathname.startsWith('/cart')
      ? 'cart'
      : pathname.startsWith('/account') ||
        pathname.startsWith('/login') ||
        pathname.startsWith('/register')
      ? 'account'
      : '';

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--surface-1)]/94 backdrop-blur-xl border-t border-[var(--border)] shadow-[0_-8px_24px_rgba(0,0,0,0.08)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid grid-cols-5 items-center h-[60px] max-w-lg mx-auto px-1.5">
        {/* 1. Home */}
        <Link
          to="/"
          className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl transition-colors ${
            activeTab === 'home' ? 'text-[var(--red)]' : 'text-[var(--text-muted)]'
          }`}
        >
          {activeTab === 'home' && (
            <motion.span
              layoutId="omega-mobile-dock-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-xl bg-[var(--red)]/10 border border-[var(--red)]/20"
            />
          )}
          <Home className="w-[18px] h-[18px] relative z-10 stroke-[2]" />
          <span className="text-[10px] font-mono font-bold relative z-10 leading-none">Home</span>
        </Link>

        {/* 2. Catalog */}
        <Link
          to="/catalog"
          className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl transition-colors ${
            activeTab === 'catalog' ? 'text-[var(--red)]' : 'text-[var(--text-muted)]'
          }`}
        >
          {activeTab === 'catalog' && (
            <motion.span
              layoutId="omega-mobile-dock-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-xl bg-[var(--red)]/10 border border-[var(--red)]/20"
            />
          )}
          <LayoutGrid className="w-[18px] h-[18px] relative z-10 stroke-[2]" />
          <span className="text-[10px] font-mono font-bold relative z-10 leading-none">Catalog</span>
        </Link>

        {/* 3. Command Search */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={onOpenSearch}
          className="relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[var(--text-muted)] active:text-[var(--text)] cursor-pointer"
          aria-label="Open quick search"
        >
          <Search className="w-[18px] h-[18px] stroke-[2]" />
          <span className="text-[10px] font-mono font-bold leading-none">Search</span>
        </motion.button>

        {/* 4. Cart Drawer */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          type="button"
          onClick={onOpenCart}
          className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'cart' ? 'text-[var(--red)]' : 'text-[var(--text-muted)]'
          }`}
          aria-label={`Open shopping cart (${cartItemCount} items)`}
        >
          {activeTab === 'cart' && (
            <motion.span
              layoutId="omega-mobile-dock-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-xl bg-[var(--red)]/10 border border-[var(--red)]/20"
            />
          )}
          <div className="relative z-10">
            <ShoppingBag className="w-[18px] h-[18px] stroke-[2]" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D63A3A] text-white text-[9px] font-mono font-black flex items-center justify-center leading-none shadow-xs">
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-mono font-bold relative z-10 leading-none">Cart</span>
        </motion.button>

        {/* 5. Account */}
        <Link
          to={isAuthenticated ? '/account' : '/login'}
          className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl transition-colors ${
            activeTab === 'account' ? 'text-[var(--red)]' : 'text-[var(--text-muted)]'
          }`}
        >
          {activeTab === 'account' && (
            <motion.span
              layoutId="omega-mobile-dock-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-xl bg-[var(--red)]/10 border border-[var(--red)]/20"
            />
          )}
          <User className="w-[18px] h-[18px] relative z-10 stroke-[2]" />
          <span className="text-[10px] font-mono font-bold relative z-10 leading-none">
            {isAuthenticated ? 'Account' : 'Sign In'}
          </span>
        </Link>
      </div>
    </nav>
  );
};

/**
 * 6. AppSegmentedTabs
 * React Bits Pro spring-sliding segmented control with layoutId highlight.
 */
export interface SegmentedTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface AppSegmentedTabsProps<T extends string = string> {
  items: SegmentedTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
  fullWidth?: boolean;
  size?: 'sm' | 'md';
  variant?: 'surface' | 'crimson';
}

export function AppSegmentedTabs<T extends string = string>({
  items,
  value,
  onChange,
  layoutId,
  className = '',
  fullWidth = false,
  size = 'md',
  variant = 'surface',
}: AppSegmentedTabsProps<T>) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-1 p-1 rounded-2xl bg-[var(--surface-2)]/85 backdrop-blur-md border border-[var(--border)] ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`relative flex items-center justify-center gap-1.5 rounded-xl font-bold transition-colors cursor-pointer select-none whitespace-nowrap ${
              fullWidth ? 'flex-1' : ''
            } ${
              size === 'sm' ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
            } ${
              isActive
                ? variant === 'crimson'
                  ? 'text-white'
                  : 'text-[var(--text)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 440, damping: 34 }
                }
                className={
                  variant === 'crimson'
                    ? 'absolute inset-0 rounded-xl bg-[var(--red)] shadow-sm'
                    : 'absolute inset-0 rounded-xl bg-[var(--surface-1)] border border-[var(--gold)]/35 shadow-xs'
                }
              />
            )}
            {item.icon && <span className="relative z-10 flex items-center">{item.icon}</span>}
            <span className="relative z-10">{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={`relative z-10 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold tabular-nums leading-none ${
                  isActive
                    ? variant === 'crimson'
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--red)]/12 text-[var(--red)]'
                    : 'bg-[var(--surface-1)]/80 text-[var(--text-muted)]'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * 7. AppAccordion
 * Editorial glass disclosure accordion with smooth height/opacity transitions.
 */
export interface AccordionItemData {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: string;
  content: React.ReactNode;
}

interface AppAccordionProps {
  items: AccordionItemData[];
  defaultOpenId?: string | null;
  allowMultiple?: boolean;
  className?: string;
}

export const AppAccordion: React.FC<AppAccordionProps> = ({
  items,
  defaultOpenId = null,
  allowMultiple = false,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [openIds, setOpenIds] = React.useState<string[]>(
    defaultOpenId ? [defaultOpenId] : []
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (allowMultiple) {
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return exists ? [] : [id];
    });
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div
            key={item.id}
            className={`rounded-2xl border transition-colors overflow-hidden bg-[var(--surface-1)]/92 backdrop-blur-md ${
              isOpen ? 'border-[var(--gold)]/45 shadow-xs' : 'border-[var(--border)]'
            }`}
          >
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              aria-expanded={isOpen}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--surface-2)]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.icon && (
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                      isOpen
                        ? 'bg-[var(--red)]/10 text-[var(--red)] border-[var(--red)]/25'
                        : 'bg-[var(--surface-2)] text-[var(--gold)] border-[var(--border)]'
                    }`}
                  >
                    {item.icon}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-[var(--text)] leading-snug">
                      {item.title}
                    </span>
                    {item.badge && (
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-muted)]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.subtitle && (
                    <span className="text-xs text-[var(--text-muted)] block mt-0.5 truncate">
                      {item.subtitle}
                    </span>
                  )}
                </div>
              </div>

              <span
                className={`w-7 h-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--text-muted)] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[var(--red)] border-[var(--gold)]/40' : ''
                }`}
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 pt-1 border-t border-[var(--border)]/70 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 8. AppStepper
 * Crisp editorial progress stepper for checkout and tender RFQ workflows.
 */
export interface StepperStep {
  id: string;
  label: string;
  description?: string;
}

interface AppStepperProps {
  steps: StepperStep[];
  activeStep: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

export const AppStepper: React.FC<AppStepperProps> = ({
  steps,
  activeStep,
  onStepClick,
  className = '',
}) => {
  return (
    <div
      className={`rounded-2xl bg-[var(--surface-1)]/90 backdrop-blur-md border border-[var(--border)] px-4 py-3.5 sm:px-6 sm:py-4 ${className}`}
    >
      <ol className="flex items-center justify-between gap-2 sm:gap-4">
        {steps.map((step, index) => {
          const isCompleted = index < activeStep;
          const isActive = index === activeStep;
          const isClickable = Boolean(onStepClick);

          return (
            <React.Fragment key={step.id}>
              <li className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  disabled={!isClickable}
                  onClick={() => onStepClick?.(index)}
                  className={`flex items-center gap-2.5 text-left min-w-0 ${
                    isClickable ? 'cursor-pointer group' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-mono text-xs font-black flex items-center justify-center shrink-0 border transition-all tabular-nums ${
                      isCompleted
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : isActive
                        ? 'bg-[var(--red)] text-white border-[var(--red)] shadow-sm shadow-[var(--red)]/25'
                        : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)]'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 stroke-[2.4]" />
                    ) : (
                      index + 1
                    )}
                  </span>

                  <div className="min-w-0">
                    <span
                      className={`text-[11px] sm:text-xs font-bold block truncate transition-colors ${
                        isActive
                          ? 'text-[var(--text)]'
                          : isCompleted
                          ? 'text-[var(--text)]/90'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {step.label}
                    </span>
                    {step.description && (
                      <span className="hidden md:block text-[10px] text-[var(--text-muted)] truncate">
                        {step.description}
                      </span>
                    )}
                  </div>
                </button>
              </li>

              {index < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex-1 h-[2px] rounded-full bg-[var(--border)] overflow-hidden min-w-[16px]"
                >
                  <div
                    className={`h-full transition-all duration-300 ${
                      index < activeStep
                        ? 'w-full bg-emerald-600'
                        : index === activeStep
                        ? 'w-1/2 bg-[var(--red)]'
                        : 'w-0'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </div>
  );
};

/**
 * 9. AppTimeline
 * Vertical dispatch/milestone timeline with status indicators and smooth motion.
 */
export interface TimelineMilestone {
  id: string;
  title: string;
  description?: string;
  meta?: string;
  status: 'completed' | 'active' | 'upcoming';
  icon?: React.ReactNode;
}

interface AppTimelineProps {
  items: TimelineMilestone[];
  className?: string;
}

export const AppTimeline: React.FC<AppTimelineProps> = ({ items, className = '' }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <ol className={`relative space-y-5 ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const dotClass =
          item.status === 'completed'
            ? 'bg-emerald-600 text-white border-emerald-600/80'
            : item.status === 'active'
            ? 'bg-[var(--red)] text-white border-[var(--red)] shadow-sm shadow-[var(--red)]/30'
            : 'bg-[var(--surface-2)] text-[var(--text-muted)] border-[var(--border)]';

        return (
          <motion.li
            key={item.id}
            initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex items-start gap-3.5"
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute left-[15px] top-8 bottom-[-22px] w-[2px] rounded-full ${
                  item.status === 'completed' ? 'bg-emerald-600/50' : 'bg-[var(--border)]'
                }`}
              />
            )}

            <div
              className={`relative z-10 w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${dotClass}`}
            >
              {item.icon ? (
                item.icon
              ) : (
                <span className="text-[11px] font-mono font-black tabular-nums">{idx + 1}</span>
              )}
            </div>

            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4
                  className={`text-xs sm:text-sm font-bold ${
                    item.status === 'upcoming' ? 'text-[var(--text-muted)]' : 'text-[var(--text)]'
                  }`}
                >
                  {item.title}
                </h4>
                {item.meta && (
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-muted)]">
                    {item.meta}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
};

/**
 * 10. AppEmptyState
 * Refined editorial glass zero-state recovery surface using AppSpotlightCard.
 */
interface AppEmptyStateProps {
  icon: React.ReactNode;
  eyebrow?: string;
  title: string;
  description: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const AppEmptyState: React.FC<AppEmptyStateProps> = ({
  icon,
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  children,
  className = '',
}) => {
  return (
    <AppSpotlightCard
      spotlightColor="rgba(184, 134, 43, 0.14)"
      className={`rounded-3xl bg-[var(--surface-1)]/92 backdrop-blur-xl border border-[var(--border)] p-8 sm:p-10 text-center shadow-sm ${className}`}
    >
      <div className="max-w-lg mx-auto space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-[var(--surface-2)] border border-[var(--gold)]/35 shadow-sm flex items-center justify-center mx-auto text-[var(--gold)]">
          {icon}
        </div>

        <div className="space-y-2">
          {eyebrow && (
            <span className="text-[10.5px] font-mono tracking-widest uppercase text-[var(--gold)] font-bold block">
              {eyebrow}
            </span>
          )}
          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            {description}
          </p>
        </div>

        {(primaryAction || secondaryAction) && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {primaryAction}
            {secondaryAction}
          </div>
        )}

        {children}
      </div>
    </AppSpotlightCard>
  );
};

