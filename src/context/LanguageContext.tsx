import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { TRANSLATIONS } from '@/data/translations';
import type { Language } from '@/types/store';

export type SupportedLanguage = Language | 'gu';

type TranslationKey = keyof typeof TRANSLATIONS.en;

interface LanguageContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
  /** Translate any UI key with safe English fallback */
  t: (key: TranslationKey | string, fallback?: string) => string;
  /** Pick localized DB field (e.g. product.name vs product.nameSw) */
  tField: (enValue?: string | null, swValue?: string | null) => string;
}

const STORAGE_KEY = 'omega_lang_pref_v1';

const LanguageContext = createContext<LanguageContextValue | null>(null);

const getInitialLanguage = (): SupportedLanguage => {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'sw' || saved === 'gu') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(getInitialLanguage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'en' ? 'sw' : 'en'));
  }, []);

  const t = useCallback(
    (key: TranslationKey | string, fallback?: string): string => {
      const dict =
        language === 'sw'
          ? (TRANSLATIONS.sw as unknown as Record<string, unknown>)
          : (TRANSLATIONS.en as unknown as Record<string, unknown>);
      const enDict = TRANSLATIONS.en as unknown as Record<string, unknown>;
      const localized = dict[key];
      if (typeof localized === 'string') return localized;
      const eng = enDict[key];
      if (typeof eng === 'string') return eng;
      return fallback || key;
    },
    [language]
  );

  const tField = useCallback(
    (enValue?: string | null, swValue?: string | null): string => {
      if (language === 'sw' && swValue && swValue.trim().length > 0) {
        return swValue;
      }
      return enValue || swValue || '';
    },
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, toggleLanguage, t, tField }),
    [language, setLanguage, toggleLanguage, t, tField]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
