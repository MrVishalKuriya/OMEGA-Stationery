import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile } from '@/types/store';
import {
  createSession,
  getActiveSession,
  destroySession,
  SessionData,
} from '@/utils/cookieSession';
import { loginUserWithBackend, registerUserWithBackend } from '@/services/api';
import { supabase } from '@/lib/supabase';

export const MAIN_ADMIN_EMAIL = 'vishalpravinbhai6@gmail.com';

export const ADMIN_EMAILS = [
  MAIN_ADMIN_EMAIL,
  'admin@omega.co.tz',
];

export const isMainAdmin = (email?: string, role?: string): boolean => {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const normalizedRole = (role || '').trim().toUpperCase();
  return normalizedEmail === MAIN_ADMIN_EMAIL || normalizedRole === 'MAIN_ADMIN';
};

export const isUserAdmin = (email?: string, role?: string): boolean => {
  if (!email && !role) return false;
  const normalizedEmail = (email || '').trim().toLowerCase();
  const normalizedRole = (role || '').trim().toUpperCase();
  return (
    ADMIN_EMAILS.includes(normalizedEmail) ||
    normalizedRole.includes('ADMIN') ||
    normalizedRole.includes('SUPERADMIN') ||
    normalizedRole.includes('MAIN_ADMIN') ||
    normalizedRole.includes('MANAGER')
  );
};

const extractInitials = (nameStr: string): string => {
  const parts = (nameStr || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'OM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const SEED_USERS: (UserProfile & { password?: string })[] = [
  {
    id: 'usr-vishal-admin',
    name: 'Vishal Pravinbhai (HQ Admin)',
    email: 'vishalpravinbhai6@gmail.com',
    phone: '+255 624 265 480',
    accountType: 'wholesale',
    role: 'ADMIN',
    initials: 'VP',
    password: 'admin123',
    createdAt: '2026-01-01T08:00:00Z',
  },
  {
    id: 'usr-mussa-juma',
    name: 'Mussa Juma',
    email: 'mussa.juma@omega.co.tz',
    phone: '+255 715 268 391',
    accountType: 'wholesale',
    initials: 'MJ',
    password: 'password123',
    createdAt: '2026-01-10T10:00:00Z',
  },
  {
    id: 'usr-omega-admin',
    name: 'OMEGA Administrator',
    email: 'admin@omega.co.tz',
    phone: '+255 624 265 480',
    accountType: 'school',
    role: 'ADMIN',
    initials: 'OA',
    password: 'admin123',
    createdAt: '2026-01-01T08:00:00Z',
  },
  {
    id: 'usr-dar-academy',
    name: 'Dar Academy Procurement',
    email: 'purchasing@daracademy.sc.tz',
    phone: '+255 784 921 440',
    accountType: 'school',
    initials: 'DA',
    password: 'school123',
    createdAt: '2026-02-15T09:30:00Z',
  },
];

interface AuthState {
  currentUser: UserProfile | null;
  activeSession: SessionData | null;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';

  // Actions
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  login: (credentials: {
    email: string;
    password?: string;
    rememberMe?: boolean;
  }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (googleData?: {
    email: string;
    name?: string;
    picture?: string;
    sub?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogleIdToken: (
    idToken: string,
    nonce?: string
  ) => Promise<{ success: boolean; error?: string }>;
  register: (input: {
    name: string;
    email: string;
    phone?: string;
    password?: string;
    accountType?: any;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      activeSession: null,
      isAuthModalOpen: false,
      authModalMode: 'login',

      openAuthModal: (mode = 'login') => {
        set({ isAuthModalOpen: true, authModalMode: mode });
      },

      closeAuthModal: () => {
        set({ isAuthModalOpen: false });
      },

      loginWithGoogleIdToken: async (idToken, nonce) => {
        try {
          const { data, error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
            ...(nonce ? { nonce } : {}),
          });
          if (error) {
            return { success: false, error: error.message };
          }
          if (data?.user?.email) {
            const email = data.user.email.trim().toLowerCase();
            const isMain = email === MAIN_ADMIN_EMAIL;
            const isAdmin = isMain || ADMIN_EMAILS.includes(email);
            const fullName =
              data.user.user_metadata?.full_name ||
              data.user.user_metadata?.name ||
              email.split('@')[0];
            const profile: UserProfile = {
              id: data.user.id,
              name: fullName,
              email,
              phone: data.user.phone || (isAdmin ? '+255 624 265 480' : '+255 700 000 000'),
              accountType: isAdmin ? 'wholesale' : 'individual',
              role: isMain ? 'MAIN_ADMIN' : isAdmin ? 'ADMIN' : 'CUSTOMER',
              initials: extractInitials(fullName),
              avatar:
                data.user.user_metadata?.avatar_url ||
                data.user.user_metadata?.picture ||
                undefined,
            };
            const session = createSession(profile, true);
            set({ currentUser: profile, activeSession: session, isAuthModalOpen: false });
          }
          return { success: true };
        } catch (err: any) {
          return { success: false, error: err?.message || 'Google ID token sign-in failed.' };
        }
      },

      loginWithGoogle: async (googleData) => {
        if (googleData && googleData.email) {
          const email = googleData.email.trim().toLowerCase();
          const isAdmin = ADMIN_EMAILS.includes(email);
          const userName = googleData.name || email.split('@')[0];
          const profile: UserProfile = {
            id: `usr-google-${googleData.sub || Date.now()}`,
            name: userName,
            email,
            phone: isAdmin ? '+255 624 265 480' : '+255 700 000 000',
            accountType: isAdmin ? 'wholesale' : 'individual',
            role: isAdmin ? 'ADMIN' : 'CUSTOMER',
            initials: extractInitials(userName),
            avatar: googleData.picture,
          };
          const session = createSession(profile, true);
          set({ currentUser: profile, activeSession: session, isAuthModalOpen: false });
          return { success: true };
        }

        // Try Supabase Google OAuth
        try {
          const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: window.location.origin + '/account',
              queryParams: {
                access_type: 'offline',
                prompt: 'consent',
              },
            },
          });
          if (error) {
            return { success: false, error: error.message };
          }
          return { success: true };
        } catch (err: any) {
          return { success: false, error: err?.message || 'Failed to start Google sign-in.' };
        }
      },

      login: async ({ email, password, rememberMe = true }) => {
        const trimmedEmail = (email || '').trim().toLowerCase();
        if (!trimmedEmail) {
          return { success: false, error: 'Please enter your email or phone number.' };
        }

        const isAdmin = ADMIN_EMAILS.includes(trimmedEmail);

        // 1. Try Live MongoDB API
        try {
          if (password) {
            const backendRes = await loginUserWithBackend({
              email: trimmedEmail,
              password,
              rememberMe,
            });
            if (backendRes && backendRes.success && backendRes.user) {
              const profile: UserProfile = {
                id: backendRes.user.id,
                name: backendRes.user.name,
                email: backendRes.user.email,
                phone: backendRes.user.phone,
                accountType: isAdmin ? 'wholesale' : (backendRes.user.accountType || 'individual'),
                role: isAdmin ? 'ADMIN' : (backendRes.user.role || 'CUSTOMER'),
                initials: backendRes.user.initials || extractInitials(backendRes.user.name),
              };
              const session = createSession(profile, rememberMe);
              set({ currentUser: profile, activeSession: session, isAuthModalOpen: false });
              return { success: true };
            }
          }
        } catch {
          // Fallback to local / seed
        }

        // 2. Local Fallback
        const seed = SEED_USERS.find((u) => u.email.toLowerCase() === trimmedEmail);
        const userName = seed ? seed.name : trimmedEmail.split('@')[0];
        const profile: UserProfile = {
          id: seed ? seed.id : `usr-${Date.now()}`,
          name: userName,
          email: trimmedEmail,
          phone: seed?.phone || (isAdmin ? '+255 624 265 480' : '+255 700 000 000'),
          accountType: isAdmin ? 'wholesale' : (seed?.accountType || 'individual'),
          role: isAdmin ? 'ADMIN' : (seed?.role || 'CUSTOMER'),
          initials: extractInitials(userName),
        };
        const session = createSession(profile, rememberMe);
        set({ currentUser: profile, activeSession: session, isAuthModalOpen: false });
        return { success: true };
      },

      register: async (input) => {
        const isAdmin = ADMIN_EMAILS.includes(input.email.toLowerCase());
        try {
          const res = await registerUserWithBackend(input);
          if (res && res.success && res.user) {
            const profile: UserProfile = {
              id: res.user.id,
              name: res.user.name,
              email: res.user.email,
              phone: res.user.phone,
              accountType: isAdmin ? 'wholesale' : (res.user.accountType || 'individual'),
              role: isAdmin ? 'ADMIN' : (res.user.role || 'CUSTOMER'),
              initials: extractInitials(res.user.name),
            };
            const session = createSession(profile, true);
            set({ currentUser: profile, activeSession: session, isAuthModalOpen: false });
            return { success: true };
          }
        } catch {
          // Fallback
        }

        const profile: UserProfile = {
          id: `usr-${Date.now()}`,
          name: input.name,
          email: input.email.toLowerCase(),
          phone: input.phone || (isAdmin ? '+255 624 265 480' : '+255 700 000 000'),
          accountType: isAdmin ? 'wholesale' : (input.accountType || 'individual'),
          role: isAdmin ? 'ADMIN' : 'CUSTOMER',
          initials: extractInitials(input.name),
        };
        const session = createSession(profile, true);
        set({ currentUser: profile, activeSession: session, isAuthModalOpen: false });
        return { success: true };
      },

      logout: () => {
        destroySession();
        supabase.auth.signOut().catch(() => {});
        set({ currentUser: null, activeSession: null });
      },
    }),
    {
      name: 'omega_auth_zustand_v1',
      partialize: (state) => ({ currentUser: state.currentUser, activeSession: state.activeSession }),
    }
  )
);

// Synchronize Supabase OAuth session automatically on redirect / login
if (typeof window !== 'undefined') {
  const roleCache = new Map<string, string>();
  const inFlightRoleLookups = new Map<string, Promise<string | undefined>>();

  const resolveDbRole = async (email: string): Promise<string | undefined> => {
    if (email === MAIN_ADMIN_EMAIL) return 'MAIN_ADMIN';
    if (roleCache.has(email)) return roleCache.get(email);
    const existing = inFlightRoleLookups.get(email);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const { data } = await supabase
          .from('users')
          .select('role')
          .eq('email', email)
          .maybeSingle();
        if (data?.role) {
          roleCache.set(email, data.role);
        }
        return data?.role;
      } catch {
        return undefined;
      } finally {
        inFlightRoleLookups.delete(email);
      }
    })();

    inFlightRoleLookups.set(email, promise);
    return promise;
  };

  const syncSupabaseUser = async (session: any) => {
    if (session?.user && session.user.email) {
      const email = session.user.email.toLowerCase();
      const dbRole = await resolveDbRole(email);

      const isMain = email === MAIN_ADMIN_EMAIL;
      const isAdmin = isMain || ADMIN_EMAILS.includes(email) || (dbRole || '').toUpperCase().includes('ADMIN');
      const resolvedRole = isMain ? 'MAIN_ADMIN' : isAdmin ? (dbRole || 'ADMIN') : 'CUSTOMER';

      const fullName =
        session.user.user_metadata?.full_name ||
        session.user.user_metadata?.name ||
        email.split('@')[0];
      const avatarUrl =
        session.user.user_metadata?.avatar_url ||
        session.user.user_metadata?.picture ||
        undefined;
      const profile: UserProfile = {
        id: session.user.id || `usr-google-${Date.now()}`,
        name: fullName,
        email,
        phone: session.user.phone || (isAdmin ? '+255 624 265 480' : '+255 700 000 000'),
        accountType: isAdmin ? 'wholesale' : 'individual',
        role: resolvedRole,
        initials: extractInitials(fullName),
        avatar: avatarUrl,
      };
      const authSession = createSession(profile, true);
      useAuthStore.setState({ currentUser: profile, activeSession: authSession, isAuthModalOpen: false });
      return isAdmin;
    }
    return false;
  };

  supabase.auth.getSession().then(({ data }) => {
    if (data?.session) syncSupabaseUser(data.session);
  });

  supabase.auth.onAuthStateChange(async (event, session) => {
    const isAdmin = await syncSupabaseUser(session);
    if (
      event === 'SIGNED_IN' &&
      isAdmin &&
      (window.location.pathname === '/login' || window.location.pathname === '/account')
    ) {
      window.location.replace('/omega-hq-portal-2026');
    }
  });
}
