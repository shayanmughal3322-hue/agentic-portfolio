import { Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { sanitizeHref } from '../utils/sanitize';
import { BrandLogo } from './BrandLogo';
import { SocialIcon } from './SocialIcon';

const FOOTER_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Learning Journey' },
  { id: 'vision', label: 'Vision' },
  { id: 'contact', label: 'Contact' },
];

export function Footer() {
  const { data } = usePortfolioData();
  const { profile, settings, socialLinks } = data;
  const year = new Date().getFullYear();

  const activeSocials = socialLinks.filter(
    (item) => item.is_enabled && Boolean(sanitizeHref(item.url))
  );

  return (
    <footer className="relative border-t border-navy/10 bg-navy text-cloud dark:border-cyan-brand/15 dark:bg-navy-deep">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand column */}
          <div>
            <Link to="/" className="inline-block">
              <div className="brightness-110">
                <BrandLogo
                  logoUrl={settings.logo_url}
                  brandName={profile.brand_name}
                  className="[&_span]:text-cloud [&_span:nth-child(2)]:text-cloud/60"
                />
              </div>
            </Link>
            <p className="mt-4 text-sm text-cloud/75 font-medium">
              {settings.footer_text || profile.tagline}
            </p>
            <p className="mt-2 text-xs text-cloud/55 leading-relaxed max-w-xs">
              {settings.footer_credit || `Designed and developed by ${profile.full_name}.`}
            </p>
          </div>

          {/* Navigation column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-brand">
              Navigation
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-cloud/70">
              {FOOTER_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`/#${item.id}`}
                    className="hover:text-cyan-brand transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect column */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-brand">
              Connect
            </h3>
            <a
              href={`mailto:${profile.email}`}
              className="mt-4 inline-flex items-center gap-2 text-sm text-cloud/80 hover:text-cyan-brand transition-colors break-all"
            >
              <Mail className="h-4 w-4 shrink-0 text-cyan-brand" />
              {profile.email}
            </a>

            {activeSocials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {activeSocials.map((social) => {
                  const href = sanitizeHref(social.url);
                  if (!href) return null;
                  return (
                    <a
                      key={social.id}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-cloud/80 transition-all hover:border-cyan-brand/50 hover:text-cyan-brand hover:bg-cyan-brand/10"
                    >
                      <SocialIcon platform={social.platform} className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-cloud/55">
          <p>
            © {year} {profile.brand_name}. All rights reserved.
          </p>
          <p>{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
