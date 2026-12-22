import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  ALLOWED_ADMIN_STAFF_ROLES,
  isAllowedAdminEmail,
  sanitizeRedirectPath,
} from '@/lib/auth/admin-config';
import { getHomePathForRole } from '@/lib/auth/roles';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const requestedNext = sanitizeRedirectPath(searchParams.get('next'), '/');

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

  const userEmail = data.user.email?.trim().toLowerCase() ?? '';

  // 1. Primary Super Admin email always goes straight to Admin Panel
  if (isAllowedAdminEmail(userEmail)) {
    const dest =
      requestedNext.startsWith('/admin') || requestedNext === '/' ? requestedNext === '/' ? '/admin' : requestedNext : '/admin';
    return NextResponse.redirect(`${origin}${dest}`);
  }

  // 2. Check active DB roles (user_roles) + pre-authorized Gmail list (authorized_email_roles)
  const [{ data: roleRows }, { data: preauthRow }] = await Promise.all([
    supabase.from('user_roles').select('roles(slug)').eq('user_id', data.user.id),
    supabase
      .from('authorized_email_roles')
      .select('role_slug')
      .ilike('email', userEmail)
      .maybeSingle(),
  ]);

  const roleSlugs = (roleRows ?? [])
    .map((row) => {
      const role = Array.isArray(row.roles) ? row.roles[0] : row.roles;
      return role?.slug;
    })
    .filter((s): s is string => Boolean(s));

  if (preauthRow?.role_slug && !roleSlugs.includes(preauthRow.role_slug)) {
    roleSlugs.push(preauthRow.role_slug);
  }

  const hasAdminRole = roleSlugs.some((slug) => ALLOWED_ADMIN_STAFF_ROLES.has(slug));
  if (hasAdminRole) {
    const dest = requestedNext.startsWith('/admin') ? requestedNext : '/admin';
    return NextResponse.redirect(`${origin}${dest}`);
  }

  // 3. Dedicated portal roles (faculty, student, parent, client)
  const primaryRole = roleSlugs[0];
  if (primaryRole) {
    const portalHome = getHomePathForRole(primaryRole);
    return NextResponse.redirect(`${origin}${portalHome}`);
  }

  // 4. All other Gmail users: keep them signed in and open the normal website!
  return NextResponse.redirect(`${origin}/`);
}
