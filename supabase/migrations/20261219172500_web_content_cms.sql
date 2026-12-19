-- ==============================================================================
-- VISUAL WEB CONTENT CMS TABLE (public.web_content)
-- Stores live text edits made by Admins via the on-page Pencil Editor
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.web_content (
    key TEXT PRIMARY KEY,
    default_text TEXT NOT NULL,
    custom_text TEXT NOT NULL,
    page_path TEXT DEFAULT '/',
    updated_by TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.web_content ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read web_content' AND tablename = 'web_content') THEN
        CREATE POLICY "Public read web_content" ON public.web_content FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin write web_content' AND tablename = 'web_content') THEN
        CREATE POLICY "Admin write web_content" ON public.web_content FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

GRANT ALL ON TABLE public.web_content TO anon, authenticated, service_role;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'web_content'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.web_content;
    END IF;
END $$;

NOTIFY pgrst, 'reload schema';
