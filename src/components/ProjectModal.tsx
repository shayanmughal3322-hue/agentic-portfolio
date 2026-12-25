import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, FolderKanban, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../types/database';
import { sanitizeHref, sanitizeImageSrc } from '../utils/sanitize';
import { SocialIcon } from './SocialIcon';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const safeImage = sanitizeImageSrc(project?.image_url);
  const safeGithub = sanitizeHref(project?.github_url);
  const safeDemo = sanitizeHref(project?.live_demo_url);

  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-navy-deep/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-navy/15 bg-white shadow-2xl dark:border-cyan-brand/25 dark:bg-navy"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-navy/70 text-cloud backdrop-blur-sm hover:bg-navy transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-brand-gradient">
              {safeImage ? (
                <img
                  src={safeImage}
                  alt={project.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-cloud/85 ai-grid-bg">
                  <FolderKanban className="h-12 w-12 text-cyan-brand/80 mb-2" />
                  <span className="text-xs font-medium tracking-wide text-cloud/70">
                    {project.category}
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy/85 to-transparent" />
              <div className="absolute bottom-4 left-6 flex flex-wrap gap-2">
                <span className="rounded-full bg-cyan-brand/90 px-3 py-1 text-xs font-semibold text-navy">
                  {project.status}
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-cloud backdrop-blur-sm">
                  {project.category}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h3 id="project-modal-title" className="text-2xl font-bold text-navy dark:text-cloud">
                {project.title}
              </h3>

              <div className="mt-4 space-y-3 text-sm sm:text-base text-ink/75 dark:text-cloud/80 leading-relaxed whitespace-pre-line">
                {project.full_description || project.description}
              </div>

              {project.tech_stack.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-royal/70 dark:text-cyan-brand/80 mb-2.5">
                    Technologies
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-royal/20 bg-royal/5 px-3 py-1 text-xs font-medium text-royal dark:border-cyan-brand/25 dark:bg-cyan-brand/10 dark:text-cyan-brand"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-navy/10 pt-5 dark:border-white/10">
                {safeGithub && (
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <SocialIcon platform="github" className="h-4 w-4" />
                    View Repository
                  </a>
                )}
                {safeDemo && (
                  <a
                    href={safeDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Live Demo
                  </a>
                )}
                <Link
                  to={`/projects/${project.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-cyan-glow dark:text-cyan-brand dark:hover:text-cloud transition-colors ml-auto"
                >
                  Open full page
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
