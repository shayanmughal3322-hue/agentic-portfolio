import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SeoHead } from '../components/SeoHead';
import { HeroSection } from '../sections/HeroSection';
import { AboutSection } from '../sections/AboutSection';
import { EducationSection } from '../sections/EducationSection';
import { SkillsSection } from '../sections/SkillsSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { LearningJourneySection } from '../sections/LearningJourneySection';
import { VisionSection } from '../sections/VisionSection';
import { SocialSection } from '../sections/SocialSection';
import { ContactSection } from '../sections/ContactSection';

export function HomePage() {
  const { data, error } = usePortfolioData();
  const { settings } = data;
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-cloud text-ink dark:bg-navy dark:text-cloud">
      <SeoHead
        title={settings.site_title}
        description={settings.site_description}
        faviconUrl={settings.favicon_url}
        ogImageUrl={settings.og_image_url}
        keywords={settings.seo_keywords}
      />

      <Navbar />

      {error && (
        <div className="mx-auto max-w-7xl px-4 pt-4 w-full">
          <div className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-2.5 text-xs text-navy dark:text-gold">
            {error}
          </div>
        </div>
      )}

      <main className="flex-1">
        <HeroSection />
        <AboutSection />
        <EducationSection />
        <SkillsSection />
        <ProjectsSection />
        <LearningJourneySection />
        <VisionSection />
        <SocialSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
