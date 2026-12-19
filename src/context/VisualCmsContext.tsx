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
  const { currentUser, showToast } = useStore();
  const isAdmin = Boolean(currentUser && isUserAdmin(currentUser.email, currentUser.role));

  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const tableMissingRef = React.useRef(false);
  const [contentMap, setContentMap] = useState<Record<string, WebContentEntry>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Turn off edit mode automatically if user logs out or is not admin
  useEffect(() => {
    if (!isAdmin && isEditMode) {
      setIsEditMode(false);
    }
  }, [isAdmin, isEditMode]);

  const loadAllContent = useCallback(async () => {
    if (tableMissingRef.current) return;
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

      try {
        // Optimistically update state & localStorage immediately so the UI shows the new content right away
        setContentMap((prev) => {
          const next = { ...prev, [key]: entry };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {}
          return next;
        });

        if (tableMissingRef.current) {
          showToast('Saved locally! Create web_content table in Supabase SQL Editor for cloud sync.');
          return true;
        }

        const { error } = await supabase
          .from('web_content')
          .upsert(entry, { onConflict: 'key' });

        if (error) {
          if (error.code === 'PGRST205' || error.message?.includes('web_content')) {
            tableMissingRef.current = true;
            showToast('Saved locally! Run web_content SQL in Supabase to sync across all devices.');
          } else {
            showToast(`Saved locally (DB sync warning: ${error.message})`);
          }
          return true;
        }

        showToast('Web content saved to database!');
        return true;
      } catch (err: any) {
        showToast(err?.message ? `Saved locally (${err.message})` : 'Saved locally.');
        return true;
      } finally {
        setIsSaving(false);
      }
    },
    [isAdmin, currentUser?.email, showToast]
  );

  const resetContent = useCallback(
    async (key: string): Promise<boolean> => {
      if (!isAdmin) return false;
      setIsSaving(true);
      try {
        setContentMap((prev) => {
          const next = { ...prev };
          delete next[key];
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {}
          return next;
        });

        if (!tableMissingRef.current) {
          const { error } = await supabase.from('web_content').delete().eq('key', key);
          if (error) {
            if (error.code === 'PGRST205' || error.message?.includes('web_content')) {
              tableMissingRef.current = true;
            }
            showToast('Restored original text locally.');
            return true;
          }
        }
        showToast('Restored original text.');
        return true;
      } finally {
        setIsSaving(false);
      }
    },
    [isAdmin, showToast]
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
