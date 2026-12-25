-- =============================================================================
-- SHANO NEXORA AI — Personal Portfolio Security Policies
-- Migration 002: Strict Single-Admin Row Level Security (RLS) & Storage Policies
-- =============================================================================

-- Enable RLS on EVERY table (no exceptions)
ALTER TABLE public.admin_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_journey ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

-- Optional hardening: force RLS even for table owners during edge cases
ALTER TABLE public.contact_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE public.admin_config FORCE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- ADMIN_CONFIG: Only the authorized admin can read their own record.
-- Insert/update/delete MUST be done via SQL Editor (service role) during setup.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "admin_config_select_self" ON public.admin_config;
CREATE POLICY "admin_config_select_self"
  ON public.admin_config FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- No INSERT/UPDATE/DELETE policies for anon or authenticated users.

-- -----------------------------------------------------------------------------
-- PROFILES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_public_read" ON public.profiles;
CREATE POLICY "profiles_public_read"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_write" ON public.profiles;
CREATE POLICY "profiles_admin_write"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- EDUCATION
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "education_public_read" ON public.education;
CREATE POLICY "education_public_read"
  ON public.education FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "education_admin_write" ON public.education;
CREATE POLICY "education_admin_write"
  ON public.education FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- SKILLS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "skills_public_read" ON public.skills;
CREATE POLICY "skills_public_read"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "skills_admin_write" ON public.skills;
CREATE POLICY "skills_admin_write"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- PROJECTS (Draft projects stay completely hidden from public visitors)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "projects_public_read" ON public.projects;
CREATE POLICY "projects_public_read"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_write" ON public.projects;
CREATE POLICY "projects_admin_write"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- LEARNING JOURNEY
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "learning_journey_public_read" ON public.learning_journey;
CREATE POLICY "learning_journey_public_read"
  ON public.learning_journey FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "learning_journey_admin_write" ON public.learning_journey;
CREATE POLICY "learning_journey_admin_write"
  ON public.learning_journey FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- SOCIAL LINKS (Only enabled links with non-empty URLs shown publicly)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "social_links_public_read" ON public.social_links;
CREATE POLICY "social_links_public_read"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING ((is_enabled = true AND btrim(url) <> '') OR public.is_admin());

DROP POLICY IF EXISTS "social_links_admin_write" ON public.social_links;
CREATE POLICY "social_links_admin_write"
  ON public.social_links FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- CONTACT MESSAGES (Public can INSERT validated messages ONLY; NEVER read!)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "contact_messages_public_insert" ON public.contact_messages;
CREATE POLICY "contact_messages_public_insert"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'unread'
    AND char_length(btrim(name)) BETWEEN 2 AND 120
    AND char_length(btrim(subject)) BETWEEN 2 AND 200
    AND char_length(btrim(message)) BETWEEN 10 AND 4000
  );

DROP POLICY IF EXISTS "contact_messages_admin_select" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_select"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_update" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_update"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_delete"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Basic anti-spam protection trigger on contact_messages:
-- Prevents rapid duplicate submissions of the same email + subject within 60s.
CREATE OR REPLACE FUNCTION public.prevent_contact_spam()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.contact_messages
    WHERE lower(email) = lower(NEW.email)
      AND created_at > timezone('utc', now()) - interval '60 seconds'
  ) THEN
    RAISE EXCEPTION 'Please wait a moment before sending another message.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_contact_messages_spam_guard ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_spam_guard
  BEFORE INSERT ON public.contact_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_contact_spam();

-- -----------------------------------------------------------------------------
-- WEBSITE SETTINGS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "website_settings_public_read" ON public.website_settings;
CREATE POLICY "website_settings_public_read"
  ON public.website_settings FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "website_settings_admin_write" ON public.website_settings;
CREATE POLICY "website_settings_admin_write"
  ON public.website_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- MEDIA ASSETS (Public cannot browse asset table; admin-only full control)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "media_assets_admin_all" ON public.media_assets;
CREATE POLICY "media_assets_admin_all"
  ON public.media_assets FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- SUPABASE STORAGE BUCKET: portfolio-media
-- Public read for displaying images on the portfolio; STRICT admin-only writes.
-- Allowed types: PNG, JPEG, WebP, SVG, ICO. Max size: 5 MB.
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon'];

-- Note: image/svg+xml is intentionally excluded from user-uploaded storage
-- to prevent stored-XSS attacks via malicious SVG files.

DROP POLICY IF EXISTS "portfolio_media_public_read" ON storage.objects;
CREATE POLICY "portfolio_media_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "portfolio_media_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_media_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_media_admin_update" ON storage.objects;
CREATE POLICY "portfolio_media_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

DROP POLICY IF EXISTS "portfolio_media_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_media_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_admin());
