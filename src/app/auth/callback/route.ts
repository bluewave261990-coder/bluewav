import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isAllowedAdminEmail, sanitizeRedirectPath } from '@/lib/auth/admin-config';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = sanitizeRedirectPath(searchParams.get('next'), '/admin');

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=oauth_not_configured`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data?.user) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  // Enforce strict admin email allowlist when signing into /admin routes
  const targetsAdmin = next === '/admin' || next.startsWith('/admin/') || next.includes('/admin/');
  if (targetsAdmin && !isAllowedAdminEmail(data.user.email)) {
    // Also allow if user explicitly holds an active admin/staff DB role in user_roles
    const { data: roleRows } = await supabase
      .from('user_roles')
      .select('roles(slug)')
      .eq('user_id', data.user.id);

    const allowedRoleSlugs = new Set([
      'super_admin',
      'academy_admin',
      'receptionist',
      'accountant',
      'studio_manager',
      'sound_engineer',
    ]);
    const hasStaffRole = (roleRows ?? []).some((row) => {
      const role = Array.isArray(row.roles) ? row.roles[0] : row.roles;
      return role?.slug && allowedRoleSlugs.has(role.slug);
    });

    if (!hasStaffRole) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?error=unauthorized_email`);
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}
