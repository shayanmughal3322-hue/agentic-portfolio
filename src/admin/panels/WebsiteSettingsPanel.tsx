import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import { isValidHexColor } from '../../utils/validation';
import { useToast } from '../../components/Toast';

export function WebsiteSettingsPanel() {
  const { data, refresh } = usePortfolioData();
  const { showToast } = useToast();

  const [form, setForm] = useState(data.settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(data.settings);
  }, [data.settings]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    if (
      !isValidHexColor(form.primary_color) ||
      !isValidHexColor(form.secondary_color) ||
      !isValidHexColor(form.accent_color)
    ) {
      showToast('Brand colors must be valid 6-digit hex codes (e.g. #0B1F3A).', 'error');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('website_settings')
        .update({
          site_title: form.site_title.trim(),
          site_description: form.site_description.trim(),
          brand_tagline: form.brand_tagline.trim(),
          logo_url: form.logo_url.trim(),
          favicon_url: form.favicon_url.trim(),
          og_image_url: form.og_image_url.trim(),
          default_theme: form.default_theme,
          primary_color: form.primary_color.trim(),
          secondary_color: form.secondary_color.trim(),
          accent_color: form.accent_color.trim(),
          footer_text: form.footer_text.trim(),
          footer_credit: form.footer_credit.trim(),
          seo_keywords: form.seo_keywords.trim(),
        })
        .eq('is_primary', true);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      await refresh();
      showToast('Website settings saved!', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="glass-card p-6 sm:p-8 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-field">Website Title (SEO)</label>
          <input
            type="text"
            required
            value={form.site_title}
            onChange={(e) => setForm((f) => ({ ...f, site_title: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label className="label-field">Brand Tagline</label>
          <input
            type="text"
            value={form.brand_tagline}
            onChange={(e) => setForm((f) => ({ ...f, brand_tagline: e.target.value }))}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="label-field">SEO Meta Description</label>
        <textarea
          rows={3}
          value={form.site_description}
          onChange={(e) => setForm((f) => ({ ...f, site_description: e.target.value }))}
          className="input-field resize-y"
        />
      </div>

      <div>
        <label className="label-field">SEO Keywords (comma-separated)</label>
        <input
          type="text"
          value={form.seo_keywords}
          onChange={(e) => setForm((f) => ({ ...f, seo_keywords: e.target.value }))}
          className="input-field"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label-field">Logo URL (optional)</label>
          <input
            type="text"
            value={form.logo_url}
            onChange={(e) => setForm((f) => ({ ...f, logo_url: e.target.value }))}
            className="input-field"
            placeholder="Uses SVG logo when empty"
          />
        </div>
        <div>
          <label className="label-field">Favicon URL</label>
          <input
            type="text"
            value={form.favicon_url}
            onChange={(e) => setForm((f) => ({ ...f, favicon_url: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label className="label-field">Social Sharing (OG) Image</label>
          <input
            type="text"
            value={form.og_image_url}
            onChange={(e) => setForm((f) => ({ ...f, og_image_url: e.target.value }))}
            className="input-field"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4 border-t border-navy/10 pt-5 dark:border-white/10">
        <div>
          <label className="label-field">Primary Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.primary_color}
              onChange={(e) => setForm((f) => ({ ...f, primary_color: e.target.value }))}
              className="h-10 w-10 rounded-lg border border-navy/15 cursor-pointer"
            />
            <input
              type="text"
              value={form.primary_color}
              onChange={(e) => setForm((f) => ({ ...f, primary_color: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="label-field">Secondary Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.secondary_color}
              onChange={(e) => setForm((f) => ({ ...f, secondary_color: e.target.value }))}
              className="h-10 w-10 rounded-lg border border-navy/15 cursor-pointer"
            />
            <input
              type="text"
              value={form.secondary_color}
              onChange={(e) => setForm((f) => ({ ...f, secondary_color: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="label-field">Accent Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.accent_color}
              onChange={(e) => setForm((f) => ({ ...f, accent_color: e.target.value }))}
              className="h-10 w-10 rounded-lg border border-navy/15 cursor-pointer"
            />
            <input
              type="text"
              value={form.accent_color}
              onChange={(e) => setForm((f) => ({ ...f, accent_color: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="label-field">Default Theme</label>
          <select
            value={form.default_theme}
            onChange={(e) =>
              setForm((f) => ({ ...f, default_theme: e.target.value as 'dark' | 'light' }))
            }
            className="input-field"
          >
            <option value="dark">Dark (Midnight Navy)</option>
            <option value="light">Light (Cloud White)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 border-t border-navy/10 pt-5 dark:border-white/10">
        <div>
          <label className="label-field">Footer Tagline</label>
          <input
            type="text"
            value={form.footer_text}
            onChange={(e) => setForm((f) => ({ ...f, footer_text: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label className="label-field">Footer Credit Line</label>
          <input
            type="text"
            value={form.footer_credit}
            onChange={(e) => setForm((f) => ({ ...f, footer_credit: e.target.value }))}
            className="input-field"
          />
        </div>
      </div>

      <div className="pt-2">
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}
