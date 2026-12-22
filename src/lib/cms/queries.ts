import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  ACADEMY_COURSES,
  PRODUCTION_SERVICES,
  RECORDING_SERVICES,
  type CourseItem,
  type ServiceItem,
} from './catalog';

export interface PublicPortfolioTrack {
  id: string;
  category: string;
  title: string;
  artist_name: string;
  duration_seconds: number | null;
  artwork_url: string | null;
  audio_url: string | null;
  spotify_url: string | null;
  youtube_url: string | null;
}

export async function getPublicServices(group?: 'production' | 'recording'): Promise<ServiceItem[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let query = supabase
        .from('website_services')
        .select('slug,name_en,name_hi,service_group,short_description_en,short_description_hi,inclusions,estimated_duration,starting_price,thumbnail_url,is_quotation_only,is_featured')
        .eq('status', 'published')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (group) query = query.eq('service_group', group);
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          ...row,
          short_description_en: row.short_description_en ?? '',
          inclusions: Array.isArray(row.inclusions) ? row.inclusions : [],
        })) as ServiceItem[];
      }
    }
  } catch {
    // Graceful fallback to structural catalog before DB is connected
  }

  const all = [...PRODUCTION_SERVICES, ...RECORDING_SERVICES];
  return group ? all.filter((s) => s.service_group === group) : all;
}

export async function getPublicServiceBySlug(slug: string): Promise<ServiceItem | null> {
  const list = await getPublicServices();
  return list.find((s) => s.slug === slug) ?? null;
}

export async function getPublicCourses(): Promise<CourseItem[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('courses')
        .select('slug,course_code,name_en,name_hi,short_description_en,level_options,learning_modes,duration_label,monthly_fee,full_course_fee,thumbnail_url,is_featured,course_categories(slug,name_en,category_type)')
        .eq('status', 'published')
        .order('sort_order', { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((row) => {
          const cat = Array.isArray(row.course_categories)
            ? row.course_categories[0]
            : row.course_categories;
          return {
            slug: row.slug,
            course_code: row.course_code,
            name_en: row.name_en,
            name_hi: row.name_hi ?? undefined,
            category_slug: cat?.slug ?? 'general',
            category_label: cat?.name_en ?? 'Music Academy',
            category_type: cat?.category_type === 'software_daw' ? 'software_daw' : 'music',
            short_description_en: row.short_description_en ?? '',
            level_options: row.level_options ?? ['beginner', 'intermediate', 'advanced'],
            learning_modes: row.learning_modes ?? ['offline', 'online', 'hybrid'],
            duration_label: row.duration_label,
            monthly_fee: row.monthly_fee,
            full_course_fee: row.full_course_fee,
            thumbnail_url: row.thumbnail_url,
            is_featured: row.is_featured,
          };
        });
      }
    }
  } catch {
    // Graceful fallback
  }
  return ACADEMY_COURSES;
}

export async function getPublicCourseBySlug(slug: string): Promise<CourseItem | null> {
  const list = await getPublicCourses();
  return list.find((c) => c.slug === slug) ?? null;
}

export async function getPublishedPortfolioTracks(): Promise<PublicPortfolioTrack[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('portfolio_tracks')
      .select('id,category,title,artist_name,duration_seconds,artwork_url,audio_url,spotify_url,youtube_url')
      .eq('status', 'published')
      .eq('has_publication_consent', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return [];
    return data as PublicPortfolioTrack[];
  } catch {
    return [];
  }
}

export async function getPublishedTestimonials() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('testimonials')
      .select('id,author_name,author_role,quote_en,quote_hi,rating')
      .eq('status', 'published')
      .eq('is_verified', true)
      .eq('has_publication_consent', true)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedFaculty() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('public_faculty_profiles')
      .select('id,full_name,specialization,qualification,experience_summary,bio_en,bio_hi,photo_url,courses_taught')
      .eq('status', 'published')
      .eq('has_publication_consent', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedArtists() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('artist_profiles')
      .select('id,name,role_label,bio_en,bio_hi,photo_url,social_links')
      .eq('status', 'published')
      .eq('has_publication_consent', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedEvents() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('events')
      .select('id,slug,title_en,title_hi,description_en,event_type,start_at,end_at,venue,registration_fee,banner_url')
      .eq('status', 'published')
      .order('start_at', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedBlogPosts() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('blog_posts')
      .select('id,slug,title_en,title_hi,excerpt_en,body_en,cover_image_url,category,author_name,reading_time_minutes,published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedStudioRooms() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('studio_rooms')
      .select('id,slug,name_en,name_hi,description_en,max_capacity,equipment_summary,hourly_rate,half_day_rate,full_day_rate,thumbnail_url')
      .eq('status', 'published')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedPricingPackages() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('pricing_packages')
      .select('id,name_en,name_hi,description_en,price,billing_label,is_custom_quote,features_json,is_featured')
      .eq('status', 'published')
      .order('sort_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getPublishedLegalPage(slug: string) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('website_pages')
      .select('slug,title_en,title_hi,body_en,body_hi,updated_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getPublishedVideos() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('portfolio_videos')
      .select('id,category,title,description,thumbnail_url,youtube_url,video_url')
      .eq('status', 'published')
      .eq('has_publication_consent', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
