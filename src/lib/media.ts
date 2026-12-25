import { MEDIA_BUCKET, supabase } from './supabase';
import type { MediaAsset, MediaCategory } from '../types/database';

export const ALLOWED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
];

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Unsupported file type. Please upload PNG, JPEG, WebP, GIF, or ICO images.';
  }
  if (file.size <= 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'File size exceeds the 5 MB limit.';
  }
  return null;
}

function buildSafeStoragePath(file: File, category: MediaCategory): string {
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const baseName = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${category}/${baseName || 'asset'}-${stamp}.${ext}`;
}

export async function uploadMediaAsset(
  file: File,
  category: MediaCategory,
  altText = '',
  userId?: string | null
): Promise<MediaAsset> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY first.');
  }

  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const storagePath = buildSafeStoragePath(file, category);

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Failed to upload image to storage.');
  }

  const { data: publicUrlData } = supabase.storage
    .from(MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = publicUrlData.publicUrl;

  const { data: assetRow, error: metaError } = await supabase
    .from('media_assets')
    .insert({
      file_name: file.name,
      storage_path: storagePath,
      public_url: publicUrl,
      mime_type: file.type,
      file_size_bytes: file.size,
      category,
      alt_text: altText.trim(),
      uploaded_by: userId ?? null,
    })
    .select()
    .single();

  if (metaError) {
    // Roll back storage object if DB metadata insert failed
    await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
    throw new Error(metaError.message || 'Failed to save media record.');
  }

  return assetRow as MediaAsset;
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { error: storageError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .remove([asset.storage_path]);

  if (storageError) {
    throw new Error(storageError.message || 'Failed to remove file from storage.');
  }

  const { error: dbError } = await supabase
    .from('media_assets')
    .delete()
    .eq('id', asset.id);

  if (dbError) {
    throw new Error(dbError.message || 'Failed to remove media metadata record.');
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
