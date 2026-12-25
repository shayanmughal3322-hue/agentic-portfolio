import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Save, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { uploadMediaAsset } from '../../lib/media';
import { useAuth } from '../../hooks/useAuth';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import { useToast } from '../../components/Toast';

export function HeroPanel() {
  const { data, refresh } = usePortfolioData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState(data.profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setForm(data.profile);
  }, [data.profile]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMediaAsset(file, 'profile', 'Hero profile image', user?.id);
      setForm((prev) => ({ ...prev, profile_image_url: asset.public_url }));
      showToast('Hero image uploaded. Save Changes to publish.', 'success');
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
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          hero_heading: form.hero_heading.trim(),
          hero_subtitle: form.hero_subtitle.trim(),
          hero_intro: form.hero_intro.trim(),
          urdu_greeting: form.urdu_greeting.trim(),
          english_greeting: form.english_greeting.trim(),
          profile_image_url: form.profile_image_url?.trim() || '/shayan-profile.png',
          hero_primary_cta_text: form.hero_primary_cta_text.trim(),
          hero_primary_cta_href: form.hero_primary_cta_href.trim(),
          hero_secondary_cta_text: form.hero_secondary_cta_text.trim(),
          hero_secondary_cta_href: form.hero_secondary_cta_href.trim(),
        })
        .eq('is_primary', true);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      await refresh();
      showToast('Hero section updated!', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="glass-card p-6 sm:p-8 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-field">Main Heading</label>
          <input
            type="text"
            required
            value={form.hero_heading}
            onChange={(e) => setForm((f) => ({ ...f, hero_heading: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label className="label-field">Subtitle</label>
          <input
            type="text"
            required
            value={form.hero_subtitle}
            onChange={(e) => setForm((f) => ({ ...f, hero_subtitle: e.target.value }))}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="label-field">Introduction Paragraph</label>
        <textarea
          rows={3}
          required
          value={form.hero_intro}
          onChange={(e) => setForm((f) => ({ ...f, hero_intro: e.target.value }))}
          className="input-field resize-y"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-field">Urdu Greeting (RTL)</label>
          <input
            type="text"
            dir="rtl"
            value={form.urdu_greeting}
            onChange={(e) => setForm((f) => ({ ...f, urdu_greeting: e.target.value }))}
            className="input-field font-urdu"
          />
        </div>
        <div>
          <label className="label-field">English Greeting</label>
          <input
            type="text"
            value={form.english_greeting}
            onChange={(e) => setForm((f) => ({ ...f, english_greeting: e.target.value }))}
            className="input-field"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-12 items-end">
        <div className="sm:col-span-8">
          <label className="label-field">Hero Profile Image URL</label>
          <input
            type="text"
            value={form.profile_image_url ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, profile_image_url: e.target.value }))}
            className="input-field"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="btn-secondary w-full cursor-pointer">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload Image'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 border-t border-navy/10 pt-5 dark:border-white/10">
        <div>
          <label className="label-field">Primary Button Text</label>
          <input
            type="text"
            value={form.hero_primary_cta_text}
            onChange={(e) => setForm((f) => ({ ...f, hero_primary_cta_text: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label className="label-field">Primary Button Destination</label>
          <input
            type="text"
            value={form.hero_primary_cta_href}
            onChange={(e) => setForm((f) => ({ ...f, hero_primary_cta_href: e.target.value }))}
            className="input-field"
            placeholder="#projects or https://..."
          />
        </div>
        <div>
          <label className="label-field">Secondary Button Text</label>
          <input
            type="text"
            value={form.hero_secondary_cta_text}
            onChange={(e) => setForm((f) => ({ ...f, hero_secondary_cta_text: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label className="label-field">Secondary Button Destination</label>
          <input
            type="text"
            value={form.hero_secondary_cta_href}
            onChange={(e) => setForm((f) => ({ ...f, hero_secondary_cta_href: e.target.value }))}
            className="input-field"
            placeholder="#contact or https://..."
          />
        </div>
      </div>

      <div className="pt-2">
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Hero Section'}
        </button>
      </div>
    </form>
  );
}
