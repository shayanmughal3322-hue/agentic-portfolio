import { motion } from 'framer-motion';
import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { sanitizeHref } from '../utils/sanitize';
import { ProfileAvatar } from '../components/ProfileAvatar';
import { SocialIcon } from '../components/SocialIcon';

export function HeroSection() {
  const { data } = usePortfolioData();
  const { profile, socialLinks } = data;

  const githubLink = socialLinks.find(
    (s) => s.platform === 'github' && s.is_enabled && Boolean(sanitizeHref(s.url))
  );
  const linkedinLink = socialLinks.find(
    (s) => s.platform === 'linkedin' && s.is_enabled && Boolean(sanitizeHref(s.url))
  );

  const primaryHref = sanitizeHref(profile.hero_primary_cta_href) ?? '#projects';
  const secondaryHref = sanitizeHref(profile.hero_secondary_cta_href) ?? '#contact';

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-cloud dark:bg-navy pt-10 pb-20 sm:pt-16 sm:pb-28"
    >
      {/* Subtle futuristic AI backdrop */}
      <div className="pointer-events-none absolute inset-0 ai-grid-bg opacity-65" />
      <div className="pointer-events-none absolute inset-0 bg-hero-radial" />

      {/* Subtle animated orb accents */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -14, 0], opacity: [0.32, 0.48, 0.32] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-cyan-brand/20 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 12, 0], opacity: [0.2, 0.32, 0.2] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-0 -left-24 h-72 w-72 rounded-full bg-violet-soft/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Intro copy */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            {/* Brand pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-royal/20 bg-white/80 px-4 py-1.5 text-xs font-semibold text-royal shadow-sm backdrop-blur-sm dark:border-cyan-brand/30 dark:bg-navy-soft/75 dark:text-cyan-brand">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              <span>{profile.brand_name}</span>
              <span className="h-1 w-1 rounded-full bg-royal/40 dark:bg-cyan-brand/50" />
              <span className="text-ink/70 dark:text-cloud/75">{profile.tagline}</span>
            </div>

            {/* Bilingual greeting */}
            <div className="mt-6 space-y-1">
              {profile.urdu_greeting && (
                <p
                  dir="rtl"
                  lang="ur"
                  className="font-urdu text-lg sm:text-xl text-royal dark:text-cyan-brand/95"
                >
                  {profile.urdu_greeting}
                </p>
              )}
              {profile.english_greeting && (
                <p className="text-sm font-medium text-ink/65 dark:text-cloud/65">
                  {profile.english_greeting}
                </p>
              )}
            </div>

            {/* Main heading */}
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.12] tracking-tight text-navy dark:text-cloud">
              {profile.hero_heading}
            </h1>

            <p className="mt-3 text-xl sm:text-2xl font-semibold text-brand-gradient">
              {profile.hero_subtitle}
            </p>

            <p className="mt-5 max-w-2xl mx-auto lg:mx-0 text-base text-ink/75 dark:text-cloud/75 leading-relaxed">
              {profile.hero_intro}
            </p>

            {/* Primary CTA row */}
            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a
                href={primaryHref}
                onClick={(e) => handleCtaClick(e, primaryHref)}
                className="btn-primary px-6 py-3"
              >
                {profile.hero_primary_cta_text}
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={secondaryHref}
                onClick={(e) => handleCtaClick(e, secondaryHref)}
                className="btn-secondary px-6 py-3"
              >
                <Mail className="h-4 w-4" />
                {profile.hero_secondary_cta_text}
              </a>
            </div>

            {/* GitHub & LinkedIn buttons (shown only when valid URLs are configured) */}
            {(githubLink || linkedinLink) && (
              <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                {githubLink && (
                  <a
                    href={sanitizeHref(githubLink.url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-navy/15 bg-white/70 px-4 py-2 text-xs font-semibold text-navy transition-colors hover:border-royal/40 dark:border-white/15 dark:bg-navy-soft/60 dark:text-cloud dark:hover:border-cyan-brand/50"
                  >
                    <SocialIcon platform="github" className="h-4 w-4" />
                    GitHub
                  </a>
                )}
                {linkedinLink && (
                  <a
                    href={sanitizeHref(linkedinLink.url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-navy/15 bg-white/70 px-4 py-2 text-xs font-semibold text-navy transition-colors hover:border-royal/40 dark:border-white/15 dark:bg-navy-soft/60 dark:text-cloud dark:hover:border-cyan-brand/50"
                  >
                    <SocialIcon platform="linkedin" className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Right column: Real profile photo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[340px] sm:max-w-[370px]">
              {/* Subtle glowing gradient ring behind avatar */}
              <div
                aria-hidden="true"
                className="absolute -inset-2 rounded-[2rem] bg-brand-gradient opacity-30 blur-xl dark:opacity-45"
              />
              <ProfileAvatar
                src={profile.profile_image_url}
                alt={`${profile.full_name} — ${profile.brand_name}`}
                className="relative aspect-[4/5] w-full"
              />
              {/* Subtle corner identity pill */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl border border-navy/10 bg-white/95 px-4 py-2 text-center shadow-lg backdrop-blur-md dark:border-cyan-brand/25 dark:bg-navy/95">
                <p className="text-xs font-bold text-navy dark:text-cloud">
                  {profile.full_name}
                </p>
                <p className="text-[11px] font-medium text-royal/75 dark:text-cyan-brand">
                  {profile.location}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
