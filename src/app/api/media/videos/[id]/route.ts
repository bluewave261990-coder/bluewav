import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ALLOWED_ADMIN_STAFF_ROLES, isAllowedAdminEmail } from '@/lib/auth/admin-config';

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ code: 'NOT_CONFIGURED' }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });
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
      return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    }
  }

  const { id } = await context.params;
  const { error } = await supabase.from('portfolio_videos').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ code: 'DELETE_FAILED', message: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
