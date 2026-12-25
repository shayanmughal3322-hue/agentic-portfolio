import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import { useToast } from '../../components/Toast';

export function AboutPanel() {
  const { data, refresh } = usePortfolioData();
  const { showToast } = useToast();

  const [form, setForm] = useState(data.profile);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(data.profile);
  }, [data.profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          about_description: form.about_description.trim(),
          current_focus: form.current_focus.trim(),
          mission: form.mission.trim(),
          vision: form.vision.trim(),
          vision_heading: form.vision_heading.trim(),
          vision_description: form.vision_description.trim(),
        })
        .eq('is_primary', true);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      await refresh();
      showToast('About & Vision sections updated!', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="glass-card p-6 sm:p-8 space-y-5">
      <div>
        <label className="label-field">About Me Content (separate paragraphs with blank lines)</label>
        <textarea
          rows={6}
          required
          value={form.about_description}
          onChange={(e) => setForm((f) => ({ ...f, about_description: e.target.value }))}
          className="input-field resize-y"
        />
      </div>

      <div>
        <label className="label-field">Current Learning Focus</label>
        <input
          type="text"
          value={form.current_focus}
          onChange={(e) => setForm((f) => ({ ...f, current_focus: e.target.value }))}
          className="input-field"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-field">Brand Mission</label>
          <textarea
            rows={3}
            value={form.mission}
            onChange={(e) => setForm((f) => ({ ...f, mission: e.target.value }))}
            className="input-field resize-y"
          />
        </div>
        <div>
          <label className="label-field">Brand Vision</label>
          <textarea
            rows={3}
            value={form.vision}
            onChange={(e) => setForm((f) => ({ ...f, vision: e.target.value }))}
            className="input-field resize-y"
          />
        </div>
      </div>

      <div className="border-t border-navy/10 pt-5 space-y-4 dark:border-white/10">
        <h3 className="text-sm font-bold text-navy dark:text-cloud">Goals & Vision Section</h3>
        <div>
          <label className="label-field">Section Heading</label>
          <input
            type="text"
            value={form.vision_heading}
            onChange={(e) => setForm((f) => ({ ...f, vision_heading: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label className="label-field">Vision Statement Content</label>
          <textarea
            rows={5}
            value={form.vision_description}
            onChange={(e) => setForm((f) => ({ ...f, vision_description: e.target.value }))}
            className="input-field resize-y"
          />
        </div>
      </div>

      <div className="pt-2">
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
