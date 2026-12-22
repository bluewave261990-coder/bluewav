import { NextResponse } from 'next/server';
import { deleteGalleryPhoto, setHeroBgPhoto } from '@/lib/media/local-gallery';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { id } = await context.params;
  const ok = await deleteGalleryPhoto(id);
  if (!ok) {
    return NextResponse.json({ code: 'NOT_FOUND', message: 'Photo not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { is_hero_bg?: boolean };
  const updated = await setHeroBgPhoto(body.is_hero_bg ? id : null);
  return NextResponse.json({ ok: true, photos: updated });
}
