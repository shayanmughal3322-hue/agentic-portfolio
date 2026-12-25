import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import type { LearningStageStatus } from '../types/database';
import { SectionHeading } from '../components/SectionHeading';

const STATUS_META: Record<
  LearningStageStatus,
  { badge: string; icon: typeof CheckCircle2; dot: string }
> = {
  Completed: {
    badge: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    icon: CheckCircle2,
    dot: 'bg-emerald-500',
  },
  'Currently Learning': {
    badge: 'border-cyan-brand/40 bg-cyan-brand/10 text-cyan-700 dark:text-cyan-brand',
    icon: Loader2,
    dot: 'bg-cyan-brand',
  },
  Planned: {
    badge: 'border-royal/25 bg-royal/5 text-royal/80 dark:border-white/20 dark:bg-white/5 dark:text-cloud/70',
    icon: Clock,
    dot: 'bg-royal/40 dark:bg-cloud/40',
  },
};

export function LearningJourneySection() {
  const { data } = usePortfolioData();
  const stages = data.learningJourney;

  const completedCount = stages.filter((s) => s.stage_status === 'Completed').length;
  const learningCount = stages.filter((s) => s.stage_status === 'Currently Learning').length;
  const plannedCount = stages.filter((s) => s.stage_status === 'Planned').length;

  return (
    <section
      id="journey"
      className="relative py-20 sm:py-24 bg-white dark:bg-navy-deep/60 border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Roadmap"
          title="My AI Engineering Journey"
          description="A transparent roadmap tracking my step-by-step progression from Python fundamentals to advanced AI engineering. Updated live from the Admin Dashboard."
        />

        {/* Real status summary counts */}
        {stages.length > 0 && (
          <div className="mb-10 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 ${STATUS_META.Completed.badge}`}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed: {completedCount}
            </span>
            <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 ${STATUS_META['Currently Learning'].badge}`}>
              <Loader2 className="h-3.5 w-3.5" />
              Currently Learning: {learningCount}
            </span>
            <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 ${STATUS_META.Planned.badge}`}>
              <Clock className="h-3.5 w-3.5" />
              Planned: {plannedCount}
            </span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stages.map((stage, idx) => {
            const meta = STATUS_META[stage.stage_status] ?? STATUS_META.Planned;
            const Icon = meta.icon;
            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.03, 0.3) }}
                className="glass-card-hover p-5 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-xs font-bold text-royal dark:bg-white/10 dark:text-cyan-brand">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.badge}`}
                  >
                    <Icon
                      className={`h-3 w-3 ${
                        stage.stage_status === 'Currently Learning' ? 'animate-spin' : ''
                      }`}
                    />
                    {stage.stage_status}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-navy dark:text-cloud">
                  {stage.title}
                </h3>

                {stage.description && (
                  <p className="mt-2 text-xs text-ink/70 dark:text-cloud/70 leading-relaxed">
                    {stage.description}
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
