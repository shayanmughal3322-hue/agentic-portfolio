import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import type { Skill, SkillProficiency } from '../../types/database';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

const DEFAULT_CATEGORIES = [
  'Programming',
  'Artificial Intelligence',
  'Currently Learning',
  'Tools and Technologies',
];

const LEVELS: SkillProficiency[] = ['Learning', 'Practicing', 'Working Knowledge'];

const EMPTY_SKILL: Omit<Skill, 'id'> = {
  name: '',
  category: 'Programming',
  proficiency_level: 'Learning',
  description: '',
  display_order: 0,
  is_published: true,
};

export function SkillsPanel() {
  const { refresh } = usePortfolioData();
  const { showToast } = useToast();

  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<Skill, 'id'>>(EMPTY_SKILL);
  const [filterCat, setFilterCat] = useState('All');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) showToast(error.message, 'error');
    else setSkills((data as Skill[]) ?? []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const categories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...skills.map((s) => s.category)])
  );

  const filtered = filterCat === 'All' ? skills : skills.filter((s) => s.category === filterCat);

  const startNew = () => {
    setEditingId(null);
    setDraft({ ...EMPTY_SKILL, display_order: skills.length + 1 });
    setShowForm(true);
  };

  const startEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setDraft({
      name: skill.name,
      category: skill.category,
      proficiency_level: skill.proficiency_level,
      description: skill.description ?? '',
      display_order: skill.display_order,
      is_published: skill.is_published,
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
        name: draft.name.trim(),
        category: draft.category.trim(),
        description: draft.description.trim(),
      };
      const { error } = editingId
        ? await supabase.from('skills').update(payload).eq('id', editingId)
        : await supabase.from('skills').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      setShowForm(false);
      await load();
      await refresh();
      showToast(editingId ? 'Skill updated!' : 'Skill added!', 'success');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!supabase || !deleteTarget) return;
    const { error } = await supabase.from('skills').delete().eq('id', deleteTarget.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast('Skill deleted.', 'success');
      setDeleteTarget(null);
      await load();
      await refresh();
    }
  };

  const togglePublish = async (skill: Skill) => {
    if (!supabase) return;
    await supabase.from('skills').update({ is_published: !skill.is_published }).eq('id', skill.id);
    await load();
    await refresh();
  };

  const moveSkill = async (idx: number, direction: -1 | 1) => {
    if (!supabase) return;
    const list = filtered;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= list.length) return;
    const a = list[idx];
    const b = list[swapIdx];
    await Promise.all([
      supabase.from('skills').update({ display_order: b.display_order }).eq('id', a.id),
      supabase.from('skills').update({ display_order: a.display_order }).eq('id', b.id),
    ]);
    await load();
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                filterCat === cat
                  ? 'bg-navy text-cloud dark:bg-cyan-brand dark:text-navy'
                  : 'border border-navy/15 bg-white text-ink/70 dark:border-white/15 dark:bg-navy-soft dark:text-cloud/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <button type="button" onClick={startNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-navy dark:text-cloud">
              {editingId ? 'Edit Skill' : 'New Skill'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Skill Name *</label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Category (pick or type new) *</label>
              <input
                type="text"
                required
                list="skill-categories"
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                className="input-field"
              />
              <datalist id="skill-categories">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="label-field">Learning Status *</label>
              <select
                value={draft.proficiency_level}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    proficiency_level: e.target.value as SkillProficiency,
                  }))
                }
                className="input-field"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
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
          <label className="inline-flex items-center gap-2 text-sm text-navy dark:text-cloud cursor-pointer">
            <input
              type="checkbox"
              checked={draft.is_published}
              onChange={(e) => setDraft((d) => ({ ...d, is_published: e.target.checked }))}
              className="accent-cyan-brand"
            />
            Visible on public portfolio
          </label>
          <div className="flex gap-2.5 pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-ink/60 dark:text-cloud/60">
          Loading skills...
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((skill, idx) => (
            <div
              key={skill.id}
              className="glass-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                <span className="text-sm font-bold text-navy dark:text-cloud">{skill.name}</span>
                <span className="rounded-full bg-royal/10 px-2.5 py-0.5 text-[11px] font-medium text-royal dark:bg-white/10 dark:text-cloud/75">
                  {skill.category}
                </span>
                <span className="rounded-full border border-cyan-brand/35 bg-cyan-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-brand">
                  {skill.proficiency_level}
                </span>
                {!skill.is_published && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-gold">
                    Hidden
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void moveSkill(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-navy/15 p-1.5 disabled:opacity-35 dark:border-white/15"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void moveSkill(idx, 1)}
                  disabled={idx === filtered.length - 1}
                  className="rounded-lg border border-navy/15 p-1.5 disabled:opacity-35 dark:border-white/15"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void togglePublish(skill)}
                  className="rounded-lg border border-navy/15 p-1.5 dark:border-white/15"
                  aria-label={skill.is_published ? 'Hide' : 'Show'}
                >
                  {skill.is_published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(skill)}
                  className="rounded-lg border border-navy/15 p-1.5 dark:border-white/15"
                  aria-label="Edit skill"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(skill)}
                  className="rounded-lg border border-rose-500/30 p-1.5 text-rose-500 hover:bg-rose-500/10"
                  aria-label="Delete skill"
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
        title="Delete Skill?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
