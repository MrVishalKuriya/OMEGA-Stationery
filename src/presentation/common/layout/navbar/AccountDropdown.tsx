import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserCircle,
  Sparkles,
  Package,
  Heart,
  Store,
  Gift,
  CreditCard,
  Bell,
  Headphones,
  Megaphone,
  Download,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { isUserAdmin } from '@/application/state/useAuthStore';

interface AccountDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOrders: () => void;
  onOpenWishlist: () => void;
}

export const AccountDropdown: React.FC<AccountDropdownProps> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const { wishlistCount, currentUser, logout } = useStore();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const timer = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
    }, 50);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/');
  };

  if (!isOpen) return null;

  const menuItems = [
    {
      label: 'My Profile',
      to: '/profile',
      icon: UserCircle,
    },
    {
      label: 'OMEGA Plus Zone',
      to: '/rewards',
      icon: Sparkles,
    },
    {
      label: 'Orders',
      to: '/orders',
      icon: Package,
    },
    {
      label: 'Wishlist',
      to: '/wishlist',
      icon: Heart,
      badge: wishlistCount > 0 ? `${wishlistCount}` : undefined,
    },
    {
      label: 'Become a Wholesale Partner',
      to: '/school-tenders',
      icon: Store,
    },
    {
      label: 'Rewards',
      to: '/rewards',
      icon: Gift,
    },
    {
      label: 'Gift Cards',
      to: '/gift-cards',
      icon: CreditCard,
    },
    {
      label: 'Notification Preferences',
      to: '/notifications',
      icon: Bell,
    },
    {
      label: '24x7 Customer Care',
      to: '/customer-care',
      icon: Headphones,
    },
    {
      label: 'Custom School Branding',
      to: '/custom-printing',
      icon: Megaphone,
    },
    {
      label: 'Download Catalog & App',
      to: '/download-catalog',
      icon: Download,
    },
  ];

  return (
    <div
      ref={dropdownRef}
      role="menu"
      aria-label="Account Menu"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="fixed left-3 right-3 top-[58px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[285px] max-h-[calc(100dvh-70px)] overflow-y-auto rounded-lg bg-white text-[#161518] border border-[#E6E0D5] shadow-[0_14px_38px_rgba(20,20,22,0.22)] z-[100] py-2.5 animate-in fade-in slide-in-from-top-1 font-sans pointer-events-auto"
    >
      {/* Top Customer Row in OMEGA Crimson & Obsidian Palette */}
      <div className="px-4 pb-2.5 mb-1.5 border-b border-[#EFECE6]">
        {currentUser ? (
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-[#E6E0D5] shrink-0 bg-[#FAF8F5]"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#FDF2F2] text-[#D63A3A] font-bold text-xs flex items-center justify-center shrink-0 border border-[#D63A3A]/20">
                  {(currentUser.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 text-left">
                <span className="text-xs font-extrabold text-[#161518] block truncate">
                  {currentUser.name}
                </span>
                <span className="text-[11px] text-zinc-500 block truncate">
                  {currentUser.email}
                </span>
              </div>
            </div>
            <Link
              to="/profile"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold shrink-0 transition-colors"
            >
              Profile
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-600 font-medium">New customer?</span>
              <Link
                to="/register"
                onClick={onClose}
                className="font-bold text-[#D63A3A] hover:underline"
              >
                Sign Up
              </Link>
            </div>
            <Link
              to="/login"
              onClick={onClose}
              className="w-full py-2 rounded-lg bg-[#D63A3A] hover:bg-[#B91C1C] text-white font-bold text-xs flex items-center justify-center shadow-xs transition-colors"
            >
              Login
            </Link>
          </div>
        )}
      </div>

      {/* Admin Portal Shortcut if Admin */}
      {currentUser && isUserAdmin(currentUser.email, currentUser.role) && (
        <div className="px-2 mb-1">
          <Link
            to="/omega-hq-portal-2026"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#FDF2F2] text-[#D63A3A] hover:bg-[#D63A3A] hover:text-white text-xs font-bold transition-colors"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>HQ Admin Portal</span>
          </Link>
        </div>
      )}

      {/* Vertical List of 11 E-Commerce Features & Pages */}
      <div className="divide-y divide-[#FAF8F5]">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={onClose}
              className="flex items-center justify-between px-4 py-2.5 text-[13px] text-[#161518] hover:bg-[#FAF8F5] hover:text-[#D63A3A] transition-colors group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Icon className="w-4 h-4 text-zinc-700 group-hover:text-[#D63A3A] shrink-0 stroke-[1.85]" />
                <span className="font-normal group-hover:font-semibold truncate">
                  {item.label}
                </span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 rounded-full bg-[#D63A3A] text-white text-[10px] font-bold">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Sign Out Button when Logged In */}
      {currentUser && (
        <div className="pt-1.5 mt-1.5 border-t border-[#EFECE6] px-2">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-3 py-2 rounded-xl text-[13px] text-[#D63A3A] hover:bg-[#FDF2F2] font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountDropdown;
