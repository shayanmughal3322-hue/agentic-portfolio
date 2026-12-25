import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import type { Education } from '../../types/database';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

const EMPTY_EDU: Omit<Education, 'id'> = {
  degree: '',
  institution: '',
  semester: '',
  expected_completion: '',
  status: 'Currently Studying',
  description: '',
  display_order: 0,
  is_published: true,
};

export function EducationPanel() {
  const { refresh } = usePortfolioData();
  const { showToast } = useToast();

  const [items, setItems] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<Education, 'id'>>(EMPTY_EDU);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) showToast(error.message, 'error');
    else setItems((data as Education[]) ?? []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const startNew = () => {
    setEditingId(null);
    setDraft({ ...EMPTY_EDU, display_order: items.length + 1 });
    setShowForm(true);
  };

  const startEdit = (item: Education) => {
    setEditingId(item.id);
    setDraft({
      degree: item.degree,
      institution: item.institution,
      semester: item.semester ?? '',
      expected_completion: item.expected_completion ?? '',
      status: item.status,
      description: item.description ?? '',
      display_order: item.display_order,
      is_published: item.is_published,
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
        degree: draft.degree.trim(),
        institution: draft.institution.trim(),
        semester: draft.semester.trim(),
        expected_completion: draft.expected_completion.trim(),
        status: draft.status.trim(),
        description: draft.description.trim(),
      };
      const { error } = editingId
        ? await supabase.from('education').update(payload).eq('id', editingId)
        : await supabase.from('education').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      setShowForm(false);
      await load();
      await refresh();
      showToast(editingId ? 'Education record updated!' : 'Education record added!', 'success');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!supabase || !deleteTarget) return;
    const { error } = await supabase.from('education').delete().eq('id', deleteTarget.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast('Education record deleted.', 'success');
      setDeleteTarget(null);
      await load();
      await refresh();
    }
  };

  const togglePublish = async (item: Education) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('education')
      .update({ is_published: !item.is_published })
      .eq('id', item.id);
    if (error) showToast(error.message, 'error');
    else {
      await load();
      await refresh();
    }
  };

  const moveItem = async (idx: number, direction: -1 | 1) => {
    if (!supabase) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const a = items[idx];
    const b = items[swapIdx];
    await Promise.all([
      supabase.from('education').update({ display_order: b.display_order }).eq('id', a.id),
      supabase.from('education').update({ display_order: a.display_order }).eq('id', b.id),
    ]);
    await load();
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/70 dark:text-cloud/70">
          Add, edit, reorder, or hide education records shown on your timeline.
        </p>
        <button type="button" onClick={startNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Education
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-navy dark:text-cloud">
              {editingId ? 'Edit Education Record' : 'New Education Record'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-ink/50 hover:text-ink dark:text-cloud/50 dark:hover:text-cloud">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Degree / Qualification *</label>
              <input
                type="text"
                required
                value={draft.degree}
                onChange={(e) => setDraft((d) => ({ ...d, degree: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Institution *</label>
              <input
                type="text"
                required
                value={draft.institution}
                onChange={(e) => setDraft((d) => ({ ...d, institution: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Semester (optional)</label>
              <input
                type="text"
                value={draft.semester}
                onChange={(e) => setDraft((d) => ({ ...d, semester: e.target.value }))}
                placeholder="e.g., 7th Semester"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Expected Completion Year</label>
              <input
                type="text"
                value={draft.expected_completion}
                onChange={(e) => setDraft((d) => ({ ...d, expected_completion: e.target.value }))}
                placeholder="e.g., 2027"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Completion Status *</label>
              <input
                type="text"
                required
                value={draft.status}
                onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
                placeholder="Currently Studying / Completed"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Display Order</label>
              <input
                type="number"
                value={draft.display_order}
                onChange={(e) => setDraft((d) => ({ ...d, display_order: Number(e.target.value) }))}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Notes / Description (optional)</label>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              className="input-field resize-y"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-navy dark:text-cloud cursor-pointer">
            <input
              type="checkbox"
              checked={draft.is_published}
              onChange={(e) => setDraft((d) => ({ ...d, is_published: e.target.checked }))}
              className="rounded border-royal/40 accent-cyan-brand"
            />
            Visible on public portfolio
          </label>
          <div className="flex gap-2.5 pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Record'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-ink/60 dark:text-cloud/60">
          Loading education records...
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="glass-card p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-navy dark:text-cloud">{item.degree}</h4>
                  <span className="rounded-full bg-royal/10 px-2.5 py-0.5 text-[11px] font-semibold text-royal dark:bg-cyan-brand/15 dark:text-cyan-brand">
                    {item.status}
                  </span>
                  {!item.is_published && (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-gold">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink/70 dark:text-cloud/70 mt-0.5">
                  {item.institution}
                  {item.semester ? ` · ${item.semester}` : ''}
                  {item.expected_completion ? ` · Expected ${item.expected_completion}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void moveItem(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="rounded-lg border border-navy/15 p-2 hover:border-royal disabled:opacity-35 dark:border-white/15 dark:hover:border-cyan-brand"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void moveItem(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label="Move down"
                  className="rounded-lg border border-navy/15 p-2 hover:border-royal disabled:opacity-35 dark:border-white/15 dark:hover:border-cyan-brand"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void togglePublish(item)}
                  aria-label={item.is_published ? 'Hide' : 'Publish'}
                  className="rounded-lg border border-navy/15 p-2 hover:border-royal dark:border-white/15 dark:hover:border-cyan-brand"
                >
                  {item.is_published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label="Edit education"
                  className="rounded-lg border border-navy/15 p-2 hover:border-royal dark:border-white/15 dark:hover:border-cyan-brand"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label="Delete education"
                  className="rounded-lg border border-rose-500/30 p-2 text-rose-500 hover:bg-rose-500/10"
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
        title="Delete Education Record?"
        message={`Are you sure you want to delete "${deleteTarget?.degree}" from ${deleteTarget?.institution}?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
