import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Pencil, Check, X, RotateCcw, Loader2, Sparkles, Tag, Download, ListChecks, ExternalLink } from 'lucide-react';
import { useVisualCms } from '@/context/VisualCmsContext';

const CMS_SELECTOR =
  'h1, h2, h3, h4, h5, h6, p, span, a, button, li, label, dt, dd, th, td, blockquote, figcaption, small, strong';

function hashText(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return (hash >>> 0).toString(36);
}

function getDirectText(el: HTMLElement): string {
  // Only target leaf-like elements whose text comes directly from their own text nodes
  const tag = el.tagName.toLowerCase();
  if (['script', 'style', 'svg', 'path', 'input', 'textarea', 'select', 'option', 'img'].includes(tag)) {
    return '';
  }
  const hasChildElements = Array.from(el.children).some(
    (child) => !['br', 'strong', 'em', 'b', 'i'].includes(child.tagName.toLowerCase())
  );
  if (hasChildElements) return '';
  return (el.textContent || '').replace(/\s+/g, ' ').trim();
}

function buildKey(el: HTMLElement, origText: string, pathname: string): string {
  const existing = el.getAttribute('data-cms-key');
  if (existing) return existing;
  const tag = el.tagName.toLowerCase();
  const key = `cms_${pathname}_${tag}_${hashText(origText)}`;
  el.setAttribute('data-cms-key', key);
  el.setAttribute('data-cms-orig', origText);
  return key;
}

function slugifyTagPart(str: string, maxLen = 24): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen);
}

function resolveSectionAndTag(
  el: HTMLElement,
  origText: string,
  pathname: string
): { section: string; tag: string } {
  const explicitTag = el.getAttribute('data-cms-tag');
  const sectionEl = el.closest('[data-cms-section], section[id], header, footer, nav, main, aside') as HTMLElement | null;
  const rawSection =
    sectionEl?.getAttribute('data-cms-section') ||
    sectionEl?.getAttribute('id') ||
    sectionEl?.tagName.toLowerCase() ||
    'general';
  const section = slugifyTagPart(rawSection, 32) || 'general';

  if (explicitTag) {
    return { section, tag: explicitTag };
  }

  const pageSlug = pathname === '/' ? 'home' : slugifyTagPart(pathname, 24) || 'page';
  const elTag = el.tagName.toLowerCase();
  const textSlug = slugifyTagPart(origText, 24) || 'text';
  return {
    section,
    tag: `${pageSlug}.${section}.${elTag}.${textSlug}`,
  };
}

interface EditTarget {
  key: string;
  defaultText: string;
  currentText: string;
  cmsTag: string;
  section: string;
  element: HTMLElement;
}

export const VisualCmsOverlay: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    isAdmin,
    isEditMode,
    setIsEditMode,
    toggleEditMode,
    contentMap,
    saveContent,
    resetContent,
    exportChangesJson,
    isSaving,
  } = useVisualCms();

  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const [hoverTag, setHoverTag] = useState<string>('');
  const [hoveredEl, setHoveredEl] = useState<HTMLElement | null>(null);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [draftText, setDraftText] = useState('');
  const [draftTag, setDraftTag] = useState('');
  const [showChangesDrawer, setShowChangesDrawer] = useState(false);
  const isApplyingRef = useRef(false);

  // Mark the element currently being edited so it stays highlighted while modal is open
  useEffect(() => {
    if (!editTarget?.element) return;
    editTarget.element.setAttribute('data-cms-active-edit', 'true');
    return () => {
      editTarget.element.removeAttribute('data-cms-active-edit');
    };
  }, [editTarget]);

  // Apply all saved database overrides to matching DOM elements on current page
  const applyOverrides = useCallback(() => {
    if (isApplyingRef.current) return;
    const entries = Object.values(contentMap);

    isApplyingRef.current = true;
    try {
      const candidates = document.querySelectorAll<HTMLElement>(CMS_SELECTOR);

      candidates.forEach((el) => {
        if (el.closest('[data-cms-ignore="true"]')) return;
        const origAttr = el.getAttribute('data-cms-orig');
        const currentText = getDirectText(el);
        const baseText = origAttr || currentText;
        if (!baseText) return;

        const key = buildKey(el, baseText, pathname);
        const saved = contentMap[key];
        if (saved && saved.custom_text) {
          el.setAttribute('data-cms-edited', 'true');
          if ((el.textContent || '').trim() !== saved.custom_text) {
            el.textContent = saved.custom_text;
          }
        } else if (entries.length === 0 || !saved) {
          el.removeAttribute('data-cms-edited');
        }
      });
    } finally {
      isApplyingRef.current = false;
    }
  }, [contentMap, pathname]);

  useEffect(() => {
    applyOverrides();
    const timer1 = setTimeout(applyOverrides, 350);
    const timer2 = setTimeout(applyOverrides, 1000);
    const observer = new MutationObserver(() => {
      if (!isApplyingRef.current) {
        applyOverrides();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      observer.disconnect();
    };
  }, [applyOverrides]);

  // Inject visual highlight CSS while in Edit Mode
  useEffect(() => {
    if (!isEditMode) {
      setHoverRect(null);
      setHoveredEl(null);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-cms-ignore="true"]')) {
        return;
      }

      const editable = target.closest(CMS_SELECTOR) as HTMLElement | null;
      if (!editable || editable.closest('[data-cms-ignore="true"]')) {
        setHoverRect(null);
        setHoveredEl(null);
        return;
      }

      const text = editable.getAttribute('data-cms-orig') || getDirectText(editable);
      if (!text || text.length < 2) {
        return;
      }

      const key = buildKey(editable, text, pathname);
      const saved = contentMap[key];
      const { tag } = resolveSectionAndTag(editable, text, pathname);

      setHoveredEl(editable);
      setHoverTag(saved?.cms_tag || tag);
      setHoverRect(editable.getBoundingClientRect());
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-cms-ignore="true"]')) return;

      const editable = (target.closest(CMS_SELECTOR) as HTMLElement | null) || hoveredEl;
      if (!editable || editable.closest('[data-cms-ignore="true"]')) return;

      const currentText = getDirectText(editable);
      const origText = editable.getAttribute('data-cms-orig') || currentText;
      if (!origText) return;

      e.preventDefault();
      e.stopPropagation();

      const key = buildKey(editable, origText, pathname);
      const saved = contentMap[key];
      const textToEdit = saved?.custom_text || currentText || origText;
      const { section, tag } = resolveSectionAndTag(editable, origText, pathname);
      const resolvedTag = saved?.cms_tag || tag;

      setEditTarget({
        key,
        defaultText: saved?.default_text || origText,
        currentText: textToEdit,
        cmsTag: resolvedTag,
        section: saved?.section || section,
        element: editable,
      });
      setDraftText(textToEdit);
      setDraftTag(resolvedTag);
    };

    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('click', handleClick, true);
    };
  }, [isEditMode, hoveredEl, pathname, contentMap]);

  if (!isAdmin) return null;

  const handleOpenHoveredEdit = () => {
    if (!hoveredEl) return;
    const currentText = getDirectText(hoveredEl);
    const origText = hoveredEl.getAttribute('data-cms-orig') || currentText;
    if (!origText) return;
    const key = buildKey(hoveredEl, origText, pathname);
    const saved = contentMap[key];
    const textToEdit = saved?.custom_text || currentText || origText;
    const { section, tag } = resolveSectionAndTag(hoveredEl, origText, pathname);
    const resolvedTag = saved?.cms_tag || tag;
    setEditTarget({
      key,
      defaultText: saved?.default_text || origText,
      currentText: textToEdit,
      cmsTag: resolvedTag,
      section: saved?.section || section,
      element: hoveredEl,
    });
    setDraftText(textToEdit);
    setDraftTag(resolvedTag);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const trimmed = draftText.trim();
    if (!trimmed) return;
    const cleanTag = draftTag.trim() || editTarget.cmsTag;

    const ok = await saveContent(
      editTarget.key,
      editTarget.defaultText,
      trimmed,
      pathname,
      cleanTag,
      editTarget.section
    );
    if (ok) {
      isApplyingRef.current = true;
      try {
        editTarget.element.setAttribute('data-cms-key', editTarget.key);
        editTarget.element.setAttribute('data-cms-orig', editTarget.defaultText);
        editTarget.element.setAttribute('data-cms-edited', 'true');
        editTarget.element.textContent = trimmed;
      } finally {
        isApplyingRef.current = false;
      }
      setEditTarget(null);
      setHoverRect(null);
      setHoveredEl(null);
    }
  };

  const handleReset = async () => {
    if (!editTarget) return;
    const ok = await resetContent(editTarget.key);
    if (ok) {
      isApplyingRef.current = true;
      try {
        editTarget.element.removeAttribute('data-cms-edited');
        editTarget.element.textContent = editTarget.defaultText;
      } finally {
        isApplyingRef.current = false;
      }
      setEditTarget(null);
      setHoverRect(null);
      setHoveredEl(null);
    }
  };

  return (
    <div data-cms-ignore="true">
      {/* Persistent highlight styles for edited elements & active edit target while in Edit Mode */}
      {isEditMode && (
        <style>{`
          [data-cms-edited="true"] {
            outline: 2px dashed #10b981 !important;
            outline-offset: 3px !important;
            background-color: rgba(16, 185, 129, 0.08) !important;
            border-radius: 4px;
          }
          [data-cms-active-edit="true"] {
            outline: 2px solid #D63A3A !important;
            outline-offset: 4px !important;
            background-color: rgba(214, 58, 58, 0.1) !important;
            box-shadow: 0 0 0 4px rgba(214, 58, 58, 0.18) !important;
            border-radius: 6px;
          }
        `}</style>
      )}

      {/* 1. Hover Highlight Box + Floating Pencil Icon */}
      {isEditMode && hoverRect && !editTarget && (
        <div
          style={{
            position: 'fixed',
            top: `${hoverRect.top - 4}px`,
            left: `${hoverRect.left - 4}px`,
            width: `${hoverRect.width + 8}px`,
            height: `${hoverRect.height + 8}px`,
            zIndex: 9998,
            pointerEvents: 'none',
          }}
          className="rounded-lg border-2 border-dashed border-[#D63A3A] bg-red-500/5 transition-all duration-75"
        >
          {hoverTag && (
            <div className="absolute -top-6 left-0 px-2 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-mono font-semibold shadow-md whitespace-nowrap flex items-center gap-1">
              <Tag className="w-2.5 h-2.5 text-[#D63A3A]" />
              <span>{hoverTag}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleOpenHoveredEdit}
            style={{ pointerEvents: 'auto' }}
            title="Edit this content"
            className="absolute -top-3.5 -right-3.5 w-7 h-7 rounded-full bg-[#D63A3A] hover:bg-[#B91C1C] text-white shadow-lg flex items-center justify-center cursor-pointer border-2 border-white"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. Floating Admin Toggle Button (Bottom-Left) — hidden inside Admin Portal so it never overlaps forms */}
      {!(typeof window !== 'undefined' && window.location.pathname.startsWith('/omega-hq-portal')) && (
      <div className="hidden md:flex fixed bottom-5 left-5 z-[9999] items-center gap-2">
        <button
          type="button"
          onClick={toggleEditMode}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold shadow-xl border transition-all cursor-pointer ${
            isEditMode
              ? 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-700'
              : 'bg-[#D63A3A] hover:bg-[#B91C1C] text-white border-white/30'
          }`}
          title="Toggle Visual Web Content Editor"
        >
          {isEditMode ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Done Editing</span>
            </>
          ) : (
            <>
              <Pencil className="w-3.5 h-3.5" />
              <span>Web Content Change</span>
            </>
          )}
        </button>

        {isEditMode && (
          <>
            <button
              type="button"
              onClick={() => setShowChangesDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg transition-colors cursor-pointer"
              title="View all saved content changes"
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Changes ({Object.keys(contentMap).length})</span>
            </button>
            <button
              type="button"
              onClick={exportChangesJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white hover:bg-red-50 text-zinc-900 border border-red-200 text-xs font-bold shadow-lg transition-colors cursor-pointer"
              title="Download all tagged client edits as JSON"
            >
              <Download className="w-3.5 h-3.5 text-[#D63A3A]" />
              <span>Export ({Object.keys(contentMap).length})</span>
            </button>
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-red-200 text-xs font-semibold text-zinc-800 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-[#D63A3A]" />
              <span>Green = Edited · Red = Hover to Edit</span>
            </div>
          </>
        )}
      </div>
      )}

      {/* 3. Inline Content Editor Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-[10000] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-5 py-4 bg-gradient-to-r from-red-50/80 to-white border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#D63A3A] text-white flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">Edit Website Content</h3>
                  <p className="text-[10px] font-mono text-zinc-500">Page: {pathname} · Saved to Supabase</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-zinc-500 mb-1.5">
                  <Tag className="w-3 h-3 text-[#D63A3A]" />
                  <span>Content Tag (Section: {editTarget.section})</span>
                </label>
                <input
                  type="text"
                  value={draftTag}
                  onChange={(e) => setDraftTag(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 focus:bg-white focus:border-[#D63A3A] focus:outline-none text-xs font-mono text-zinc-800"
                  placeholder="e.g. home.hero.title"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-zinc-500 mb-1.5">
                  Content Text
                </label>
                <textarea
                  rows={4}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-300 focus:bg-white focus:border-[#D63A3A] focus:outline-none text-sm text-zinc-900"
                  autoFocus
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-xs font-bold text-zinc-700 cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditTarget(null)}
                    className="px-4 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-xs font-bold text-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || !draftText.trim()}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#D63A3A] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>Save to Database</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* 4. Saved Changes Viewer Modal / Drawer */}
      {showChangesDrawer && (
        <div className="fixed inset-0 z-[10001] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-2xl w-full max-h-[85vh] bg-white rounded-2xl border border-zinc-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-5 py-4 bg-gradient-to-r from-emerald-50 to-white border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <ListChecks className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900">
                    Saved Web Content Changes ({Object.keys(contentMap).length})
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    All edited items are highlighted in green on the page &amp; persist across reloads.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={exportChangesJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowChangesDrawer(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 flex-1 bg-zinc-50">
              {Object.values(contentMap).length === 0 ? (
                <div className="text-center py-10 text-sm text-zinc-500">
                  No content changes saved yet. Hover any text on the page and click the Pencil icon to edit.
                </div>
              ) : (
                Object.values(contentMap).map((item) => (
                  <div
                    key={item.key}
                    className="bg-white rounded-xl border border-zinc-200 p-3.5 shadow-2xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-mono font-bold">
                          <Tag className="w-2.5 h-2.5 text-[#D63A3A]" />
                          {item.cms_tag || item.key}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 text-[10px] font-mono">
                          Page: {item.page_path || '/'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.page_path && item.page_path !== pathname && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowChangesDrawer(false);
                              navigate(item.page_path || '/');
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-200 hover:bg-zinc-100 text-[11px] font-semibold text-zinc-700 cursor-pointer"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open Page</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => resetContent(item.key)}
                          disabled={isSaving}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-red-200 hover:bg-red-50 text-[11px] font-semibold text-[#D63A3A] cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-lg bg-red-50/60 border border-red-100">
                        <div className="text-[10px] font-bold uppercase text-red-700 mb-0.5">Original</div>
                        <div className="text-zinc-600 line-through break-words">{item.default_text}</div>
                      </div>
                      <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-200">
                        <div className="text-[10px] font-bold uppercase text-emerald-700 mb-0.5">Saved Change</div>
                        <div className="text-zinc-900 font-semibold break-words">{item.custom_text}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VisualCmsOverlay;
