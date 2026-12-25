import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { useActiveSection } from '../hooks/useActiveSection';
import { BrandLogo } from './BrandLogo';
import { cn } from '../utils/cn';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Learning Journey' },
  { id: 'vision', label: 'Vision' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { data } = usePortfolioData();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const activeSection = useActiveSection(NAV_ITEMS.map((item) => item.id));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    if (isHome) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'border-b border-navy/10 bg-cloud/85 backdrop-blur-lg shadow-sm dark:border-cyan-brand/15 dark:bg-navy/85'
          : 'border-b border-transparent bg-cloud/60 backdrop-blur-md dark:bg-navy/50'
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => handleNavClick('home')}
          className="shrink-0 focus-visible:outline-cyan-brand"
          aria-label={`${data.profile.brand_name} home`}
        >
          <BrandLogo
            logoUrl={data.settings.logo_url}
            brandName={data.profile.brand_name}
          />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = isHome && activeSection === item.id;
            return isHome ? (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={cn(
                  'relative rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'text-royal dark:text-cyan-brand'
                    : 'text-ink/75 hover:text-navy dark:text-cloud/75 dark:hover:text-cloud'
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-royal dark:bg-cyan-brand"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </a>
            ) : (
              <Link
                key={item.id}
                to={`/#${item.id}`}
                className="rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap text-ink/75 hover:text-navy dark:text-cloud/75 dark:hover:text-cloud transition-colors"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-navy/15 bg-white/70 text-navy transition-colors hover:border-royal/40 dark:border-cyan-brand/25 dark:bg-navy-soft/70 dark:text-cyan-brand dark:hover:border-cyan-brand/60"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-navy/15 bg-white/70 text-navy dark:border-cyan-brand/25 dark:bg-navy-soft/70 dark:text-cloud"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            aria-label="Mobile navigation"
            className="lg:hidden overflow-hidden border-t border-navy/10 bg-cloud/95 backdrop-blur-lg dark:border-cyan-brand/15 dark:bg-navy/95"
          >
            <div className="mx-auto max-w-7xl space-y-1 px-4 py-4">
              {NAV_ITEMS.map((item) => {
                const isActive = isHome && activeSection === item.id;
                return isHome ? (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={cn(
                      'block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-royal/10 text-royal dark:bg-cyan-brand/15 dark:text-cyan-brand'
                        : 'text-ink/80 hover:bg-navy/5 dark:text-cloud/80 dark:hover:bg-white/5'
                    )}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.id}
                    to={`/#${item.id}`}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-navy/5 dark:text-cloud/80 dark:hover:bg-white/5"
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
