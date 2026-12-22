-- ==============================================================================
-- Migration 0002: Website CMS, Media Portfolio, Catalog & Public Enquiries
-- Modules 01, 02, 03, 04, 24 (Phase 1 Foundation)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Course Catalog Foundation (M04 / M08)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  category_type TEXT NOT NULL DEFAULT 'music' CHECK (category_type IN ('music', 'software_daw', 'workshop')),
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug)
);

CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  division_id UUID REFERENCES public.business_divisions(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.course_categories(id) ON DELETE SET NULL,
  course_code TEXT NOT NULL,
  slug TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT,
  short_description_en TEXT,
  short_description_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  thumbnail_url TEXT,
  level_options TEXT[] NOT NULL DEFAULT ARRAY['beginner', 'intermediate', 'advanced'],
  learning_modes TEXT[] NOT NULL DEFAULT ARRAY['offline', 'online', 'hybrid'],
  duration_label TEXT,
  total_sessions INT,
  session_duration_minutes INT,
  required_instruments TEXT,
  syllabus_summary JSONB NOT NULL DEFAULT '[]'::jsonb,
  admission_fee NUMERIC(12,2),
  monthly_fee NUMERIC(12,2),
  full_course_fee NUMERIC(12,2),
  certificate_eligible BOOLEAN NOT NULL DEFAULT true,
  max_capacity INT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug),
  UNIQUE (organization_id, course_code)
);

-- ------------------------------------------------------------------------------
-- Services Catalog (M02: 21 Production Services + M03: 11 Recording Services)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  division_id UUID NOT NULL REFERENCES public.business_divisions(id) ON DELETE RESTRICT,
  service_group TEXT NOT NULL CHECK (service_group IN ('production', 'recording')),
  slug TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT,
  short_description_en TEXT,
  short_description_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  thumbnail_url TEXT,
  sample_audio_url TEXT,
  sample_video_url TEXT,
  estimated_duration TEXT,
  starting_price NUMERIC(12,2),
  is_quotation_only BOOLEAN NOT NULL DEFAULT true,
  inclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug)
);

-- Studio Rooms (M03 Foundation)
CREATE TABLE IF NOT EXISTS public.studio_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  slug TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  max_capacity INT,
  equipment_summary JSONB NOT NULL DEFAULT '[]'::jsonb,
  hourly_rate NUMERIC(12,2),
  half_day_rate NUMERIC(12,2),
  full_day_rate NUMERIC(12,2),
  operating_hours JSONB NOT NULL DEFAULT '{}'::jsonb,
  thumbnail_url TEXT,
  gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug)
);

-- ------------------------------------------------------------------------------
-- CMS Pages, Sections & Banners (M01)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT,
  summary_en TEXT,
  summary_hi TEXT,
  body_en TEXT,
  body_hi TEXT,
  seo_title_en TEXT,
  seo_title_hi TEXT,
  seo_description_en TEXT,
  seo_description_hi TEXT,
  og_image_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  published_at TIMESTAMPTZ,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug)
);

CREATE TABLE IF NOT EXISTS public.website_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.website_pages(id) ON DELETE CASCADE,
  section_key TEXT NOT NULL,
  title_en TEXT,
  title_hi TEXT,
  content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (page_id, section_key)
);

CREATE TABLE IF NOT EXISTS public.website_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  placement TEXT NOT NULL DEFAULT 'home_hero',
  heading_en TEXT NOT NULL,
  heading_hi TEXT,
  subheading_en TEXT,
  subheading_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  image_url TEXT,
  video_url TEXT,
  cta_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- Media, Music Portfolio & Public Profiles (M24)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  bucket_category TEXT NOT NULL CHECK (bucket_category IN (
    'public-cms', 'public-portfolio', 'student-photos', 'admission-docs',
    'lms-content', 'student-submissions', 'client-projects', 'financial-docs',
    'certificates', 'employee-docs'
  )),
  storage_key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes >= 0),
  alt_text_en TEXT,
  alt_text_hi TEXT,
  is_public BOOLEAN NOT NULL DEFAULT false,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.portfolio_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  category TEXT NOT NULL CHECK (category IN (
    'original-songs', 'cover-songs', 'devotional-music', 'film-music',
    'instrumental-music', 'commercial-jingles', 'student-performances',
    'music-videos', 'studio-sessions'
  )),
  title TEXT NOT NULL,
  artist_name TEXT NOT NULL,
  duration_seconds INT,
  artwork_url TEXT,
  audio_url TEXT,
  waveform_peaks JSONB,
  spotify_url TEXT,
  youtube_url TEXT,
  credits JSONB NOT NULL DEFAULT '{}'::jsonb,
  has_publication_consent BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.playlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.playlist_tracks (
  playlist_id UUID NOT NULL REFERENCES public.playlists(id) ON DELETE CASCADE,
  track_id UUID NOT NULL REFERENCES public.portfolio_tracks(id) ON DELETE CASCADE,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (playlist_id, track_id)
);

CREATE TABLE IF NOT EXISTS public.portfolio_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  category TEXT NOT NULL CHECK (category IN (
    'original-songs', 'cover-songs', 'devotional-music', 'film-music',
    'instrumental-music', 'commercial-jingles', 'student-performances',
    'music-videos', 'studio-sessions'
  )),
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  youtube_url TEXT,
  video_url TEXT,
  has_publication_consent BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.artist_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  role_label TEXT,
  bio_en TEXT,
  bio_hi TEXT,
  photo_url TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  has_publication_consent BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Public-safe faculty showcase table (private payroll/contact rows live in Phase 3 faculty table)
CREATE TABLE IF NOT EXISTS public.public_faculty_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  full_name TEXT NOT NULL,
  specialization TEXT,
  qualification TEXT,
  experience_summary TEXT,
  bio_en TEXT,
  bio_hi TEXT,
  photo_url TEXT,
  courses_taught TEXT[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  has_publication_consent BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  author_name TEXT NOT NULL,
  author_role TEXT, -- e.g. 'Student', 'Parent', 'Recording Client'
  quote_en TEXT NOT NULL,
  quote_hi TEXT,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  has_publication_consent BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT,
  excerpt_en TEXT,
  excerpt_hi TEXT,
  body_en TEXT,
  body_hi TEXT,
  cover_image_url TEXT,
  category TEXT,
  author_name TEXT,
  reading_time_minutes INT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  published_at TIMESTAMPTZ,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug)
);

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  slug TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  event_type TEXT NOT NULL DEFAULT 'workshop' CHECK (event_type IN ('workshop', 'recital', 'masterclass', 'concert', 'event')),
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  venue TEXT,
  registration_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  max_seats INT,
  banner_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (organization_id, slug)
);

CREATE TABLE IF NOT EXISTS public.pricing_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE RESTRICT,
  division_id UUID REFERENCES public.business_divisions(id) ON DELETE RESTRICT,
  name_en TEXT NOT NULL,
  name_hi TEXT,
  description_en TEXT,
  description_hi TEXT,
  price NUMERIC(12,2),
  billing_label TEXT, -- e.g. 'per hour', 'per month', 'per song'
  is_custom_quote BOOLEAN NOT NULL DEFAULT false,
  features_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'published', 'unpublished', 'archived')),
  sort_order INT NOT NULL DEFAULT 0,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Public Contact / Demo / Studio / Career Enquiries (feeds Phase 2 CRM)
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  enquiry_type TEXT NOT NULL DEFAULT 'general' CHECK (enquiry_type IN ('general', 'academy', 'demo_class', 'studio_booking', 'production', 'career')),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  interested_in TEXT,
  preferred_timing TEXT,
  message TEXT,
  source TEXT NOT NULL DEFAULT 'website',
  consent_given BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_courses_org_status ON public.courses(organization_id, status, sort_order);
CREATE INDEX IF NOT EXISTS idx_courses_category ON public.courses(category_id);
CREATE INDEX IF NOT EXISTS idx_services_org_group_status ON public.website_services(organization_id, service_group, status, sort_order);
CREATE INDEX IF NOT EXISTS idx_pages_slug_published ON public.website_pages(slug, status) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_portfolio_tracks_cat_status ON public.portfolio_tracks(category, status, sort_order);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status_pub ON public.blog_posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_enquiries_status ON public.contact_enquiries(status, created_at DESC);

-- Triggers
CREATE TRIGGER trg_courses_updated_at BEFORE UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_services_updated_at BEFORE UPDATE ON public.website_services FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_studio_rooms_updated_at BEFORE UPDATE ON public.studio_rooms FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_website_pages_updated_at BEFORE UPDATE ON public.website_pages FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_website_banners_updated_at BEFORE UPDATE ON public.website_banners FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_portfolio_tracks_updated_at BEFORE UPDATE ON public.portfolio_tracks FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- ------------------------------------------------------------------------------
-- Enable RLS on ALL Phase 1 CMS/Catalog Tables
-- ------------------------------------------------------------------------------
ALTER TABLE public.course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playlist_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_faculty_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;

-- Public read (published / active only) + CMS Admin full control
CREATE POLICY "course_categories_public" ON public.course_categories FOR SELECT TO anon, authenticated USING (is_active = true OR private.has_permission('courses.view'));
CREATE POLICY "course_categories_admin" ON public.course_categories FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

CREATE POLICY "courses_public" ON public.courses FOR SELECT TO anon, authenticated USING (status = 'published' OR private.has_permission('courses.view'));
CREATE POLICY "courses_admin" ON public.courses FOR ALL TO authenticated USING (private.has_permission('courses.edit')) WITH CHECK (private.has_permission('courses.edit'));

CREATE POLICY "services_public" ON public.website_services FOR SELECT TO anon, authenticated USING ((status = 'published' AND is_active = true) OR private.has_permission('cms.view'));
CREATE POLICY "services_admin" ON public.website_services FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "studio_rooms_public" ON public.studio_rooms FOR SELECT TO anon, authenticated USING ((status = 'published' AND is_active = true) OR private.has_permission('studio.view'));
CREATE POLICY "studio_rooms_admin" ON public.studio_rooms FOR ALL TO authenticated USING (private.has_permission('studio.edit')) WITH CHECK (private.has_permission('studio.edit'));

CREATE POLICY "pages_public" ON public.website_pages FOR SELECT TO anon, authenticated USING (status = 'published' OR private.has_permission('cms.view'));
CREATE POLICY "pages_admin" ON public.website_pages FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "sections_public" ON public.website_sections FOR SELECT TO anon, authenticated USING (is_visible = true OR private.has_permission('cms.view'));
CREATE POLICY "sections_admin" ON public.website_sections FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "banners_public" ON public.website_banners FOR SELECT TO anon, authenticated USING (status = 'published' OR private.has_permission('cms.view'));
CREATE POLICY "banners_admin" ON public.website_banners FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "media_public_only" ON public.media_assets FOR SELECT TO anon, authenticated USING (is_public = true OR private.has_permission('cms.view'));
CREATE POLICY "media_admin" ON public.media_assets FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "tracks_public" ON public.portfolio_tracks FOR SELECT TO anon, authenticated USING ((status = 'published' AND has_publication_consent = true) OR private.has_permission('portfolio.view'));
CREATE POLICY "tracks_admin" ON public.portfolio_tracks FOR ALL TO authenticated USING (private.has_permission('portfolio.edit')) WITH CHECK (private.has_permission('portfolio.edit'));

CREATE POLICY "playlists_public" ON public.playlists FOR SELECT TO anon, authenticated USING (status = 'published' OR private.has_permission('portfolio.view'));
CREATE POLICY "playlists_admin" ON public.playlists FOR ALL TO authenticated USING (private.has_permission('portfolio.edit')) WITH CHECK (private.has_permission('portfolio.edit'));

CREATE POLICY "playlist_tracks_public" ON public.playlist_tracks FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "playlist_tracks_admin" ON public.playlist_tracks FOR ALL TO authenticated USING (private.has_permission('portfolio.edit')) WITH CHECK (private.has_permission('portfolio.edit'));

CREATE POLICY "videos_public" ON public.portfolio_videos FOR SELECT TO anon, authenticated USING ((status = 'published' AND has_publication_consent = true) OR private.has_permission('portfolio.view'));
CREATE POLICY "videos_admin" ON public.portfolio_videos FOR ALL TO authenticated USING (private.has_permission('portfolio.edit')) WITH CHECK (private.has_permission('portfolio.edit'));

CREATE POLICY "artists_public" ON public.artist_profiles FOR SELECT TO anon, authenticated USING ((status = 'published' AND has_publication_consent = true) OR private.has_permission('cms.view'));
CREATE POLICY "artists_admin" ON public.artist_profiles FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "public_faculty_public" ON public.public_faculty_profiles FOR SELECT TO anon, authenticated USING ((status = 'published' AND has_publication_consent = true) OR private.has_permission('cms.view'));
CREATE POLICY "public_faculty_admin" ON public.public_faculty_profiles FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "testimonials_public" ON public.testimonials FOR SELECT TO anon, authenticated USING ((status = 'published' AND is_verified = true AND has_publication_consent = true) OR private.has_permission('cms.view'));
CREATE POLICY "testimonials_admin" ON public.testimonials FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "blog_public" ON public.blog_posts FOR SELECT TO anon, authenticated USING (status = 'published' OR private.has_permission('cms.view'));
CREATE POLICY "blog_admin" ON public.blog_posts FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "events_public" ON public.events FOR SELECT TO anon, authenticated USING (status = 'published' OR private.has_permission('cms.view'));
CREATE POLICY "events_admin" ON public.events FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

CREATE POLICY "pricing_public" ON public.pricing_packages FOR SELECT TO anon, authenticated USING (status = 'published' OR private.has_permission('cms.view'));
CREATE POLICY "pricing_admin" ON public.pricing_packages FOR ALL TO authenticated USING (private.has_permission('cms.edit')) WITH CHECK (private.has_permission('cms.edit'));

-- Public Enquiries: anonymous INSERT allowed ONLY for new enquiries with consent
CREATE POLICY "enquiries_public_insert" ON public.contact_enquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'new' AND consent_given = true);
CREATE POLICY "enquiries_staff_read" ON public.contact_enquiries
  FOR SELECT TO authenticated USING (private.has_permission('crm.view'));
CREATE POLICY "enquiries_staff_update" ON public.contact_enquiries
  FOR UPDATE TO authenticated
  USING (private.has_permission('crm.edit'))
  WITH CHECK (private.has_permission('crm.edit'));
