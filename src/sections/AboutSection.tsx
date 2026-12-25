import { motion } from 'framer-motion';
import { Award, Compass, GraduationCap, MapPin, Sparkles, User } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { SectionHeading } from '../components/SectionHeading';

export function AboutSection() {
  const { data } = usePortfolioData();
  const { profile, education } = data;
  const primaryEducation = education[0];

  const paragraphs = profile.about_description
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const infoCards = [
    { icon: User, label: 'Name', value: profile.full_name },
    { icon: Award, label: 'Professional Title', value: profile.professional_title },
    {
      icon: GraduationCap,
      label: 'Education',
      value: primaryEducation
        ? `${primaryEducation.degree} — ${primaryEducation.institution}`
        : 'Computer Science Student',
    },
    { icon: MapPin, label: 'Location', value: profile.location },
    { icon: Sparkles, label: 'Brand', value: profile.brand_name },
    {
      icon: Compass,
      label: 'Current Learning Focus',
      value: profile.current_focus || 'Agentic AI, AI Agents, and Automation',
    },
  ];

  return (
    <section
      id="about"
      className="relative py-20 sm:py-24 bg-white dark:bg-navy-deep/60 border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About"
          title="About Me"
          description={profile.short_intro}
        />

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 glass-card p-7 sm:p-8"
          >
            <div className="space-y-4 text-sm sm:text-base text-ink/80 dark:text-cloud/80 leading-relaxed">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {profile.mission && (
              <div className="mt-6 rounded-xl border border-royal/15 bg-royal/5 p-4 dark:border-cyan-brand/20 dark:bg-cyan-brand/5">
                <p className="text-xs font-semibold uppercase tracking-wider text-royal dark:text-cyan-brand">
                  Mission
                </p>
                <p className="mt-1.5 text-sm text-ink/80 dark:text-cloud/80 leading-relaxed">
                  {profile.mission}
                </p>
              </div>
            )}
          </motion.div>

          {/* Fact grid */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-6 grid gap-4 sm:grid-cols-2"
          >
            {infoCards.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="glass-card-hover p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal/10 text-royal dark:bg-cyan-brand/15 dark:text-cyan-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3.5 text-xs font-semibold text-ink/55 dark:text-cloud/55">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy dark:text-cloud leading-snug">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
