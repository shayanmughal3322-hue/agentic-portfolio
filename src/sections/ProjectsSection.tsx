import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, FolderKanban, Star } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import type { Project } from '../types/database';
import { sanitizeHref, sanitizeImageSrc } from '../utils/sanitize';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectModal } from '../components/ProjectModal';
import { SocialIcon } from '../components/SocialIcon';

export function ProjectsSection() {
  const { data } = usePortfolioData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(data.projects.map((p) => p.category))).filter(Boolean);
    return ['All', ...unique];
  }, [data.projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return data.projects;
    return data.projects.filter((p) => p.category === selectedCategory);
  }, [data.projects, selectedCategory]);

  return (
    <section
      id="projects"
      className="relative py-20 sm:py-24 bg-cloud dark:bg-navy border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Portfolio"
          title="Featured Projects"
          description="Real projects currently maintained, in development, or being explored as part of my AI engineering journey."
        />

        {/* Category Filter */}
        {categories.length > 2 && (
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-navy text-cloud shadow-md dark:bg-cyan-brand dark:text-navy'
                      : 'border border-navy/15 bg-white/70 text-ink/75 hover:border-royal/40 dark:border-white/15 dark:bg-navy-soft/60 dark:text-cloud/75 dark:hover:border-cyan-brand/45'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {filteredProjects.length === 0 ? (
          <div className="glass-card p-10 text-center text-sm text-ink/65 dark:text-cloud/65">
            No published projects match this category yet.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, idx) => {
              const safeImage = sanitizeImageSrc(project.image_url);
              const safeGithub = sanitizeHref(project.github_url);
              const safeDemo = sanitizeHref(project.live_demo_url);

              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="glass-card-hover group flex flex-col overflow-hidden"
                >
                  {/* Visual header */}
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="relative h-44 w-full overflow-hidden bg-brand-gradient text-left"
                    aria-label={`View details for ${project.title}`}
                  >
                    {safeImage ? (
                      <img
                        src={safeImage}
                        alt={project.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center ai-grid-bg text-cloud/85">
                        <FolderKanban className="h-10 w-10 text-cyan-brand transition-transform duration-300 group-hover:scale-110" />
                        <span className="mt-2 text-[11px] font-semibold tracking-wider uppercase text-cloud/70">
                          {project.category}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-navy/80 to-transparent" />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {project.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold/95 px-2.5 py-0.5 text-[11px] font-bold text-navy">
                          <Star className="h-3 w-3 fill-navy" />
                          Featured
                        </span>
                      )}
                    </div>
                    <span className="absolute bottom-3 left-3 rounded-full bg-navy/80 px-2.5 py-0.5 text-[11px] font-medium text-cyan-brand backdrop-blur-sm border border-cyan-brand/30">
                      {project.status}
                    </span>
                  </button>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-royal/70 dark:text-cyan-brand/75">
                      {project.category}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-navy dark:text-cloud leading-snug">
                      {project.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-ink/70 dark:text-cloud/70 leading-relaxed flex-1">
                      {project.description}
                    </p>

                    {project.tech_stack.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.tech_stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-royal/15 bg-royal/5 px-2 py-0.5 text-[11px] font-medium text-royal dark:border-cyan-brand/20 dark:bg-cyan-brand/10 dark:text-cyan-brand"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-navy/10 pt-4 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:text-cyan-glow dark:text-cyan-brand dark:hover:text-cloud transition-colors"
                      >
                        View Details
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      <div className="flex items-center gap-2">
                        {safeGithub && (
                          <a
                            href={safeGithub}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} GitHub repository`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-navy/15 text-navy/80 hover:border-royal hover:text-royal dark:border-white/15 dark:text-cloud/80 dark:hover:border-cyan-brand dark:hover:text-cyan-brand transition-colors"
                          >
                            <SocialIcon platform="github" className="h-4 w-4" />
                          </a>
                        )}
                        {safeDemo && (
                          <a
                            href={safeDemo}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} live demo`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-navy/15 text-navy/80 hover:border-royal hover:text-royal dark:border-white/15 dark:text-cloud/80 dark:hover:border-cyan-brand dark:hover:text-cyan-brand transition-colors"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
