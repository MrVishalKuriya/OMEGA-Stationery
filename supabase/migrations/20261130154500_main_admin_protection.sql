-- ==============================================================================
-- MAIN ADMIN PROTECTION & MULTI-ADMIN MANAGEMENT
-- 1. Sets vishalpravinbhai6@gmail.com as MAIN_ADMIN
-- 2. Prevents any other admin or API call from deleting or demoting the Main Admin
-- ==============================================================================

-- 1. Promote/Set vishalpravinbhai6@gmail.com as MAIN_ADMIN
UPDATE public.users
SET role = 'MAIN_ADMIN',
    updated_at = NOW()
WHERE LOWER(email) = 'vishalpravinbhai6@gmail.com';

-- 2. Trigger function to protect Main Admin from deletion or demotion
CREATE OR REPLACE FUNCTION public.protect_main_admin()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF LOWER(OLD.email) = 'vishalpravinbhai6@gmail.com' OR UPPER(OLD.role) = 'MAIN_ADMIN' THEN
            RAISE EXCEPTION 'Main Admin (vishalpravinbhai6@gmail.com) cannot be removed.';
        END IF;
        RETURN OLD;
    END IF;

    IF TG_OP = 'UPDATE' THEN
        IF LOWER(OLD.email) = 'vishalpravinbhai6@gmail.com' OR UPPER(OLD.role) = 'MAIN_ADMIN' THEN
            IF LOWER(NEW.email) <> LOWER(OLD.email) OR UPPER(NEW.role) <> 'MAIN_ADMIN' THEN
                RAISE EXCEPTION 'Main Admin role and email are protected and cannot be changed or demoted.';
            END IF;
        END IF;
        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_main_admin ON public.users;
CREATE TRIGGER trg_protect_main_admin
    BEFORE UPDATE OR DELETE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_main_admin();
