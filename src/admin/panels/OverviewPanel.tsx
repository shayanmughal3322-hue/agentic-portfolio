import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Compass,
  FolderKanban,
  GraduationCap,
  Inbox,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { AdminTabId } from '../AdminLayout';
import { formatDateTime } from '../../utils/sanitize';
import type { ContactMessage } from '../../types/database';

interface OverviewStats {
  publishedProjects: number;
  draftProjects: number;
  totalSkills: number;
  totalEducation: number;
  totalMessages: number;
  unreadMessages: number;
  learningStages: number;
  completedStages: number;
}

export function OverviewPanel({ onNavigate }: { onNavigate: (tab: AdminTabId) => void }) {
  const [stats, setStats] = useState<OverviewStats>({
    publishedProjects: 0,
    draftProjects: 0,
    totalSkills: 0,
    totalEducation: 0,
    totalMessages: 0,
    unreadMessages: 0,
    learningStages: 0,
    completedStages: 0,
  });
  const [recentMessages, setRecentMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [
        pubProj,
        draftProj,
        skills,
        edu,
        allMsg,
        unreadMsg,
        learningNow,
        learningDone,
        recent,
      ] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('is_published', true),
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('is_published', false),
        supabase.from('skills').select('id', { count: 'exact', head: true }),
        supabase.from('education').select('id', { count: 'exact', head: true }),
        supabase.from('contact_messages').select('id', { count: 'exact', head: true }),
        supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'unread'),
        supabase.from('learning_journey').select('id', { count: 'exact', head: true }).eq('stage_status', 'Currently Learning'),
        supabase.from('learning_journey').select('id', { count: 'exact', head: true }).eq('stage_status', 'Completed'),
        supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      setStats({
        publishedProjects: pubProj.count ?? 0,
        draftProjects: draftProj.count ?? 0,
        totalSkills: skills.count ?? 0,
        totalEducation: edu.count ?? 0,
        totalMessages: allMsg.count ?? 0,
        unreadMessages: unreadMsg.count ?? 0,
        learningStages: learningNow.count ?? 0,
        completedStages: learningDone.count ?? 0,
      });
      setRecentMessages((recent.data as ContactMessage[] | null) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load database counts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const cards = [
    {
      label: 'Published Projects',
      value: stats.publishedProjects,
      sub: `${stats.draftProjects} draft`,
      icon: FolderKanban,
      tab: 'projects' as AdminTabId,
      accent: 'text-cyan-glow dark:text-cyan-brand bg-cyan-brand/10',
    },
    {
      label: 'Total Skills',
      value: stats.totalSkills,
      sub: 'Across categories',
      icon: Wrench,
      tab: 'skills' as AdminTabId,
      accent: 'text-royal dark:text-violet-soft bg-violet-soft/15',
    },
    {
      label: 'Contact Messages',
      value: stats.totalMessages,
      sub: `${stats.unreadMessages} unread`,
      icon: Inbox,
      tab: 'messages' as AdminTabId,
      accent: 'text-amber-700 dark:text-gold bg-gold/15',
    },
    {
      label: 'Currently Learning',
      value: stats.learningStages,
      sub: `${stats.completedStages} completed`,
      icon: Compass,
      tab: 'journey' as AdminTabId,
      accent: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/15',
    },
    {
      label: 'Education Records',
      value: stats.totalEducation,
      sub: 'Timeline items',
      icon: GraduationCap,
      tab: 'education' as AdminTabId,
      accent: 'text-royal dark:text-cyan-brand bg-royal/10 dark:bg-cyan-brand/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy dark:text-cloud">
            Live Database Overview
          </h2>
          <p className="text-xs text-ink/60 dark:text-cloud/60 mt-0.5">
            Every count below is queried live from your Supabase PostgreSQL tables.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={loading}
          className="btn-secondary py-2 text-xs"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Counts
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="glass-card-hover p-5 text-left group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-ink/35 group-hover:text-royal dark:text-cloud/35 dark:group-hover:text-cyan-brand transition-colors" />
              </div>
              <p className="mt-4 text-3xl font-bold text-navy dark:text-cloud">
                {loading ? '—' : card.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-navy/85 dark:text-cloud/85">
                {card.label}
              </p>
              <p className="text-xs text-ink/55 dark:text-cloud/55 mt-0.5">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Recent Messages */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-bold text-navy dark:text-cloud">Recent Contact Messages</h3>
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="text-xs font-semibold text-royal hover:underline dark:text-cyan-brand"
          >
            Open Inbox
          </button>
        </div>
        {recentMessages.length === 0 ? (
          <p className="text-sm text-ink/60 dark:text-cloud/60 py-6 text-center">
            No contact messages received yet.
          </p>
        ) : (
          <div className="divide-y divide-navy/10 dark:divide-white/10">
            {recentMessages.map((msg) => (
              <div key={msg.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {msg.status === 'unread' && (
                      <span className="h-2 w-2 rounded-full bg-cyan-brand shrink-0" />
                    )}
                    <p className="text-sm font-semibold text-navy dark:text-cloud truncate">
                      {msg.subject}
                    </p>
                  </div>
                  <p className="text-xs text-ink/60 dark:text-cloud/60 truncate">
                    From {msg.name} ({msg.email})
                  </p>
                </div>
                <span className="text-[11px] text-ink/50 dark:text-cloud/50 whitespace-nowrap">
                  {formatDateTime(msg.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
