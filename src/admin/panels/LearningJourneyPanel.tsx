import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import type { LearningStage, LearningStageStatus } from '../../types/database';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

const STATUSES: LearningStageStatus[] = ['Completed', 'Currently Learning', 'Planned'];

const EMPTY_STAGE: Omit<LearningStage, 'id'> = {
  title: '',
  description: '',
  stage_status: 'Planned',
  display_order: 0,
  is_published: true,
};

export function LearningJourneyPanel() {
  const { refresh } = usePortfolioData();
  const { showToast } = useToast();

  const [stages, setStages] = useState<LearningStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<LearningStage, 'id'>>(EMPTY_STAGE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LearningStage | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('learning_journey')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) showToast(error.message, 'error');
    else setStages((data as LearningStage[]) ?? []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const startNew = () => {
    setEditingId(null);
    setDraft({ ...EMPTY_STAGE, display_order: stages.length + 1 });
    setShowForm(true);
  };

  const startEdit = (stage: LearningStage) => {
    setEditingId(stage.id);
    setDraft({
      title: stage.title,
      description: stage.description ?? '',
      stage_status: stage.stage_status,
      display_order: stage.display_order,
      is_published: stage.is_published,
    });
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    try {
      const payload = {
        ...draft,
        title: draft.title.trim(),
        description: draft.description.trim(),
      };
      const { error } = editingId
        ? await supabase.from('learning_journey').update(payload).eq('id', editingId)
        : await supabase.from('learning_journey').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      setShowForm(false);
      await load();
      await refresh();
      showToast(editingId ? 'Stage updated!' : 'Stage added!', 'success');
    } finally {
      setSaving(false);
    }
  };

  const quickStatusChange = async (stage: LearningStage, nextStatus: LearningStageStatus) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('learning_journey')
      .update({ stage_status: nextStatus })
      .eq('id', stage.id);
    if (error) showToast(error.message, 'error');
    else {
      await load();
      await refresh();
      showToast(`"${stage.title}" marked as ${nextStatus}.`, 'success');
    }
  };

  const moveStage = async (idx: number, direction: -1 | 1) => {
    if (!supabase) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= stages.length) return;
    const a = stages[idx];
    const b = stages[swapIdx];
    await Promise.all([
      supabase.from('learning_journey').update({ display_order: b.display_order }).eq('id', a.id),
      supabase.from('learning_journey').update({ display_order: a.display_order }).eq('id', b.id),
    ]);
    await load();
    await refresh();
  };

  const handleDelete = async () => {
    if (!supabase || !deleteTarget) return;
    const { error } = await supabase.from('learning_journey').delete().eq('id', deleteTarget.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast('Stage deleted.', 'success');
      setDeleteTarget(null);
      await load();
      await refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/70 dark:text-cloud/70">
          Update your AI engineering roadmap progress anytime.
        </p>
        <button type="button" onClick={startNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Stage
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-navy dark:text-cloud">
              {editingId ? 'Edit Stage' : 'New Learning Stage'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Stage Title *</label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Progress Status *</label>
              <select
                value={draft.stage_status}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, stage_status: e.target.value as LearningStageStatus }))
                }
                className="input-field"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label-field">Description (optional)</label>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              className="input-field resize-y"
            />
          </div>
          <div className="flex gap-2.5">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Stage'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-ink/60 dark:text-cloud/60">
          Loading roadmap...
        </div>
      ) : (
        <div className="space-y-2.5">
          {stages.map((stage, idx) => (
            <div
              key={stage.id}
              className="glass-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-xs font-bold text-royal dark:bg-white/10 dark:text-cyan-brand">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm font-bold text-navy dark:text-cloud truncate">
                  {stage.title}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={stage.stage_status}
                  onChange={(e) =>
                    void quickStatusChange(stage, e.target.value as LearningStageStatus)
                  }
                  className="rounded-lg border border-navy/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy dark:border-white/15 dark:bg-navy-deep dark:text-cloud"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void moveStage(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-navy/15 p-1.5 disabled:opacity-35 dark:border-white/15"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void moveStage(idx, 1)}
                  disabled={idx === stages.length - 1}
                  className="rounded-lg border border-navy/15 p-1.5 disabled:opacity-35 dark:border-white/15"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(stage)}
                  className="rounded-lg border border-navy/15 p-1.5 dark:border-white/15"
                  aria-label="Edit stage"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(stage)}
                  className="rounded-lg border border-rose-500/30 p-1.5 text-rose-500 hover:bg-rose-500/10"
                  aria-label="Delete stage"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Learning Stage?"
        message={`Remove "${deleteTarget?.title}" from your learning journey?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
