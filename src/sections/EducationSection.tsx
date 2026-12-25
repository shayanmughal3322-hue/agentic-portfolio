import { motion } from 'framer-motion';
import { Calendar, GraduationCap, School } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { SectionHeading } from '../components/SectionHeading';

export function EducationSection() {
  const { data } = usePortfolioData();
  const { education } = data;

  return (
    <section
      id="education"
      className="relative py-20 sm:py-24 bg-cloud dark:bg-navy border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Academic Background"
          title="Education"
          description="My formal academic foundation in Computer Science and technology."
        />

        {education.length === 0 ? (
          <div className="glass-card p-8 text-center text-sm text-ink/65 dark:text-cloud/65">
            Education details will appear here once published from the Admin Dashboard.
          </div>
        ) : (
          <div className="relative space-y-6 before:absolute before:left-[19px] before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-cyan-brand before:via-royal/40 before:to-transparent">
            {education.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative pl-12 sm:pl-14"
              >
                <div className="absolute left-0 top-5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-cyan-brand bg-navy text-cyan-brand shadow-cyan-soft">
                  {idx === 0 ? (
                    <GraduationCap className="h-5 w-5" />
                  ) : (
                    <School className="h-4 w-4" />
                  )}
                </div>

                <div className="glass-card-hover p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-navy dark:text-cloud">
                        {item.degree}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-royal dark:text-cyan-brand">
                        {item.institution}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status.toLowerCase().includes('studying')
                          ? 'bg-cyan-brand/15 text-cyan-glow dark:text-cyan-brand border border-cyan-brand/30'
                          : 'bg-royal/10 text-royal dark:bg-white/10 dark:text-cloud/85 border border-royal/20 dark:border-white/15'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {(item.semester || item.expected_completion) && (
                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-ink/70 dark:text-cloud/70">
                      {item.semester && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                          {item.semester}
                        </span>
                      )}
                      {item.expected_completion && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-royal dark:text-cyan-brand" />
                          Expected Completion: {item.expected_completion}
                        </span>
                      )}
                    </div>
                  )}

                  {item.description && (
                    <p className="mt-3 text-sm text-ink/75 dark:text-cloud/75 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
