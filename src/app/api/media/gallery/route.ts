import { NextResponse } from 'next/server';
import {
  ALLOWED_IMAGE_MIMES,
  GALLERY_CATEGORIES,
  MAX_IMAGE_BYTES,
  type GalleryCategory,
} from '@/lib/media/local-gallery';
import {
  addGalleryPhotoSmart,
  listGalleryPhotosSmart,
} from '@/lib/media/gallery-store';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ALLOWED_ADMIN_STAFF_ROLES, isAllowedAdminEmail } from '@/lib/auth/admin-config';

export async function GET() {
  const photos = await listGalleryPhotosSmart();
  return NextResponse.json({ ok: true, photos });
}

export async function POST(request: Request) {
  // When Supabase is configured in production, require authenticated admin session
  const supabase = await createSupabaseServerClient();
  let userId: string | null = null;
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { code: 'UNAUTHORIZED', message: 'Please sign in to upload photos.' },
        { status: 401 }
      );
    }
    userId = user.id;
    if (!isAllowedAdminEmail(user.email)) {
      const { data: roleRows } = await supabase
        .from('user_roles')
        .select('roles(slug)')
        .eq('user_id', user.id);
      const hasStaffRole = (roleRows ?? []).some((row) => {
        const role = Array.isArray(row.roles) ? row.roles[0] : row.roles;
        return role?.slug && ALLOWED_ADMIN_STAFF_ROLES.has(role.slug);
      });
      if (!hasStaffRole) {
        return NextResponse.json(
          { code: 'FORBIDDEN', message: 'Admin access required to upload photos.' },
          { status: 403 }
        );
      }
    }
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const title = String(formData.get('title') || '').trim();
    const categoryRaw = String(formData.get('category') || 'Studio Rooms');
    const caption = String(formData.get('caption') || '').trim();
    const setAsHeroBg = String(formData.get('is_hero_bg') || '') === 'true';

    if (!(file instanceof File)) {
      return NextResponse.json(
        { code: 'NO_FILE', message: 'Please choose an image file (JPG, PNG, or WebP).' },
        { status: 400 }
      );
    }

    if (!(ALLOWED_IMAGE_MIMES as readonly string[]).includes(file.type)) {
      return NextResponse.json(
        {
          code: 'INVALID_TYPE',
          message: 'Only JPG, PNG, and WebP images are allowed (SVG and other files are blocked).',
        },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { code: 'INVALID_SIZE', message: 'Image must be between 1 byte and 10 MB.' },
        { status: 400 }
      );
    }

    const category: GalleryCategory = (GALLERY_CATEGORIES as readonly string[]).includes(categoryRaw)
      ? (categoryRaw as GalleryCategory)
      : 'Studio Rooms';

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    const photo = await addGalleryPhotoSmart({
      buffer,
      originalName: file.name,
      mimeType: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
      title: title || file.name.replace(/\.[^.]+$/, ''),
      category,
      caption,
      setAsHeroBg,
      userId,
    });

    return NextResponse.json({ ok: true, photo }, { status: 201 });
  } catch {
    return NextResponse.json(
      { code: 'UPLOAD_FAILED', message: 'Could not upload photo right now. Please try again.' },
      { status: 500 }
    );
  }
}
