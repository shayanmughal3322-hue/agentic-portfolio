import { useState, type ReactNode } from 'react';
import {
  Compass,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Share2,
  Shield,
  Sparkles,
  Sun,
  User,
  Wrench,
  X,
  FileText,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { BrandLogo } from '../components/BrandLogo';
import { cn } from '../utils/cn';

export type AdminTabId =
  | 'overview'
  | 'profile'
  | 'hero'
  | 'about'
  | 'education'
  | 'skills'
  | 'projects'
  | 'journey'
  | 'social'
  | 'messages'
  | 'media'
  | 'settings'
  | 'security';

export const ADMIN_MENU: Array<{ id: AdminTabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile Management', icon: User },
  { id: 'hero', label: 'Hero Section', icon: Sparkles },
  { id: 'about', label: 'About Section', icon: FileText },
  { id: 'education', label: 'Education Management', icon: GraduationCap },
  { id: 'skills', label: 'Skills Management', icon: Wrench },
  { id: 'projects', label: 'Projects Management', icon: FolderKanban },
  { id: 'journey', label: 'Learning Journey', icon: Compass },
  { id: 'social', label: 'Social Media Management', icon: Share2 },
  { id: 'messages', label: 'Contact Messages', icon: Inbox },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'security', label: 'Security Settings', icon: Shield },
];

interface AdminLayoutProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  unreadCount?: number;
  children: ReactNode;
}

export function AdminLayout({
  activeTab,
  onSelectTab,
  unreadCount = 0,
  children,
}: AdminLayoutProps) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeItem = ADMIN_MENU.find((m) => m.id === activeTab);

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <BrandLogo className="[&_span]:text-cloud [&_span:nth-child(2)]:text-cloud/55" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden rounded-lg p-1.5 text-cloud/60 hover:text-cloud"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {ADMIN_MENU.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                setSidebarOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[13px] font-medium transition-all',
                active
                  ? 'bg-cyan-brand text-navy shadow-cyan-soft'
                  : 'text-cloud/75 hover:bg-white/10 hover:text-cloud'
              )}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'messages' && unreadCount > 0 && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    active ? 'bg-navy text-cyan-brand' : 'bg-cyan-brand text-navy'
                  )}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <div className="rounded-xl bg-white/5 px-3 py-2 text-[11px] text-cloud/70 truncate">
          <p className="font-semibold text-cyan-brand">Authorized Admin</p>
          <p className="truncate mt-0.5">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-cloud text-ink dark:bg-navy-deep dark:text-cloud">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-navy border-r border-cyan-brand/15 sticky top-0 h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-deep/75 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-navy h-full shadow-2xl border-r border-cyan-brand/20">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-navy/10 bg-white/85 px-4 sm:px-6 backdrop-blur-md dark:border-white/10 dark:bg-navy/85">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard sidebar"
              className="lg:hidden rounded-xl border border-navy/15 p-2 text-navy dark:border-white/15 dark:text-cloud"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-navy dark:text-cloud truncate">
                {activeItem?.label ?? 'Dashboard'}
              </h1>
              <p className="hidden sm:block text-[11px] text-ink/55 dark:text-cloud/55">
                SHANO NEXORA AI — Private Admin Control Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-navy/15 px-3 py-1.5 text-xs font-semibold text-navy hover:border-royal dark:border-white/15 dark:text-cloud dark:hover:border-cyan-brand transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Public Site</span>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-navy/15 text-navy dark:border-white/15 dark:text-cyan-brand"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
