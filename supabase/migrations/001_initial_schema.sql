-- =============================================================================
-- SHANO NEXORA AI — Personal Portfolio Database Schema
-- Migration 001: Core Tables, Constraints, Indexes, and Triggers
-- =============================================================================

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Helper trigger function to automatically maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. ADMIN AUTHORIZATION (Single Authorized Administrator Guarantee)
-- -----------------------------------------------------------------------------
-- Using a singleton primary key guarantees at most ONE authorized admin user
-- exists in the database at any time.
CREATE TABLE IF NOT EXISTS public.admin_config (
  singleton BOOLEAN PRIMARY KEY DEFAULT true CHECK (singleton),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  admin_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- SECURITY DEFINER helper used by all RLS policies.
-- Fixed search_path prevents schema-poisoning attacks.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_config
    WHERE user_id = auth.uid()
  );
$$;

-- Restrict direct execution/access appropriately
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. PROFILES (Personal Identity, Hero Section, About, Mission & Vision)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_primary BOOLEAN NOT NULL DEFAULT true,
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  brand_name TEXT NOT NULL CHECK (char_length(brand_name) BETWEEN 2 AND 120),
  professional_title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  location TEXT NOT NULL,
  email TEXT NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'),
  profile_image_url TEXT DEFAULT '/shayan-profile.png',
  short_intro TEXT NOT NULL,
  about_description TEXT NOT NULL,
  current_focus TEXT NOT NULL DEFAULT '',
  mission TEXT NOT NULL DEFAULT '',
  vision TEXT NOT NULL DEFAULT '',

  -- Hero section editable fields
  hero_heading TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  hero_intro TEXT NOT NULL,
  urdu_greeting TEXT NOT NULL DEFAULT '',
  english_greeting TEXT NOT NULL DEFAULT '',
  hero_primary_cta_text TEXT NOT NULL DEFAULT 'View My Projects',
  hero_primary_cta_href TEXT NOT NULL DEFAULT '#projects',
  hero_secondary_cta_text TEXT NOT NULL DEFAULT 'Contact Me',
  hero_secondary_cta_href TEXT NOT NULL DEFAULT '#contact',

  -- Vision / Goals section editable fields
  vision_heading TEXT NOT NULL DEFAULT 'Building the Future with AI',
  vision_description TEXT NOT NULL DEFAULT '',

  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_single_primary
  ON public.profiles (is_primary)
  WHERE is_primary = true;

-- -----------------------------------------------------------------------------
-- 3. EDUCATION
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  degree TEXT NOT NULL CHECK (char_length(degree) BETWEEN 2 AND 160),
  institution TEXT NOT NULL CHECK (char_length(institution) BETWEEN 2 AND 160),
  semester TEXT DEFAULT '',
  expected_completion TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Currently Studying',
  description TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_education_order ON public.education (display_order, created_at);

-- -----------------------------------------------------------------------------
-- 4. SKILLS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  category TEXT NOT NULL CHECK (char_length(category) BETWEEN 1 AND 100),
  proficiency_level TEXT NOT NULL DEFAULT 'Learning'
    CHECK (proficiency_level IN ('Learning', 'Practicing', 'Working Knowledge')),
  description TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_skills_category_order ON public.skills (category, display_order);

-- -----------------------------------------------------------------------------
-- 5. PROJECTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~* '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  description TEXT NOT NULL,
  full_description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  github_url TEXT DEFAULT '',
  live_demo_url TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  status TEXT NOT NULL DEFAULT 'In Development',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
  ON public.projects (is_published, is_featured DESC, display_order, created_at DESC);

-- -----------------------------------------------------------------------------
-- 6. AI LEARNING JOURNEY
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_journey (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  description TEXT DEFAULT '',
  stage_status TEXT NOT NULL DEFAULT 'Planned'
    CHECK (stage_status IN ('Completed', 'Currently Learning', 'Planned')),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_learning_journey_order ON public.learning_journey (display_order, created_at);

-- -----------------------------------------------------------------------------
-- 7. SOCIAL LINKS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL UNIQUE
    CHECK (platform IN ('github', 'linkedin', 'instagram', 'tiktok', 'facebook', 'youtube')),
  label TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_social_links_order ON public.social_links (display_order);

-- -----------------------------------------------------------------------------
-- 8. CONTACT MESSAGES (Private Inbox — NEVER Publicly Readable)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (
    char_length(email) <= 254 AND
    email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
  ),
  subject TEXT NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 2 AND 200),
  message TEXT NOT NULL CHECK (char_length(btrim(message)) BETWEEN 10 AND 4000),
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created
  ON public.contact_messages (status, created_at DESC);

-- -----------------------------------------------------------------------------
-- 9. WEBSITE SETTINGS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_primary BOOLEAN NOT NULL DEFAULT true,
  site_title TEXT NOT NULL,
  site_description TEXT NOT NULL,
  brand_tagline TEXT NOT NULL,
  logo_url TEXT DEFAULT '',
  favicon_url TEXT DEFAULT '/favicon.svg',
  og_image_url TEXT DEFAULT '/shayan-profile.png',
  default_theme TEXT NOT NULL DEFAULT 'dark' CHECK (default_theme IN ('dark', 'light')),
  primary_color TEXT NOT NULL DEFAULT '#0B1F3A',
  secondary_color TEXT NOT NULL DEFAULT '#173B63',
  accent_color TEXT NOT NULL DEFAULT '#22D3EE',
  footer_text TEXT NOT NULL DEFAULT 'Build Smarter. Automate Better.',
  footer_credit TEXT NOT NULL DEFAULT 'Designed and developed by Shayan Baig.',
  seo_keywords TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_website_settings_single_primary
  ON public.website_settings (is_primary)
  WHERE is_primary = true;

-- -----------------------------------------------------------------------------
-- 10. MEDIA LIBRARY METADATA
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880),
  category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('profile', 'project', 'logo', 'general')),
  alt_text TEXT DEFAULT '',
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- ATTACH updated_at TRIGGERS
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_config',
    'profiles',
    'education',
    'skills',
    'projects',
    'learning_journey',
    'social_links',
    'contact_messages',
    'website_settings',
    'media_assets'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;
