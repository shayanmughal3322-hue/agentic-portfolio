import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { uploadMediaAsset } from '../../lib/media';
import { useAuth } from '../../hooks/useAuth';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import type { Project } from '../../types/database';
import { slugify } from '../../utils/sanitize';
import { validateOptionalUrl } from '../../utils/validation';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

interface ProjectDraft {
  title: string;
  slug: string;
  description: string;
  full_description: string;
  image_url: string;
  tech_stack_text: string;
  github_url: string;
  live_demo_url: string;
  category: string;
  status: string;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
}

const EMPTY_DRAFT: ProjectDraft = {
  title: '',
  slug: '',
  description: '',
  full_description: '',
  image_url: '',
  tech_stack_text: '',
  github_url: '',
  live_demo_url: '',
  category: 'Software Development',
  status: 'In Development',
  is_featured: false,
  is_published: false,
  display_order: 0,
};

export function ProjectsPanel() {
  const { refresh } = usePortfolioData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) showToast(error.message, 'error');
    else setProjects((data as Project[]) ?? []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const startNew = () => {
    setEditingId(null);
    setDraft({ ...EMPTY_DRAFT, display_order: projects.length + 1 });
    setShowForm(true);
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setDraft({
      title: p.title,
      slug: p.slug,
      description: p.description,
      full_description: p.full_description ?? '',
      image_url: p.image_url ?? '',
      tech_stack_text: (p.tech_stack ?? []).join(', '),
      github_url: p.github_url ?? '',
      live_demo_url: p.live_demo_url ?? '',
      category: p.category,
      status: p.status,
      is_featured: p.is_featured,
      is_published: p.is_published,
      display_order: p.display_order,
    });
    setShowForm(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMediaAsset(file, 'project', draft.title || 'Project screenshot', user?.id);
      setDraft((d) => ({ ...d, image_url: asset.public_url }));
      showToast('Project image uploaded!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    const githubErr = validateOptionalUrl(draft.github_url, 'GitHub URL');
    const demoErr = validateOptionalUrl(draft.live_demo_url, 'Live Demo URL');
    if (githubErr || demoErr) {
      showToast(githubErr || demoErr || 'Invalid URL.', 'error');
      return;
    }

    const safeSlug = slugify(draft.slug || draft.title);
    if (!safeSlug) {
      showToast('Please provide a valid title or URL slug.', 'error');
      return;
    }

    const techStack = draft.tech_stack_text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const payload = {
        title: draft.title.trim(),
        slug: safeSlug,
        description: draft.description.trim(),
        full_description: draft.full_description.trim() || draft.description.trim(),
        image_url: draft.image_url.trim(),
        tech_stack: techStack,
        github_url: draft.github_url.trim(),
        live_demo_url: draft.live_demo_url.trim(),
        category: draft.category.trim(),
        status: draft.status.trim(),
        is_featured: draft.is_featured,
        is_published: draft.is_published,
        display_order: draft.display_order,
      };

      const { error } = editingId
        ? await supabase.from('projects').update(payload).eq('id', editingId)
        : await supabase.from('projects').insert(payload);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      setShowForm(false);
      await load();
      await refresh();
      showToast(editingId ? 'Project updated!' : 'Project created!', 'success');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: Project) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('projects')
      .update({ is_published: !p.is_published })
      .eq('id', p.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast(p.is_published ? 'Moved to drafts.' : 'Project published live!', 'success');
      await load();
      await refresh();
    }
  };

  const toggleFeatured = async (p: Project) => {
    if (!supabase) return;
    await supabase.from('projects').update({ is_featured: !p.is_featured }).eq('id', p.id);
    await load();
    await refresh();
  };

  const moveProject = async (idx: number, direction: -1 | 1) => {
    if (!supabase) return;
    const swapIdx = idx + direction;
    if (swapIdx < 0 || swapIdx >= projects.length) return;
    const a = projects[idx];
    const b = projects[swapIdx];
    await Promise.all([
      supabase.from('projects').update({ display_order: b.display_order }).eq('id', a.id),
      supabase.from('projects').update({ display_order: a.display_order }).eq('id', b.id),
    ]);
    await load();
    await refresh();
  };

  const handleDelete = async () => {
    if (!supabase || !deleteTarget) return;
    const { error } = await supabase.from('projects').delete().eq('id', deleteTarget.id);
    if (error) showToast(error.message, 'error');
    else {
      showToast('Project deleted permanently.', 'success');
      setDeleteTarget(null);
      await load();
      await refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/70 dark:text-cloud/70">
          Full CRUD management. Draft projects remain hidden from public visitors.
        </p>
        <button type="button" onClick={startNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add New Project
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-navy dark:text-cloud">
              {editingId ? 'Edit Project' : 'Create Project'}
            </h3>
            <button type="button" onClick={() => setShowForm(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Project Title *</label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((d) => ({
                    ...d,
                    title,
                    slug: editingId ? d.slug : slugify(title),
                  }));
                }}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">URL Slug *</label>
              <input
                type="text"
                required
                value={draft.slug}
                onChange={(e) => setDraft((d) => ({ ...d, slug: slugify(e.target.value) }))}
                className="input-field"
                placeholder="my-project-slug"
              />
            </div>
            <div>
              <label className="label-field">Category *</label>
              <input
                type="text"
                required
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                className="input-field"
                placeholder="Python / AI Agents / Software Development"
              />
            </div>
            <div>
              <label className="label-field">Project Status *</label>
              <input
                type="text"
                required
                value={draft.status}
                onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
                className="input-field"
                placeholder="Existing Project / In Development"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Short Card Description *</label>
            <textarea
              rows={2}
              required
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              className="input-field resize-y"
            />
          </div>

          <div>
            <label className="label-field">Full Details Description</label>
            <textarea
              rows={4}
              value={draft.full_description}
              onChange={(e) => setDraft((d) => ({ ...d, full_description: e.target.value }))}
              className="input-field resize-y"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-12 items-end">
            <div className="sm:col-span-8">
              <label className="label-field">Project Image URL</label>
              <input
                type="text"
                value={draft.image_url}
                onChange={(e) => setDraft((d) => ({ ...d, image_url: e.target.value }))}
                className="input-field"
                placeholder="Upload image or paste URL"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="btn-secondary w-full cursor-pointer">
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="label-field">Technology Stack (comma-separated)</label>
            <input
              type="text"
              value={draft.tech_stack_text}
              onChange={(e) => setDraft((d) => ({ ...d, tech_stack_text: e.target.value }))}
              className="input-field"
              placeholder="Python, SQLite, OpenAI"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-field">GitHub Repository URL</label>
              <input
                type="url"
                value={draft.github_url}
                onChange={(e) => setDraft((d) => ({ ...d, github_url: e.target.value }))}
                className="input-field"
                placeholder="https://github.com/..."
              />
            </div>
            <div>
              <label className="label-field">Live Demo URL</label>
              <input
                type="url"
                value={draft.live_demo_url}
                onChange={(e) => setDraft((d) => ({ ...d, live_demo_url: e.target.value }))}
                className="input-field"
                placeholder="https://..."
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

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-navy dark:text-cloud cursor-pointer">
              <input
                type="checkbox"
                checked={draft.is_featured}
                onChange={(e) => setDraft((d) => ({ ...d, is_featured: e.target.checked }))}
                className="accent-gold"
              />
              Featured project
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-navy dark:text-cloud cursor-pointer">
              <input
                type="checkbox"
                checked={draft.is_published}
                onChange={(e) => setDraft((d) => ({ ...d, is_published: e.target.checked }))}
                className="accent-cyan-brand"
              />
              Publish live (unchecked = Draft)
            </label>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-ink/60 dark:text-cloud/60">
          Loading projects...
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p, idx) => (
            <div
              key={p.id}
              className="glass-card p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-navy dark:text-cloud">{p.title}</h4>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.is_published
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                        : 'bg-amber-500/15 text-amber-700 dark:text-gold'
                    }`}
                  >
                    {p.is_published ? 'Published' : 'Draft'}
                  </span>
                  {p.is_featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-gold">
                      <Star className="h-3 w-3 fill-current" />
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink/65 dark:text-cloud/65 mt-1">
                  {p.category} · {p.status}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void moveProject(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-navy/15 p-2 disabled:opacity-35 dark:border-white/15"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void moveProject(idx, 1)}
                  disabled={idx === projects.length - 1}
                  className="rounded-lg border border-navy/15 p-2 disabled:opacity-35 dark:border-white/15"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void toggleFeatured(p)}
                  className={`rounded-lg border p-2 ${
                    p.is_featured
                      ? 'border-gold text-gold bg-gold/10'
                      : 'border-navy/15 dark:border-white/15'
                  }`}
                  aria-label="Toggle featured"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void togglePublish(p)}
                  className="rounded-lg border border-navy/15 p-2 dark:border-white/15"
                  aria-label={p.is_published ? 'Unpublish' : 'Publish'}
                >
                  {p.is_published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="rounded-lg border border-navy/15 p-2 dark:border-white/15"
                  aria-label="Edit project"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="rounded-lg border border-rose-500/30 p-2 text-rose-500 hover:bg-rose-500/10"
                  aria-label="Delete project"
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
        title="Delete Project?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
