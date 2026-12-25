import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '../lib/defaults';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Education,
  LearningStage,
  PortfolioData,
  Profile,
  Project,
  Skill,
  SocialLink,
  WebsiteSettings,
} from '../types/database';
import { isValidHexColor } from '../utils/validation';

interface PortfolioDataContextValue {
  data: PortfolioData;
  isLoading: boolean;
  isLiveBackend: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const PortfolioDataContext = createContext<PortfolioDataContextValue | null>(null);

function applyBrandColorVars(settings: WebsiteSettings) {
  const root = document.documentElement;
  if (isValidHexColor(settings.primary_color)) {
    root.style.setProperty('--brand-primary', settings.primary_color);
  }
  if (isValidHexColor(settings.secondary_color)) {
    root.style.setProperty('--brand-secondary', settings.secondary_color);
  }
  if (isValidHexColor(settings.accent_color)) {
    root.style.setProperty('--brand-accent', settings.accent_color);
  }
}

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const fetchPortfolio = useCallback(async () => {
    if (!supabase) {
      setData(DEFAULT_PORTFOLIO_DATA);
      applyBrandColorVars(DEFAULT_PORTFOLIO_DATA.settings);
      setIsLoading(false);
      return;
    }

    setError(null);
    try {
      const [
        profileRes,
        educationRes,
        skillsRes,
        projectsRes,
        journeyRes,
        socialRes,
        settingsRes,
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('is_primary', true)
          .eq('is_published', true)
          .maybeSingle(),
        supabase
          .from('education')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('skills')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('projects')
          .select('*')
          .eq('is_published', true)
          .order('is_featured', { ascending: false })
          .order('display_order', { ascending: true }),
        supabase
          .from('learning_journey')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('social_links')
          .select('*')
          .eq('is_enabled', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('website_settings')
          .select('*')
          .eq('is_primary', true)
          .eq('is_published', true)
          .maybeSingle(),
      ]);

      const firstError =
        profileRes.error ||
        educationRes.error ||
        skillsRes.error ||
        projectsRes.error ||
        journeyRes.error ||
        socialRes.error ||
        settingsRes.error;

      if (firstError) {
        setError(
          `Could not load live data from Supabase (${firstError.message}). Make sure migrations 001–003 have been executed.`
        );
      }

      const nextSettings = (settingsRes.data as WebsiteSettings | null) ?? DEFAULT_PORTFOLIO_DATA.settings;
      applyBrandColorVars(nextSettings);

      setData({
        profile: (profileRes.data as Profile | null) ?? DEFAULT_PORTFOLIO_DATA.profile,
        education: educationRes.data ? (educationRes.data as Education[]) : DEFAULT_PORTFOLIO_DATA.education,
        skills: skillsRes.data ? (skillsRes.data as Skill[]) : DEFAULT_PORTFOLIO_DATA.skills,
        projects: projectsRes.data ? (projectsRes.data as Project[]) : DEFAULT_PORTFOLIO_DATA.projects,
        learningJourney: journeyRes.data
          ? (journeyRes.data as LearningStage[])
          : DEFAULT_PORTFOLIO_DATA.learningJourney,
        socialLinks: socialRes.data
          ? (socialRes.data as SocialLink[])
          : DEFAULT_PORTFOLIO_DATA.socialLinks,
        settings: nextSettings,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to Supabase.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPortfolio();
  }, [fetchPortfolio]);

  const value = useMemo<PortfolioDataContextValue>(
    () => ({
      data,
      isLoading,
      isLiveBackend: isSupabaseConfigured,
      error,
      refresh: fetchPortfolio,
    }),
    [data, isLoading, error, fetchPortfolio]
  );

  return (
    <PortfolioDataContext.Provider value={value}>{children}</PortfolioDataContext.Provider>
  );
}

export function usePortfolioData(): PortfolioDataContextValue {
  const ctx = useContext(PortfolioDataContext);
  if (!ctx) {
    throw new Error('usePortfolioData must be used inside <PortfolioDataProvider>.');
  }
  return ctx;
}
