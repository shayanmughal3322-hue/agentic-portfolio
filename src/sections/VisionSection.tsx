import { motion } from 'framer-motion';
import { Compass, Rocket, Target } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';

export function VisionSection() {
  const { data } = usePortfolioData();
  const { profile } = data;

  const paragraphs = profile.vision_description
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="vision"
      className="relative py-20 sm:py-24 bg-cloud dark:bg-navy border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-3xl bg-brand-gradient p-8 sm:p-12 lg:p-14 text-cloud shadow-2xl"
        >
          <div className="pointer-events-none absolute inset-0 ai-grid-bg opacity-35" />
          <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-cyan-brand/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-violet-soft/20 blur-3xl" />

          <div className="relative z-10 grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold text-cyan-brand backdrop-blur-sm">
                <Rocket className="h-3.5 w-3.5 text-gold" />
                Goals & Vision
              </span>
              <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-cloud">
                {profile.vision_heading}
              </h2>
              <div className="mt-5 space-y-4 text-sm sm:text-base text-cloud/85 leading-relaxed">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {profile.mission && (
                <div className="rounded-2xl border border-white/15 bg-navy-deep/45 p-5 backdrop-blur-md">
                  <div className="flex items-center gap-2.5 text-cyan-brand">
                    <Target className="h-5 w-5" />
                    <h3 className="text-sm font-bold uppercase tracking-wider">Mission</h3>
                  </div>
                  <p className="mt-2.5 text-sm text-cloud/85 leading-relaxed">
                    {profile.mission}
                  </p>
                </div>
              )}

              {profile.vision && (
                <div className="rounded-2xl border border-white/15 bg-navy-deep/45 p-5 backdrop-blur-md">
                  <div className="flex items-center gap-2.5 text-gold">
                    <Compass className="h-5 w-5" />
                    <h3 className="text-sm font-bold uppercase tracking-wider">Vision</h3>
                  </div>
                  <p className="mt-2.5 text-sm text-cloud/85 leading-relaxed">
                    {profile.vision}
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
