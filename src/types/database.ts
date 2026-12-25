export type SkillProficiency = 'Learning' | 'Practicing' | 'Working Knowledge';

export type LearningStageStatus = 'Completed' | 'Currently Learning' | 'Planned';

export type SocialPlatform =
  | 'github'
  | 'linkedin'
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'youtube';

export type MessageStatus = 'unread' | 'read' | 'archived';

export type MediaCategory = 'profile' | 'project' | 'logo' | 'general';

export interface Profile {
  id: string;
  is_primary: boolean;
  full_name: string;
  brand_name: string;
  professional_title: string;
  tagline: string;
  location: string;
  email: string;
  profile_image_url: string | null;
  short_intro: string;
  about_description: string;
  current_focus: string;
  mission: string;
  vision: string;
  hero_heading: string;
  hero_subtitle: string;
  hero_intro: string;
  urdu_greeting: string;
  english_greeting: string;
  hero_primary_cta_text: string;
  hero_primary_cta_href: string;
  hero_secondary_cta_text: string;
  hero_secondary_cta_href: string;
  vision_heading: string;
  vision_description: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  semester: string;
  expected_completion: string;
  status: string;
  description: string;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency_level: SkillProficiency;
  description: string;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  full_description: string;
  image_url: string;
  tech_stack: string[];
  github_url: string;
  live_demo_url: string;
  category: string;
  status: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface LearningStage {
  id: string;
  title: string;
  description: string;
  stage_status: LearningStageStatus;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  is_enabled: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
  updated_at?: string;
}

export interface WebsiteSettings {
  id: string;
  is_primary: boolean;
  site_title: string;
  site_description: string;
  brand_tagline: string;
  logo_url: string;
  favicon_url: string;
  og_image_url: string;
  default_theme: 'dark' | 'light';
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  footer_text: string;
  footer_credit: string;
  seo_keywords: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  mime_type: string;
  file_size_bytes: number;
  category: MediaCategory;
  alt_text: string;
  uploaded_by: string | null;
  created_at: string;
  updated_at?: string;
}

export interface PortfolioData {
  profile: Profile;
  education: Education[];
  skills: Skill[];
  projects: Project[];
  learningJourney: LearningStage[];
  socialLinks: SocialLink[];
  settings: WebsiteSettings;
}
