import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import type { SocialLink } from '../../types/database';
import { validateOptionalUrl } from '../../utils/validation';
import { sanitizeHref } from '../../utils/sanitize';
import { SocialIcon } from '../../components/SocialIcon';
import { useToast } from '../../components/Toast';

export function SocialMediaPanel() {
  const { refresh } = usePortfolioData();
  const { showToast } = useToast();

  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('social_links')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) showToast(error.message, 'error');
    else setLinks((data as SocialLink[]) ?? []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateLocal = (id: string, patch: Partial<SocialLink>) => {
    setLinks((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleSave = async (item: SocialLink) => {
    if (!supabase) return;
    const err = validateOptionalUrl(item.url, `${item.label} URL`);
    if (err) {
      showToast(err, 'error');
      return;
    }

    setSavingId(item.id);
    try {
      const { error } = await supabase
        .from('social_links')
        .update({
          url: item.url.trim(),
          is_enabled: item.is_enabled,
          display_order: item.display_order,
        })
        .eq('id', item.id);

      if (error) {
        showToast(error.message, 'error');
        return;
      }
      await refresh();
      showToast(`${item.label} settings saved!`, 'success');
    } finally {
      setSavingId(null);
    }
  };

  const move = async (idx: number, direction: -1 | 1) => {
    if (!supabase) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= links.length) return;
    const a = links[idx];
    const b = links[swapIdx];
    await Promise.all([
      supabase.from('social_links').update({ display_order: b.display_order }).eq('id', a.id),
      supabase.from('social_links').update({ display_order: a.display_order }).eq('id', b.id),
    ]);
    await load();
    await refresh();
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink/70 dark:text-cloud/70">
        Social icons stay hidden on the public website until a valid <code>https://</code> URL is saved and the platform is enabled.
      </p>

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-ink/60 dark:text-cloud/60">
          Loading social links...
        </div>
      ) : (
        links.map((item, idx) => {
          const previewHref = sanitizeHref(item.url);
          return (
            <div key={item.id} className="glass-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal/10 text-royal dark:bg-cyan-brand/15 dark:text-cyan-brand">
                    <SocialIcon platform={item.platform} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-navy dark:text-cloud">{item.label}</h3>
                    <p className="text-[11px] text-ink/55 dark:text-cloud/55">
                      {item.is_enabled && previewHref ? 'Visible publicly' : 'Hidden on public site'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy dark:text-cloud cursor-pointer mr-2">
                    <input
                      type="checkbox"
                      checked={item.is_enabled}
                      onChange={(e) => updateLocal(item.id, { is_enabled: e.target.checked })}
                      className="accent-cyan-brand"
                    />
                    Enabled
                  </label>
                  <button
                    type="button"
                    onClick={() => void move(idx, -1)}
                    disabled={idx === 0}
                    className="rounded-lg border border-navy/15 p-1.5 disabled:opacity-35 dark:border-white/15"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void move(idx, 1)}
                    disabled={idx === links.length - 1}
                    className="rounded-lg border border-navy/15 p-1.5 disabled:opacity-35 dark:border-white/15"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="url"
                  value={item.url}
                  onChange={(e) => updateLocal(item.id, { url: e.target.value })}
                  placeholder={`https://${item.platform}.com/shanonexoraai`}
                  className="input-field flex-1"
                />
                {previewHref && (
                  <a
                    href={previewHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary py-2 px-3.5"
                    aria-label={`Preview ${item.label} link`}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Preview
                  </a>
                )}
                <button
                  type="button"
                  disabled={savingId === item.id}
                  onClick={() => void handleSave(item)}
                  className="btn-primary py-2 px-4"
                >
                  <Save className="h-4 w-4" />
                  {savingId === item.id ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
