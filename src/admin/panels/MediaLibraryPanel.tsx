import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Copy, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { deleteMediaAsset, formatBytes, uploadMediaAsset } from '../../lib/media';
import { useAuth } from '../../hooks/useAuth';
import type { MediaAsset, MediaCategory } from '../../types/database';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../components/Toast';

export function MediaLibraryPanel() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState<MediaCategory>('project');
  const [altText, setAltText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('media_assets')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) showToast(error.message, 'error');
    else setAssets((data as MediaAsset[]) ?? []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadMediaAsset(file, category, altText, user?.id);
      setAltText('');
      showToast('File uploaded to Supabase Storage!', 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Image URL copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy URL automatically.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMediaAsset(deleteTarget);
      showToast('Media asset deleted.', 'success');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 space-y-4">
        <h3 className="text-base font-bold text-navy dark:text-cloud">Upload Media</h3>
        <div className="grid gap-4 sm:grid-cols-12 items-end">
          <div className="sm:col-span-3">
            <label className="label-field">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MediaCategory)}
              className="input-field"
            >
              <option value="profile">Profile Photo</option>
              <option value="project">Project Screenshot</option>
              <option value="logo">Brand Logo</option>
              <option value="general">General</option>
            </select>
          </div>
          <div className="sm:col-span-5">
            <label className="label-field">Alt Text (optional)</label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Short image description"
              className="input-field"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="btn-primary w-full cursor-pointer">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Select Image (max 5 MB)'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon"
                onChange={handleUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>
        <p className="text-[11px] text-ink/55 dark:text-cloud/55">
          Accepted formats: PNG, JPEG, WebP, GIF, ICO (SVG uploads are blocked for XSS protection).
        </p>
      </div>

      {loading ? (
        <div className="glass-card p-8 text-center text-sm text-ink/60 dark:text-cloud/60">
          Loading media library...
        </div>
      ) : assets.length === 0 ? (
        <div className="glass-card p-10 text-center text-ink/55 dark:text-cloud/55">
          <ImageIcon className="h-10 w-10 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No images uploaded to Supabase Storage yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <div key={asset.id} className="glass-card overflow-hidden flex flex-col">
              <div className="h-40 bg-navy-deep/10 dark:bg-navy-deep flex items-center justify-center overflow-hidden">
                <img
                  src={asset.public_url}
                  alt={asset.alt_text || asset.file_name}
                  className="h-full w-full object-contain"
                  loading="lazy"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-navy dark:text-cloud truncate">
                    {asset.file_name}
                  </p>
                  <p className="text-[11px] text-ink/55 dark:text-cloud/55 mt-0.5">
                    {asset.category} · {formatBytes(asset.file_size_bytes)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void copyUrl(asset.public_url)}
                    className="btn-secondary flex-1 py-1.5 px-3 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(asset)}
                    className="btn-danger py-1.5 px-3 text-xs"
                    aria-label="Delete image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File?"
        message={`Permanently delete "${deleteTarget?.file_name}" from Supabase Storage?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
