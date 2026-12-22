import { NextResponse } from 'next/server';
import {
  deleteGalleryPhotoSmart,
  toggleHeroSlideSmart,
} from '@/lib/media/gallery-store';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ALLOWED_ADMIN_STAFF_ROLES, isAllowedAdminEmail } from '@/lib/auth/admin-config';

async function requireAdminSession() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: true as const };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false as const, response: NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 }) };
  }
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
      return { ok: false as const, response: NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 }) };
    }
  }
  return { ok: true as const };
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ok = await deleteGalleryPhotoSmart(id);
  if (!ok) {
    return NextResponse.json({ code: 'NOT_FOUND', message: 'Photo not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { is_hero_bg?: boolean };
  const updated = await toggleHeroSlideSmart(id, Boolean(body.is_hero_bg));
  return NextResponse.json({ ok: true, photos: updated });
}
