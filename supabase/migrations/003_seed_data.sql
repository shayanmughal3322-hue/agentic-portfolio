-- =============================================================================
-- SHANO NEXORA AI — Personal Portfolio Initial Seed Data
-- Migration 003: Real Starter Content ONLY (Zero invented data or fake links)
-- =============================================================================

-- 1. Profile (idempotent)
INSERT INTO public.profiles (
  is_primary, full_name, brand_name, professional_title, tagline, location, email,
  profile_image_url, short_intro, about_description, current_focus, mission, vision,
  hero_heading, hero_subtitle, hero_intro, urdu_greeting, english_greeting,
  hero_primary_cta_text, hero_primary_cta_href, hero_secondary_cta_text, hero_secondary_cta_href,
  vision_heading, vision_description, is_published
)
SELECT
  true,
  'Shayan Baig',
  'SHANO NEXORA AI',
  'Aspiring AI Engineer | Python Developer | AI Automation Learner',
  'Build Smarter. Automate Better.',
  'Peshawar, Pakistan',
  'shayanmughal3322@gmail.com',
  '/shayan-profile.png',
  'SHANO NEXORA AI is a personal AI engineering brand focused on building intelligent AI tools, AI agents, Python applications, and business automation solutions.',
  E'Hello! I''m Shayan Baig, a Computer Science student and aspiring AI Engineer from Pakistan. I am passionate about Python programming, Artificial Intelligence, AI agents, and intelligent automation systems.\n\nI enjoy learning new technologies, solving problems, and developing practical software projects.\n\nCurrently, I am expanding my knowledge of Agentic AI, AI agents, and multi-agent systems with the long-term goal of becoming an advanced AI Engineer.',
  'Agentic AI, AI Agents, Multi-Agent Systems, and AI Automation',
  'To build useful AI-powered solutions, intelligent agents, and automation systems that solve real-world problems.',
  'To develop SHANO NEXORA AI into a trusted AI engineering brand serving businesses in Pakistan and around the world.',
  'Hello, I''m Shayan Baig.',
  'Aspiring AI Engineer',
  'I am a Computer Science student, Python developer, and aspiring AI Engineer passionate about building intelligent systems, AI agents, and automation solutions.',
  'السلام علیکم! میری ویب سائٹ پر خوش آمدید۔',
  'Hello! Welcome to Shayan''s Portfolio.',
  'View My Projects',
  '#projects',
  'Contact Me',
  '#contact',
  'Building the Future with AI',
  E'My goal is to become an advanced AI Engineer and build intelligent systems that solve real-world problems.\n\nI am particularly interested in AI agents, multi-agent systems, intelligent automation, and practical AI applications.\n\nThrough SHANO NEXORA AI, I aim to transform ideas into useful digital solutions.',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.profiles WHERE is_primary = true);

-- 2. Education (only if empty)
INSERT INTO public.education (degree, institution, semester, expected_completion, status, description, display_order, is_published)
SELECT * FROM (VALUES
  ('Bachelor of Science in Computer Science', 'Abasyn University', '7th Semester', '2027', 'Currently Studying', '', 1, true),
  ('Intermediate', 'Muslim Education', '', '', 'Completed 2nd Year', '', 2, true),
  ('Matriculation', 'Superior Model School', '', '', 'Completed', '', 3, true)
) AS v(degree, institution, semester, expected_completion, status, description, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.education);

-- 3. Skills (only if empty — no fake proficiency percentages!)
INSERT INTO public.skills (name, category, proficiency_level, display_order, is_published)
SELECT * FROM (VALUES
  -- Programming
  ('Python', 'Programming', 'Practicing', 1, true),
  ('Object-Oriented Programming', 'Programming', 'Practicing', 2, true),
  ('Python Projects', 'Programming', 'Practicing', 3, true),
  ('Problem Solving', 'Programming', 'Practicing', 4, true),
  -- Artificial Intelligence
  ('AI Fundamentals', 'Artificial Intelligence', 'Learning', 5, true),
  ('Machine Learning Fundamentals', 'Artificial Intelligence', 'Learning', 6, true),
  ('Generative AI Fundamentals', 'Artificial Intelligence', 'Learning', 7, true),
  ('AI Concepts', 'Artificial Intelligence', 'Learning', 8, true),
  -- Currently Learning
  ('Agentic AI', 'Currently Learning', 'Learning', 9, true),
  ('AI Agents', 'Currently Learning', 'Learning', 10, true),
  ('Multi-Agent Systems', 'Currently Learning', 'Learning', 11, true),
  ('AI Automation', 'Currently Learning', 'Learning', 12, true),
  ('Advanced AI Engineering Concepts', 'Currently Learning', 'Learning', 13, true),
  -- Tools and Technologies
  ('Git', 'Tools and Technologies', 'Working Knowledge', 14, true),
  ('GitHub', 'Tools and Technologies', 'Working Knowledge', 15, true),
  ('Visual Studio Code', 'Tools and Technologies', 'Working Knowledge', 16, true),
  ('SQLite', 'Tools and Technologies', 'Working Knowledge', 17, true),
  ('Python Development Tools', 'Tools and Technologies', 'Working Knowledge', 18, true)
) AS v(name, category, proficiency_level, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.skills);

-- 4. Featured Projects (only if empty — no invented features or screenshots)
INSERT INTO public.projects (slug, title, description, full_description, tech_stack, category, status, is_featured, is_published, display_order)
SELECT * FROM (VALUES
  (
    'smart-school-management-system',
    'Smart School Management System',
    'A software project focused on school management and student-related operations.',
    'A software project focused on school management and student-related operations.',
    ARRAY[]::TEXT[],
    'Software Development',
    'Existing Project',
    true,
    true,
    1
  ),
  (
    'python-development-projects',
    'Python Development Projects',
    'A collection of Python programming projects developed while learning and practicing software development.',
    'A collection of Python programming projects developed while learning and practicing software development.',
    ARRAY['Python']::TEXT[],
    'Python',
    'Learning and Development',
    true,
    true,
    2
  ),
  (
    'ai-agent-projects',
    'AI Agent Projects',
    'Exploring and developing intelligent AI agents, automation systems, and multi-agent applications.',
    'Exploring and developing intelligent AI agents, automation systems, and multi-agent applications.',
    ARRAY[]::TEXT[],
    'AI Agents',
    'Currently Learning & Building',
    true,
    true,
    3
  )
) AS v(slug, title, description, full_description, tech_stack, category, status, is_featured, is_published, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.projects);

-- 5. AI Learning Journey (none automatically marked Completed — Shayan updates progress in Admin!)
INSERT INTO public.learning_journey (title, description, stage_status, display_order, is_published)
SELECT * FROM (VALUES
  ('Python Programming', '', 'Currently Learning', 1, true),
  ('Object-Oriented Programming', '', 'Currently Learning', 2, true),
  ('Data Structures and Algorithms', '', 'Planned', 3, true),
  ('NumPy and Data Analysis', '', 'Planned', 4, true),
  ('AI Fundamentals', '', 'Currently Learning', 5, true),
  ('Machine Learning', '', 'Planned', 6, true),
  ('Generative AI', '', 'Planned', 7, true),
  ('Large Language Models', '', 'Planned', 8, true),
  ('AI Agents', '', 'Currently Learning', 9, true),
  ('Agentic AI', '', 'Currently Learning', 10, true),
  ('Multi-Agent Systems', '', 'Planned', 11, true),
  ('AI Automation', '', 'Currently Learning', 12, true),
  ('Advanced AI Engineering', '', 'Planned', 13, true)
) AS v(title, description, stage_status, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.learning_journey);

-- 6. Social Links (empty URLs until Shayan adds real SHANO NEXORA AI URLs in Admin Dashboard)
INSERT INTO public.social_links (platform, label, url, is_enabled, display_order)
VALUES
  ('github', 'GitHub', '', true, 1),
  ('linkedin', 'LinkedIn', '', true, 2),
  ('instagram', 'Instagram', '', true, 3),
  ('tiktok', 'TikTok', '', true, 4),
  ('facebook', 'Facebook', '', true, 5),
  ('youtube', 'YouTube', '', true, 6)
ON CONFLICT (platform) DO NOTHING;

-- 7. Website Settings
INSERT INTO public.website_settings (
  is_primary, site_title, site_description, brand_tagline,
  logo_url, favicon_url, og_image_url, default_theme,
  primary_color, secondary_color, accent_color,
  footer_text, footer_credit, seo_keywords, is_published
)
SELECT
  true,
  'SHANO NEXORA AI — Shayan Baig | Aspiring AI Engineer',
  'SHANO NEXORA AI is the personal AI engineering brand of Shayan Baig — building intelligent AI tools, AI agents, Python applications, and automation solutions.',
  'Build Smarter. Automate Better.',
  '',
  '/favicon.svg',
  '/shayan-profile.png',
  'dark',
  '#0B1F3A',
  '#173B63',
  '#22D3EE',
  'Build Smarter. Automate Better.',
  'Designed and developed by Shayan Baig.',
  'SHANO NEXORA AI, Shayan Baig, AI Engineer, Python Developer, AI Agents, Agentic AI, Automation, Peshawar',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.website_settings WHERE is_primary = true);
