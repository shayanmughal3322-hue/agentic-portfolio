import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Save, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { uploadMediaAsset } from '../../lib/media';
import { useAuth } from '../../hooks/useAuth';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import { useToast } from '../../components/Toast';
import { ProfileAvatar } from '../../components/ProfileAvatar';
import { isValidEmail } from '../../utils/validation';

export function ProfilePanel() {
  const { data, refresh } = usePortfolioData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState(data.profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setForm(data.profile);
  }, [data.profile]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMediaAsset(file, 'profile', `${form.full_name} profile photo`, user?.id);
      setForm((prev) => ({ ...prev, profile_image_url: asset.public_url }));
      showToast('Profile photo uploaded! Click Save Changes to apply.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showToast('Supabase is not configured.', 'error');
      return;
    }
    if (!isValidEmail(form.email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        brand_name: form.brand_name.trim(),
        professional_title: form.professional_title.trim(),
        tagline: form.tagline.trim(),
        location: form.location.trim(),
        email: form.email.trim().toLowerCase(),
        profile_image_url: form.profile_image_url?.trim() || '/shayan-profile.png',
        short_intro: form.short_intro.trim(),
        about_description: form.about_description.trim(),
      };

      const { error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('is_primary', true);

      if (error) {
        showToast(error.message, 'error');
        return;
      }

      await refresh();
      showToast('Profile saved and live on the public website!', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="glass-card p-6 sm:p-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 flex flex-col items-center">
          <ProfileAvatar
            src={form.profile_image_url}
            alt={form.full_name}
            className="w-full max-w-[240px] aspect-[4/5]"
          />
          <label className="btn-secondary mt-4 cursor-pointer w-full max-w-[240px]">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload Profile Photo'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <p className="mt-2 text-[11px] text-center text-ink/55 dark:text-cloud/55">
            PNG, JPEG, or WebP (max 5 MB). Or place at <code>public/shayan-profile.png</code>.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Personal Name</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Brand Name</label>
              <input
                type="text"
                required
                value={form.brand_name}
                onChange={(e) => setForm((f) => ({ ...f, brand_name: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Tagline</label>
              <input
                type="text"
                required
                value={form.tagline}
                onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Location</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Professional Title</label>
            <input
              type="text"
              required
              value={form.professional_title}
              onChange={(e) => setForm((f) => ({ ...f, professional_title: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Public Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Profile Image Path / URL</label>
              <input
                type="text"
                value={form.profile_image_url ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, profile_image_url: e.target.value }))}
                className="input-field"
                placeholder="/shayan-profile.png"
              />
            </div>
          </div>

          <div>
            <label className="label-field">Short Brand Introduction</label>
            <textarea
              rows={3}
              value={form.short_intro}
              onChange={(e) => setForm((f) => ({ ...f, short_intro: e.target.value }))}
              className="input-field resize-y"
            />
          </div>

          <div>
            <label className="label-field">About Description</label>
            <textarea
              rows={5}
              value={form.about_description}
              onChange={(e) => setForm((f) => ({ ...f, about_description: e.target.value }))}
              className="input-field resize-y"
            />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
