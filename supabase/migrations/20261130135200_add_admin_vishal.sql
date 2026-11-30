-- ==============================================================================
-- ADD ADMIN USER: vishalpravinbhai6@gmail.com & ENHANCE USERS RLS
-- ==============================================================================

INSERT INTO public.users (
  id, email, name, phone, role, account_type, company, tin_number, created_at, updated_at
) VALUES (
  'usr-vishal-admin',
  'vishalpravinbhai6@gmail.com',
  'Vishal Pravinbhai',
  '+255 624 265 480',
  'ADMIN',
  'wholesale',
  'OMEGA Indigo Printer HQ',
  '100-200-300',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  role = 'ADMIN',
  name = 'Vishal Pravinbhai',
  updated_at = NOW();

-- Enable public insert & update for registered / OAuth users
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public insert users' AND tablename = 'users') THEN
        CREATE POLICY "Public insert users" ON public.users FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public update users' AND tablename = 'users') THEN
        CREATE POLICY "Public update users" ON public.users FOR UPDATE USING (true);
    END IF;
END $$;
