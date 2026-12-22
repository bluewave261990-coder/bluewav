import 'server-only';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

export const GALLERY_CATEGORIES = [
  'Studio Rooms',
  'Recording Sessions',
  'Music Academy',
  'Workshops & Events',
  'Artists & Faculty',
  'Equipment',
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export interface GalleryPhotoRecord {
  id: string;
  file_name: string;
  original_name: string;
  mime_type: 'image/jpeg' | 'image/png' | 'image/webp';
  size_bytes: number;
  title: string;
  category: GalleryCategory;
  caption?: string;
  url: string;
  is_hero_bg?: boolean;
  uploaded_at: string;
}

const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'gallery');
const INDEX_FILE = path.join(UPLOAD_DIR, 'index.json');

export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export function getSafeExtension(mime: string): string {
  if (mime === 'image/png') return '.png';
  if (mime === 'image/webp') return '.webp';
  return '.jpg';
}

export function isValidStoredFilename(name: string): boolean {
  return /^[a-f0-9-]{8,64}\.(jpg|png|webp)$/.test(name);
}

async function ensureDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function listGalleryPhotos(): Promise<GalleryPhotoRecord[]> {
  try {
    const raw = await fs.readFile(INDEX_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GalleryPhotoRecord[]) : [];
  } catch {
    return [];
  }
}

async function saveIndex(records: GalleryPhotoRecord[]) {
  await ensureDir();
  await fs.writeFile(INDEX_FILE, JSON.stringify(records, null, 2), 'utf8');
}

export async function addGalleryPhoto(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  title: string;
  category: GalleryCategory;
  caption?: string;
  setAsHeroBg?: boolean;
}): Promise<GalleryPhotoRecord> {
  await ensureDir();
  const id = crypto.randomUUID();
  const fileName = `${id}${getSafeExtension(params.mimeType)}`;
  const fullPath = path.join(UPLOAD_DIR, fileName);

  await fs.writeFile(fullPath, params.buffer);

  const record: GalleryPhotoRecord = {
    id,
    file_name: fileName,
    original_name: params.originalName.slice(0, 140),
    mime_type: params.mimeType,
    size_bytes: params.buffer.length,
    title: params.title.trim() || 'Studio Photo',
    category: params.category,
    caption: params.caption?.trim() || '',
    url: `/api/media/file/${fileName}`,
    is_hero_bg: Boolean(params.setAsHeroBg),
    uploaded_at: new Date().toISOString(),
  };

  const current = await listGalleryPhotos();
  const updated = params.setAsHeroBg
    ? current.map((item) => ({ ...item, is_hero_bg: false }))
    : current;
  updated.unshift(record);
  await saveIndex(updated);
  return record;
}

export async function deleteGalleryPhoto(id: string): Promise<boolean> {
  const current = await listGalleryPhotos();
  const target = current.find((p) => p.id === id);
  if (!target) return false;

  if (isValidStoredFilename(target.file_name)) {
    const filePath = path.join(UPLOAD_DIR, target.file_name);
    await fs.unlink(filePath).catch(() => {});
  }
  await saveIndex(current.filter((p) => p.id !== id));
  return true;
}

export async function setHeroBgPhoto(id: string | null): Promise<GalleryPhotoRecord[]> {
  const current = await listGalleryPhotos();
  const updated = current.map((p) => ({
    ...p,
    is_hero_bg: id !== null && p.id === id,
  }));
  await saveIndex(updated);
  return updated;
}

export async function readGalleryFile(fileName: string): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!isValidStoredFilename(fileName)) return null;
  const fullPath = path.join(UPLOAD_DIR, fileName);
  try {
    const buffer = await fs.readFile(fullPath);
    const mimeType = fileName.endsWith('.png')
      ? 'image/png'
      : fileName.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';
    return { buffer, mimeType };
  } catch {
    return null;
  }
}
