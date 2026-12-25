import { useEffect } from 'react';
import { ArrowLeft, ExternalLink, FolderKanban, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { sanitizeHref, sanitizeImageSrc } from '../utils/sanitize';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SeoHead } from '../components/SeoHead';
import { SocialIcon } from '../components/SocialIcon';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = usePortfolioData();
  const project = data.projects.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col bg-cloud dark:bg-navy">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="glass-card max-w-md w-full p-8 text-center">
            <FolderKanban className="h-12 w-12 text-cyan-brand mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-navy dark:text-cloud">Project Not Found</h1>
            <p className="mt-2 text-sm text-ink/70 dark:text-cloud/70">
              This project does not exist or has not been published yet.
            </p>
            <Link to="/#projects" className="btn-primary mt-6">
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const safeImage = sanitizeImageSrc(project.image_url);
  const safeGithub = sanitizeHref(project.github_url);
  const safeDemo = sanitizeHref(project.live_demo_url);

  return (
    <div className="min-h-screen flex flex-col bg-cloud text-ink dark:bg-navy dark:text-cloud">
      <SeoHead
        title={`${project.title} — ${data.profile.brand_name}`}
        description={project.description}
        faviconUrl={data.settings.favicon_url}
        ogImageUrl={safeImage ?? data.settings.og_image_url}
      />
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/#projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-royal hover:text-cyan-glow dark:text-cyan-brand mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>

          <article className="glass-card overflow-hidden">
            <div className="relative h-64 sm:h-80 w-full bg-brand-gradient overflow-hidden">
              {safeImage ? (
                <img
                  src={safeImage}
                  alt={project.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center ai-grid-bg text-cloud/85">
                  <FolderKanban className="h-14 w-14 text-cyan-brand mb-2" />
                  <span className="text-xs uppercase tracking-widest text-cloud/75">
                    {project.category}
                  </span>
                </div>
              )}
            </div>

            <div className="p-7 sm:p-10">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="rounded-full bg-cyan-brand/15 border border-cyan-brand/35 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-brand">
                  {project.status}
                </span>
                <span className="rounded-full bg-royal/10 border border-royal/20 px-3 py-1 text-xs font-medium text-royal dark:bg-white/10 dark:border-white/15 dark:text-cloud/85">
                  {project.category}
                </span>
                {project.is_featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-gold">
                    <Star className="h-3 w-3 fill-current" />
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-navy dark:text-cloud">
                {project.title}
              </h1>

              <div className="mt-6 space-y-4 text-base text-ink/80 dark:text-cloud/80 leading-relaxed whitespace-pre-line">
                {project.full_description || project.description}
              </div>

              {project.tech_stack.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-royal/70 dark:text-cyan-brand/80 mb-3">
                    Technology Stack
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-royal/20 bg-royal/5 px-3 py-1.5 text-xs font-semibold text-royal dark:border-cyan-brand/25 dark:bg-cyan-brand/10 dark:text-cyan-brand"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(safeGithub || safeDemo) && (
                <div className="mt-8 flex flex-wrap gap-3 border-t border-navy/10 pt-6 dark:border-white/10">
                  {safeGithub && (
                    <a
                      href={safeGithub}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      <SocialIcon platform="github" className="h-4 w-4" />
                      GitHub Repository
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
                </div>
              )}
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
