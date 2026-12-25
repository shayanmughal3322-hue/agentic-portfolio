import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { sanitizeHref } from '../utils/sanitize';
import { SectionHeading } from '../components/SectionHeading';
import { SocialIcon } from '../components/SocialIcon';

export function SocialSection() {
  const { data } = usePortfolioData();

  const visibleLinks = data.socialLinks.filter(
    (item) => item.is_enabled && Boolean(sanitizeHref(item.url))
  );

  // When no valid social URLs are configured yet, hide the icon cards rather than inventing URLs.
  if (visibleLinks.length === 0) {
    return (
      <section className="py-14 bg-white dark:bg-navy-deep/60 border-t border-navy/5 dark:border-white/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <SectionHeading
            eyebrow="Social Channels"
            title="Connect on Social Media"
            description={`Official social profiles for ${data.profile.brand_name} are being configured and will appear here automatically once added in the Admin Dashboard.`}
          />
        </div>
      </section>
    );
  }

  return (
    <section
      id="social"
      className="py-16 sm:py-20 bg-white dark:bg-navy-deep/60 border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Social Channels"
          title="Connect on Social Media"
          description={`Follow ${data.profile.brand_name} across official channels.`}
        />

        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {visibleLinks.map((social, idx) => {
            const href = sanitizeHref(social.url);
            if (!href) return null;
            return (
              <motion.a
                key={social.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="glass-card-hover group flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal/10 text-royal group-hover:bg-cyan-brand group-hover:text-navy dark:bg-cyan-brand/15 dark:text-cyan-brand transition-colors">
                    <SocialIcon platform={social.platform} className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-navy dark:text-cloud">
                    {social.label}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink/45 group-hover:text-royal dark:text-cloud/45 dark:group-hover:text-cyan-brand transition-colors" />
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
