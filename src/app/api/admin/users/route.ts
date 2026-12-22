import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DEFAULT_ADMIN_EMAIL, isAllowedAdminEmail } from '@/lib/auth/admin-config';
import { ROLE_OPTIONS } from '@/lib/auth/roles';

const ALLOWED_ROLE_SLUGS = new Set<string>(ROLE_OPTIONS.map((r) => r.slug));

async function requireSuperAdmin(supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false as const, res: NextResponse.json({ message: 'Please sign in first.' }, { status: 401 }) };
  }
  if (isAllowedAdminEmail(user.email)) {
    return { ok: true as const, user };
  }
  const { data: roleRows } = await supabase
    .from('user_roles')
    .select('roles(slug)')
    .eq('user_id', user.id);
  const isSuper = (roleRows ?? []).some((row) => {
    const role = Array.isArray(row.roles) ? row.roles[0] : row.roles;
    return role?.slug === 'super_admin';
  });
  if (!isSuper) {
    return {
      ok: false as const,
      res: NextResponse.json({ message: 'Only Super Admin can manage accounts.' }, { status: 403 }),
    };
  }
  return { ok: true as const, user };
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, preauthorized: [], profiles: [] });
  }
  const auth = await requireSuperAdmin(supabase);
  if (!auth.ok) return auth.res;

  const [preauthRes, profilesRes] = await Promise.all([
    supabase
      .from('authorized_email_roles')
      .select('email,display_name,role_slug,created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('profiles')
      .select('id,email,full_name,created_at,user_roles(roles(slug))')
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const profiles = (profilesRes.data ?? []).map((p) => {
    const roles = (Array.isArray(p.user_roles) ? p.user_roles : [])
      .map((ur) => {
        const r = Array.isArray(ur.roles) ? ur.roles[0] : ur.roles;
        return r?.slug;
      })
      .filter((s): s is string => Boolean(s));
    return {
      id: p.id,
      email: p.email,
      full_name: p.full_name,
      created_at: p.created_at,
      roles,
    };
  });

  return NextResponse.json({
    ok: true,
    preauthorized: preauthRes.data ?? [],
    profiles,
  });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ message: 'Database not configured.' }, { status: 503 });
  }
  const auth = await requireSuperAdmin(supabase);
  if (!auth.ok) return auth.res;

  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    display_name?: string;
    role_slug?: string;
  };

  const email = String(body.email || '').trim().toLowerCase();
  const displayName = String(body.display_name || '').trim().slice(0, 120) || null;
  const roleSlug = String(body.role_slug || '').trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: 'Enter a valid Gmail / email address.' }, { status: 400 });
  }
  if (!ALLOWED_ROLE_SLUGS.has(roleSlug)) {
    return NextResponse.json({ message: 'Select a valid role.' }, { status: 400 });
  }

  // Upsert into pre-authorized list (works even BEFORE the user logs in for the first time!)
  const { data: saved, error: upsertErr } = await supabase
    .from('authorized_email_roles')
    .upsert(
      {
        email,
        display_name: displayName,
        role_slug: roleSlug,
        added_by: auth.user.id,
      },
      { onConflict: 'email' }
    )
    .select('email,display_name,role_slug,created_at')
    .single();

  if (upsertErr || !saved) {
    return NextResponse.json(
      { message: upsertErr?.message || 'Could not save authorized account.' },
      { status: 500 }
    );
  }

  // If this email already has a signed-in profile, immediately sync their active DB role too!
  const [{ data: existingProfile }, { data: roleRow }] = await Promise.all([
    supabase.from('profiles').select('id').ilike('email', email).maybeSingle(),
    supabase.from('roles').select('id').eq('slug', roleSlug).maybeSingle(),
  ]);

  if (existingProfile?.id && roleRow?.id) {
    await supabase
      .from('user_roles')
      .upsert(
        { user_id: existingProfile.id, role_id: roleRow.id },
        { onConflict: 'user_id,role_id' }
      );
  }

  return NextResponse.json({ ok: true, entry: saved }, { status: 201 });
}

export async function DELETE(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ message: 'Database not configured.' }, { status: 503 });
  }
  const auth = await requireSuperAdmin(supabase);
  if (!auth.ok) return auth.res;

  const { searchParams } = new URL(request.url);
  const email = String(searchParams.get('email') || '').trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ message: 'Email required.' }, { status: 400 });
  }
  if (email === DEFAULT_ADMIN_EMAIL) {
    return NextResponse.json(
      { message: 'Primary Super Admin account cannot be removed.' },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from('authorized_email_roles')
    .delete()
    .eq('email', email);

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  // Also clear staff role links if profile already exists
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .ilike('email', email)
    .maybeSingle();

  if (existingProfile?.id) {
    await supabase.from('user_roles').delete().eq('user_id', existingProfile.id);
  }

  return NextResponse.json({ ok: true });
}
