import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5 }}
      className={align === 'center' ? 'text-center max-w-2xl mx-auto mb-12' : 'max-w-2xl mb-10'}
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-royal/20 bg-royal/5 px-3.5 py-1 text-xs font-semibold text-royal dark:border-cyan-brand/25 dark:bg-cyan-brand/10 dark:text-cyan-brand">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-glow dark:bg-cyan-brand" />
        {eyebrow}
      </span>
      <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-navy dark:text-cloud">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm sm:text-base text-ink/70 dark:text-cloud/70 leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
}
