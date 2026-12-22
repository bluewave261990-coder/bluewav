import 'server-only';
import crypto from 'crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  addGalleryPhoto as addLocalPhoto,
  deleteGalleryPhoto as deleteLocalPhoto,
  GALLERY_CATEGORIES,
  getSafeExtension,
  listGalleryPhotos as listLocalPhotos,
  setHeroBgPhoto as setLocalHeroBg,
  type GalleryCategory,
  type GalleryPhotoRecord,
} from './local-gallery';

const ORG_ID = '00000000-0000-0000-0000-000000000001';
const BUCKET = 'public-media';

interface MetaPayload {
  category?: string;
  caption?: string;
  is_hero_bg?: boolean;
}

function parseMeta(raw: string | null | undefined): MetaPayload {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? (parsed as MetaPayload) : {};
  } catch {
    return { caption: raw };
  }
}

function safeCategory(value: string | undefined): GalleryCategory {
  return value && (GALLERY_CATEGORIES as readonly string[]).includes(value)
    ? (value as GalleryCategory)
    : 'Studio Rooms';
}

function getPublicUrl(supabaseUrl: string, storageKey: string): string {
  const base = supabaseUrl.replace(/\/+$/, '');
  return `${base}/storage/v1/object/public/${BUCKET}/${storageKey}`;
}

export async function listGalleryPhotosSmart(): Promise<GalleryPhotoRecord[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabase && supabaseUrl) {
      const { data, error } = await supabase
        .from('media_assets')
        .select('id,storage_key,file_name,mime_type,file_size_bytes,alt_text_en,alt_text_hi,created_at')
        .eq('bucket_category', 'public-cms')
        .eq('is_public', true)
        .order('created_at', { ascending: false });

      if (!error && data) {
        return data.map((row) => {
          const meta = parseMeta(row.alt_text_hi);
          return {
            id: row.id,
            file_name: row.file_name,
            original_name: row.file_name,
            mime_type: (row.mime_type === 'image/png' || row.mime_type === 'image/webp'
              ? row.mime_type
              : 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/webp',
            size_bytes: Number(row.file_size_bytes || 0),
            title: row.alt_text_en || 'Studio Photo',
            category: safeCategory(meta.category),
            caption: meta.caption || '',
            url: getPublicUrl(supabaseUrl, row.storage_key),
            is_hero_bg: Boolean(meta.is_hero_bg),
            uploaded_at: row.created_at,
          };
        });
      }
    }
  } catch {
    // Fallback to local gallery if Supabase Storage is not yet wired
  }

  return listLocalPhotos();
}

export async function addGalleryPhotoSmart(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  title: string;
  category: GalleryCategory;
  caption?: string;
  setAsHeroBg?: boolean;
  userId?: string | null;
}): Promise<GalleryPhotoRecord> {
  const supabase = await createSupabaseServerClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (supabase && supabaseUrl) {
    const id = crypto.randomUUID();
    const ext = getSafeExtension(params.mimeType);
    const storageKey = `gallery/${id}${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from(BUCKET)
      .upload(storageKey, params.buffer, {
        contentType: params.mimeType,
        upsert: false,
      });

    if (uploadErr) {
      throw new Error(`Storage upload failed: ${uploadErr.message}`);
    }

    if (params.setAsHeroBg) {
      const existing = await listGalleryPhotosSmart();
      for (const item of existing.filter((p) => p.is_hero_bg)) {
        await supabase
          .from('media_assets')
          .update({
            alt_text_hi: JSON.stringify({
              category: item.category,
              caption: item.caption || '',
              is_hero_bg: false,
            }),
          })
          .eq('id', item.id);
      }
    }

    const metaJson = JSON.stringify({
      category: params.category,
      caption: params.caption?.trim() || '',
      is_hero_bg: Boolean(params.setAsHeroBg),
    });

    const { data: inserted, error: dbErr } = await supabase
      .from('media_assets')
      .insert({
        id,
        organization_id: ORG_ID,
        bucket_category: 'public-cms',
        storage_key: storageKey,
        file_name: `${id}${ext}`,
        mime_type: params.mimeType,
        file_size_bytes: params.buffer.length,
        alt_text_en: params.title.trim() || 'Studio Photo',
        alt_text_hi: metaJson,
        is_public: true,
        uploaded_by: params.userId || null,
      })
      .select('id,storage_key,file_name,mime_type,file_size_bytes,alt_text_en,created_at')
      .single();

    if (dbErr || !inserted) {
      await supabase.storage.from(BUCKET).remove([storageKey]).catch(() => {});
      throw new Error(`Metadata save failed: ${dbErr?.message || 'unknown'}`);
    }

    return {
      id: inserted.id,
      file_name: inserted.file_name,
      original_name: params.originalName.slice(0, 140),
      mime_type: params.mimeType,
      size_bytes: params.buffer.length,
      title: inserted.alt_text_en || params.title,
      category: params.category,
      caption: params.caption?.trim() || '',
      url: getPublicUrl(supabaseUrl, inserted.storage_key),
      is_hero_bg: Boolean(params.setAsHeroBg),
      uploaded_at: inserted.created_at,
    };
  }

  return addLocalPhoto(params);
}

export async function deleteGalleryPhotoSmart(id: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: row } = await supabase
      .from('media_assets')
      .select('id,storage_key')
      .eq('id', id)
      .eq('bucket_category', 'public-cms')
      .maybeSingle();

    if (!row) return false;

    await supabase.storage.from(BUCKET).remove([row.storage_key]).catch(() => {});
    const { error } = await supabase.from('media_assets').delete().eq('id', id);
    return !error;
  }

  return deleteLocalPhoto(id);
}

export async function setHeroBgPhotoSmart(id: string | null): Promise<GalleryPhotoRecord[]> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const current = await listGalleryPhotosSmart();
    for (const item of current) {
      const nextHero = id !== null && item.id === id;
      if (Boolean(item.is_hero_bg) !== nextHero) {
        await supabase
          .from('media_assets')
          .update({
            alt_text_hi: JSON.stringify({
              category: item.category,
              caption: item.caption || '',
              is_hero_bg: nextHero,
            }),
          })
          .eq('id', item.id);
      }
    }
    return listGalleryPhotosSmart();
  }

  return setLocalHeroBg(id);
}
