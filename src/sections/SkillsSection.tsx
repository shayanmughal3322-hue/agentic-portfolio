import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Brain, Code2, Sparkles, Wrench } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import type { Skill, SkillProficiency } from '../types/database';
import { SectionHeading } from '../components/SectionHeading';

const LEVEL_STYLES: Record<SkillProficiency, string> = {
  Learning:
    'border-violet-soft/35 bg-violet-soft/10 text-violet-700 dark:text-violet-soft',
  Practicing:
    'border-cyan-brand/35 bg-cyan-brand/10 text-cyan-700 dark:text-cyan-brand',
  'Working Knowledge':
    'border-gold/40 bg-gold/10 text-amber-800 dark:text-gold',
};

function getCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('program')) return Code2;
  if (lower.includes('artificial') || lower.includes('ai')) return Brain;
  if (lower.includes('learning')) return Sparkles;
  return Wrench;
}

export function SkillsSection() {
  const { data } = usePortfolioData();

  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const skill of data.skills) {
      const list = map.get(skill.category) ?? [];
      list.push(skill);
      map.set(skill.category, list);
    }
    return Array.from(map.entries());
  }, [data.skills]);

  return (
    <section
      id="skills"
      className="relative py-20 sm:py-24 bg-white dark:bg-navy-deep/60 border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Capabilities"
          title="Technical Skills"
          description="Honest progress levels without artificial percentages — clearly distinguishing what I am learning, practicing, and have working knowledge of."
        />

        {/* Legend */}
        <div className="mb-10 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
          {(['Learning', 'Practicing', 'Working Knowledge'] as SkillProficiency[]).map(
            (level) => (
              <span
                key={level}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${LEVEL_STYLES[level]}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {level}
              </span>
            )
          )}
        </div>

        {grouped.length === 0 ? (
          <div className="glass-card p-8 text-center text-sm text-ink/65 dark:text-cloud/65">
            Skills will appear here once added in the Admin Dashboard.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {grouped.map(([category, skills], idx) => {
              const Icon = getCategoryIcon(category);
              return (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="glass-card-hover p-6 sm:p-7"
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-cloud shadow-md">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-navy dark:text-cloud">
                        {category}
                      </h3>
                      <p className="text-xs text-ink/55 dark:text-cloud/55">
                        {skills.length} {skills.length === 1 ? 'skill' : 'skills'}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {skills.map((skill) => (
                      <li
                        key={skill.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-navy/10 bg-cloud/70 px-4 py-2.5 dark:border-white/10 dark:bg-navy/60"
                      >
                        <span className="text-sm font-medium text-navy dark:text-cloud">
                          {skill.name}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                            LEVEL_STYLES[skill.proficiency_level] ?? LEVEL_STYLES.Learning
                          }`}
                        >
                          {skill.proficiency_level}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
