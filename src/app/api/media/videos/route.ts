import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ALLOWED_ADMIN_STAFF_ROLES, isAllowedAdminEmail } from '@/lib/auth/admin-config';
import {
  extractYouTubeId,
  getYouTubeThumbUrl,
  VIDEO_CATEGORIES,
} from '@/lib/media/youtube';

const ORG_ID = '00000000-0000-0000-0000-000000000001';
const ALLOWED_CATEGORIES = new Set<string>(VIDEO_CATEGORIES.map((c) => c.value));

async function checkAdmin(supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ code: 'UNAUTHORIZED', message: 'Please sign in first.' }, { status: 401 });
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
      return NextResponse.json({ code: 'FORBIDDEN', message: 'Admin access required.' }, { status: 403 });
    }
  }
  return null;
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ ok: true, videos: [] });

  const { data, error } = await supabase
    .from('portfolio_videos')
    .select('id,title,category,description,youtube_url,thumbnail_url,created_at')
    .eq('status', 'published')
    .eq('has_publication_consent', true)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, videos: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { code: 'NOT_CONFIGURED', message: 'Supabase database is not configured.' },
      { status: 503 }
    );
  }

  const denied = await checkAdmin(supabase);
  if (denied) return denied;

  const body = (await request.json().catch(() => ({}))) as {
    youtube_url?: string;
    title?: string;
    category?: string;
    description?: string;
  };

  const rawUrl = String(body.youtube_url || '').trim();
  const ytId = extractYouTubeId(rawUrl);
  if (!ytId) {
    return NextResponse.json(
      {
        code: 'INVALID_YOUTUBE_URL',
        message: 'Please paste a valid YouTube link (youtube.com/watch?v=..., youtu.be/..., or Shorts).',
      },
      { status: 400 }
    );
  }

  const title = String(body.title || '').trim();
  if (!title) {
    return NextResponse.json(
      { code: 'TITLE_REQUIRED', message: 'Please enter a song or video title.' },
      { status: 400 }
    );
  }

  const categoryRaw = String(body.category || 'music-videos');
  const category = ALLOWED_CATEGORIES.has(categoryRaw) ? categoryRaw : 'music-videos';
  const description = String(body.description || '').trim() || null;

  const { data: inserted, error } = await supabase
    .from('portfolio_videos')
    .insert({
      organization_id: ORG_ID,
      category,
      title: title.slice(0, 160),
      description: description ? description.slice(0, 500) : null,
      youtube_url: `https://www.youtube.com/watch?v=${ytId}`,
      thumbnail_url: getYouTubeThumbUrl(ytId),
      has_publication_consent: true,
      is_featured: true,
      status: 'published',
    })
    .select('id,title,category,description,youtube_url,thumbnail_url,created_at')
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { code: 'INSERT_FAILED', message: error?.message || 'Could not save video.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, video: inserted }, { status: 201 });
}
