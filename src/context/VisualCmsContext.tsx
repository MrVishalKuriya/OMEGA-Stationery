import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/context/StoreContext';
import { isUserAdmin } from '@/application/state/useAuthStore';

export interface WebContentEntry {
  key: string;
  default_text: string;
  custom_text: string;
  page_path?: string;
  updated_by?: string;
  updated_at?: string;
}

interface VisualCmsContextValue {
  isAdmin: boolean;
  isEditMode: boolean;
  setIsEditMode: (val: boolean) => void;
  toggleEditMode: () => void;
  contentMap: Record<string, WebContentEntry>;
  saveContent: (key: string, defaultText: string, newText: string, pagePath?: string) => Promise<boolean>;
  resetContent: (key: string) => Promise<boolean>;
  isSaving: boolean;
}

const STORAGE_KEY = 'omega_web_content_cache_v1';
const USE_SUPABASE_WEB_CONTENT = import.meta.env.VITE_ENABLE_WEB_CONTENT_TABLE === 'true';

const VisualCmsContext = createContext<VisualCmsContextValue>({
  isAdmin: false,
  isEditMode: false,
  setIsEditMode: () => {},
  toggleEditMode: () => {},
  contentMap: {},
  saveContent: async () => false,
  resetContent: async () => false,
  isSaving: false,
});

export const VisualCmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, showToast, storeConfig, updateStoreConfig } = useStore();
  const isAdmin = Boolean(currentUser && isUserAdmin(currentUser.email, currentUser.role));

  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const tableMissingRef = React.useRef(false);
  const [contentMap, setContentMap] = useState<Record<string, WebContentEntry>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const localMap = saved ? JSON.parse(saved) : {};
      return { ...localMap, ...(storeConfig?.visualCmsContent || {}) };
    } catch {
      return { ...(storeConfig?.visualCmsContent || {}) };
    }
  });

  // Keep contentMap synced whenever storeConfig.visualCmsContent loads from cloud /api/config
  useEffect(() => {
    if (storeConfig?.visualCmsContent && Object.keys(storeConfig.visualCmsContent).length > 0) {
      setContentMap((prev) => {
        const merged = { ...prev, ...storeConfig.visualCmsContent };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        return merged;
      });
    }
  }, [storeConfig?.visualCmsContent]);

  // Turn off edit mode automatically if user logs out or is not admin
  useEffect(() => {
    if (!isAdmin && isEditMode) {
      setIsEditMode(false);
    }
  }, [isAdmin, isEditMode]);

  const loadAllContent = useCallback(async () => {
    if (!USE_SUPABASE_WEB_CONTENT || tableMissingRef.current) return;
    try {
      const { data, error } = await supabase
        .from('web_content')
        .select('key, default_text, custom_text, page_path, updated_by, updated_at');

      if (error) {
        if (error.code === 'PGRST205' || error.message?.includes('web_content')) {
          tableMissingRef.current = true;
        }
        return;
      }

      if (Array.isArray(data)) {
        const nextMap: Record<string, WebContentEntry> = {};
        data.forEach((row) => {
          if (row.key) nextMap[row.key] = row;
        });
        setContentMap(nextMap);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMap));
        } catch {}
      }
    } catch {
      // keep cached contentMap
    }
  }, []);

  useEffect(() => {
    if (!USE_SUPABASE_WEB_CONTENT) return;
    loadAllContent();

    const channel = supabase
      .channel('omega-web-content-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'web_content' },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const row = payload.new as WebContentEntry;
            if (row?.key) {
              setContentMap((prev) => {
                const next = { ...prev, [row.key]: row };
                try {
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                } catch {}
                return next;
              });
              return;
            }
          } else if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Partial<WebContentEntry>;
            if (oldRow?.key) {
              setContentMap((prev) => {
                const next = { ...prev };
                delete next[oldRow.key!];
                try {
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                } catch {}
                return next;
              });
              return;
            }
          }
          loadAllContent();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAllContent]);

  const toggleEditMode = useCallback(() => {
    if (!isAdmin) return;
    setIsEditMode((prev) => !prev);
  }, [isAdmin]);

  const saveContent = useCallback(
    async (key: string, defaultText: string, newText: string, pagePath = '/'): Promise<boolean> => {
      if (!isAdmin) return false;
      setIsSaving(true);
      const entry: WebContentEntry = {
        key,
        default_text: defaultText,
        custom_text: newText,
        page_path: pagePath,
        updated_by: currentUser?.email || 'admin',
        updated_at: new Date().toISOString(),
      };

      const nextMap = { ...contentMap, [key]: entry };

      try {
        let savedToSupabase = false;
        if (USE_SUPABASE_WEB_CONTENT && !tableMissingRef.current) {
          const { error } = await supabase
            .from('web_content')
            .upsert(entry, { onConflict: 'key' });

          if (error) {
            if (error.code === 'PGRST205' || error.message?.includes('web_content')) {
              tableMissingRef.current = true;
            }
          } else {
            savedToSupabase = true;
          }
        }

        updateStoreConfig({ visualCmsContent: nextMap });

        setContentMap(nextMap);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMap));
        } catch {}

        showToast(
          savedToSupabase
            ? 'Saved to Supabase! Synced live across all devices.'
            : 'Saved to Cloud Database! Persists across reloads & devices.'
        );
        return true;
      } catch (err: any) {
        showToast(err?.message || 'Error saving content.');
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [isAdmin, currentUser?.email, contentMap, updateStoreConfig, showToast]
  );

  const resetContent = useCallback(
    async (key: string): Promise<boolean> => {
      if (!isAdmin) return false;
      setIsSaving(true);
      const nextMap = { ...contentMap };
      delete nextMap[key];

      try {
        let resetInSupabase = false;
        if (USE_SUPABASE_WEB_CONTENT && !tableMissingRef.current) {
          const { error } = await supabase.from('web_content').delete().eq('key', key);
          if (error) {
            if (error.code === 'PGRST205' || error.message?.includes('web_content')) {
              tableMissingRef.current = true;
            }
          } else {
            resetInSupabase = true;
          }
        }

        updateStoreConfig({ visualCmsContent: nextMap });

        setContentMap(nextMap);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMap));
        } catch {}
        showToast('Restored original text in Cloud Database.');
        return true;
      } finally {
        setIsSaving(false);
      }
    },
    [isAdmin, contentMap, updateStoreConfig, showToast]
  );

  return (
    <VisualCmsContext.Provider
      value={{
        isAdmin,
        isEditMode,
        setIsEditMode,
        toggleEditMode,
        contentMap,
        saveContent,
        resetContent,
        isSaving,
      }}
    >
      {children}
    </VisualCmsContext.Provider>
  );
};

export const useVisualCms = () => useContext(VisualCmsContext);
