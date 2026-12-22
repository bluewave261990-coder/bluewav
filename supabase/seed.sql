-- ==============================================================================
-- Blue Waves Music Studio — Phase 1 Reference Seed Data
-- Contains ONLY structural system defaults, roles, permissions, and configurable
-- service/course catalog entries. ZERO fabricated testimonials, reviews, awards,
-- faculty credentials, equipment claims, or fake financial statistics.
-- ==============================================================================

-- 1. Organization (Single source of truth; owner updates real address/GSTIN in Settings)
INSERT INTO public.organizations (
  id, name, tagline_primary, tagline_secondary,
  currency, timezone, date_format, default_locale,
  primary_color, secondary_color, contact_email
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Blue Waves Music Studio',
  'Where Music Comes to Life.',
  'Create. Record. Learn. Inspire.',
  'INR', 'Asia/Kolkata', 'DD/MM/YYYY', 'en',
  '#0066FF', '#00D4FF', 'bluewave261990@gmail.com'
)
ON CONFLICT (id) DO NOTHING;

-- After first Google (Gmail) sign-in with bluewave261990@gmail.com, grant super_admin:
-- INSERT INTO public.user_roles (user_id, role_id)
-- SELECT p.id, r.id FROM public.profiles p CROSS JOIN public.roles r
-- WHERE lower(p.email) = 'bluewave261990@gmail.com' AND r.slug = 'super_admin'
-- ON CONFLICT DO NOTHING;

-- 2. Three Business Divisions
INSERT INTO public.business_divisions (id, organization_id, slug, name_en, name_hi, description_en, description_hi, sort_order)
VALUES
  ('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'music-production',
   'Blue Waves Music Production', 'ब्लू वेव्स म्यूजिक प्रोडक्शन',
   'Original songs, composition, arrangement, scoring, mixing, mastering, and complete audio production.',
   'मूल गीत, संगीत रचना, अरेंजमेंट, बैकग्राउंड स्कोर, मिक्सिंग, मास्टरिंग और संपूर्ण ऑडियो प्रोडक्शन।', 1),
  ('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', 'recording-studio',
   'Blue Waves Recording Studio', 'ब्लू वेव्स रिकॉर्डिंग स्टूडियो',
   'Vocal, instrument, multitrack, podcast, voice-over, dubbing, and live recording rooms.',
   'वोकल, वाद्य यंत्र, मल्टीट्रैक, पॉडकास्ट, वॉइस-ओवर, डबिंग और लाइव रिकॉर्डिंग स्टूडियो।', 2),
  ('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', 'music-academy',
   'Blue Waves Music Academy', 'ब्लू वेव्स म्यूजिक एकेडमी',
   'Structured vocal, instrumental, music theory, production, sound engineering, and DAW software education.',
   'गायन, वाद्य यंत्र, संगीत सिद्धांत, म्यूजिक प्रोडक्शन, साउंड इंजीनियरिंग और DAW सॉफ्टवेयर प्रशिक्षण।', 3)
ON CONFLICT (organization_id, slug) DO NOTHING;

-- 3. Default Primary Branch (Owner fills real address in /admin/settings)
INSERT INTO public.branches (id, organization_id, code, name, country, is_primary, is_active)
VALUES (
  '00000000-0000-0000-0000-000000000201',
  '00000000-0000-0000-0000-000000000001',
  'MAIN',
  'Main Studio & Academy',
  'India',
  true,
  true
)
ON CONFLICT (organization_id, code) DO NOTHING;

-- 4. Public System Settings Flags
INSERT INTO public.system_settings (organization_id, setting_key, setting_value, description, is_public)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'show_free_demo_cta', 'true'::jsonb, 'Show Book Free Demo Class CTA on public website', true),
  ('00000000-0000-0000-0000-000000000001', 'id_prefixes', '{"student":"BW","application":"APP","receipt":"BW-REC","invoice":"BW-INV","certificate":"BW-CERT","project":"BW-PRJ"}'::jsonb, 'Configurable document numbering prefixes', false),
  ('00000000-0000-0000-0000-000000000001', 'financial_year_start_month', '4'::jsonb, 'Indian financial year starts April (month 4)', false),
  ('00000000-0000-0000-0000-000000000001', 'gst_enabled', 'false'::jsonb, 'Toggle GST tax computation after owner provides GSTIN', false)
ON CONFLICT (organization_id, setting_key) DO NOTHING;

-- 5. All 10 System Roles
INSERT INTO public.roles (slug, name, description, is_system, requires_mfa)
VALUES
  ('super_admin', 'Super Admin', 'Complete authorized system control, configuration, user management, and reports.', true, true),
  ('academy_admin', 'Academy Admin', 'Manage admissions, students, courses, batches, faculty, and academy operations.', true, true),
  ('receptionist', 'Receptionist', 'Manage enquiries, admission applications, demo bookings, and studio requests.', true, false),
  ('accountant', 'Accountant', 'Manage fees, payments, invoices, expenses, payroll, and accounting reports.', true, true),
  ('faculty', 'Faculty', 'View assigned courses/students, mark attendance, manage lessons, assignments, and exams.', true, false),
  ('student', 'Student', 'View own profile, courses, timetable, attendance, fees, lessons, results, and certificates.', true, false),
  ('parent_guardian', 'Parent or Guardian', 'View authorized linked child records, attendance, fees, timetable, and progress.', true, false),
  ('studio_manager', 'Studio Manager', 'Manage studio rooms, bookings, engineers, clients, and equipment.', true, true),
  ('sound_engineer', 'Sound Engineer', 'View assigned recording sessions and production projects.', true, false),
  ('client', 'Client', 'View own bookings, quotations, invoices, project updates, and authorized delivery files.', true, false)
ON CONFLICT (slug) DO NOTHING;

-- 6. Granular Permissions (Representative Core Set across all modules)
INSERT INTO public.permissions (code, module, action, description)
VALUES
  ('cms.view', 'cms', 'view', 'View CMS drafts and pages'),
  ('cms.edit', 'cms', 'edit', 'Create and edit CMS content'),
  ('cms.publish', 'cms', 'publish', 'Publish or unpublish CMS content'),
  ('portfolio.view', 'portfolio', 'view', 'View portfolio drafts'),
  ('portfolio.edit', 'portfolio', 'edit', 'Manage music and video portfolio'),
  ('crm.view', 'crm', 'view', 'View enquiries and leads'),
  ('crm.create', 'crm', 'create', 'Create enquiries'),
  ('crm.edit', 'crm', 'edit', 'Update enquiries and follow-ups'),
  ('admissions.view', 'admissions', 'view', 'View admission applications'),
  ('admissions.approve', 'admissions', 'approve', 'Approve/reject admissions'),
  ('students.view', 'students', 'view', 'View student profiles'),
  ('students.edit', 'students', 'edit', 'Manage student records'),
  ('courses.view', 'courses', 'view', 'View course drafts'),
  ('courses.edit', 'courses', 'edit', 'Create and edit courses and syllabus'),
  ('attendance.view', 'attendance', 'view', 'View attendance records'),
  ('attendance.edit', 'attendance', 'edit', 'Mark and correct attendance'),
  ('fees.view', 'fees', 'view', 'View fee ledgers and installments'),
  ('fees.collect', 'fees', 'create', 'Record fee payments and receipts'),
  ('accounting.view', 'accounting', 'view', 'View accounts and reports'),
  ('accounting.post', 'accounting', 'approve', 'Post journal entries and reconciliations'),
  ('studio.view', 'studio', 'view', 'View studio rooms and bookings'),
  ('studio.edit', 'studio', 'edit', 'Manage rooms, bookings, and pricing'),
  ('production.view', 'production', 'view', 'View music production projects'),
  ('production.edit', 'production', 'edit', 'Manage production projects and milestones'),
  ('inventory.view', 'inventory', 'view', 'View equipment inventory'),
  ('inventory.edit', 'inventory', 'edit', 'Manage equipment OUT/IN and maintenance'),
  ('payroll.view', 'payroll', 'view', 'View payroll runs'),
  ('payroll.approve', 'payroll', 'approve', 'Approve payroll and payslips'),
  ('reports.view', 'reports', 'view', 'View analytics reports'),
  ('reports.export', 'reports', 'export', 'Export PDF/Excel/CSV reports'),
  ('users.view', 'users', 'view', 'View user accounts'),
  ('users.edit', 'users', 'edit', 'Manage user accounts'),
  ('roles.view', 'roles', 'view', 'View roles and permissions'),
  ('audit_logs.view', 'audit_logs', 'view', 'View immutable audit logs'),
  ('settings.view', 'settings', 'view', 'View system settings'),
  ('settings.edit', 'settings', 'edit', 'Edit system settings')
ON CONFLICT (code) DO NOTHING;

-- 7. Course Categories (Music + DAW Software)
INSERT INTO public.course_categories (id, organization_id, slug, name_en, name_hi, category_type, sort_order)
VALUES
  ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000001', 'vocals', 'Vocal & Singing', 'गायन एवं वोकल', 'music', 1),
  ('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000001', 'strings', 'Guitars & Strings', 'गिटार एवं स्ट्रिंग वाद्य', 'music', 2),
  ('00000000-0000-0000-0000-000000000303', '00000000-0000-0000-0000-000000000001', 'keys', 'Keyboard, Piano & Harmonium', 'कीबोर्ड, पियानो एवं हारमोनियम', 'music', 3),
  ('00000000-0000-0000-0000-000000000304', '00000000-0000-0000-0000-000000000001', 'percussion', 'Drums & Tabla', 'ड्रम एवं तबला', 'music', 4),
  ('00000000-0000-0000-0000-000000000305', '00000000-0000-0000-0000-000000000001', 'production-theory', 'Theory, Production & Engineering', 'संगीत सिद्धांत, प्रोडक्शन एवं इंजीनियरिंग', 'music', 5),
  ('00000000-0000-0000-0000-000000000306', '00000000-0000-0000-0000-000000000001', 'daw-software', 'DAW Software Training', 'DAW सॉफ्टवेयर प्रशिक्षण', 'software_daw', 6)
ON CONFLICT (organization_id, slug) DO NOTHING;

-- 8. All 21 Music Production Services (draft/toggleable; no fabricated prices!)
INSERT INTO public.website_services (organization_id, division_id, service_group, slug, name_en, is_quotation_only, is_active, status, sort_order)
SELECT '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', 'production', s.slug, s.name_en, true, true, 'published', s.ord
FROM (VALUES
  ('original-song-production', 'Original Song Production', 1),
  ('music-composition', 'Music Composition', 2),
  ('music-arrangement', 'Music Arrangement', 3),
  ('lyrics-writing', 'Lyrics Writing', 4),
  ('beat-production', 'Beat Production', 5),
  ('background-music', 'Background Music', 6),
  ('film-scoring', 'Film Scoring', 7),
  ('sound-design', 'Sound Design', 8),
  ('mixing', 'Mixing', 9),
  ('mastering', 'Mastering', 10),
  ('vocal-production', 'Vocal Production', 11),
  ('devotional-music-production', 'Devotional Music Production', 12),
  ('cover-song-production', 'Cover Song Production', 13),
  ('karaoke-track-creation', 'Karaoke Track Creation', 14),
  ('commercial-jingles', 'Commercial Jingles', 15),
  ('instrumental-music', 'Instrumental Music', 16),
  ('music-programming', 'Music Programming', 17),
  ('audio-editing', 'Audio Editing', 18),
  ('audio-restoration', 'Audio Restoration', 19),
  ('remix-production', 'Remix Production', 20),
  ('album-production', 'Album Production', 21)
) AS s(slug, name_en, ord)
ON CONFLICT (organization_id, slug) DO NOTHING;

-- 9. All 11 Recording Studio Services
INSERT INTO public.website_services (organization_id, division_id, service_group, slug, name_en, is_quotation_only, is_active, status, sort_order)
SELECT '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000102', 'recording', s.slug, s.name_en, true, true, 'published', s.ord
FROM (VALUES
  ('vocal-recording', 'Vocal Recording', 1),
  ('instrument-recording', 'Instrument Recording', 2),
  ('multitrack-recording', 'Multitrack Recording', 3),
  ('voice-over-recording', 'Voice-over Recording', 4),
  ('dubbing', 'Dubbing', 5),
  ('podcast-recording', 'Podcast Recording', 6),
  ('audiobook-recording', 'Audiobook Recording', 7),
  ('band-recording', 'Band Recording', 8),
  ('live-music-recording', 'Live Music Recording', 9),
  ('studio-audio-editing', 'Audio Editing', 10),
  ('mixing-and-mastering', 'Mixing and Mastering', 11)
) AS s(slug, name_en, ord)
ON CONFLICT (organization_id, slug) DO NOTHING;

-- 10. All 19 Music Courses + 6 DAW Software Courses (configurable fees left NULL until owner enters real pricing)
INSERT INTO public.courses (organization_id, division_id, category_id, course_code, slug, name_en, status, sort_order)
SELECT '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000103', c.cat_id, c.code, c.slug, c.name_en, 'published', c.ord
FROM (VALUES
  ('00000000-0000-0000-0000-000000000301'::uuid, 'CRS-VOC-01', 'vocal-and-singing', 'Vocal and Singing', 1),
  ('00000000-0000-0000-0000-000000000301'::uuid, 'CRS-VOC-02', 'hindustani-classical-music', 'Hindustani Classical Music', 2),
  ('00000000-0000-0000-0000-000000000301'::uuid, 'CRS-VOC-03', 'bollywood-singing', 'Bollywood Singing', 3),
  ('00000000-0000-0000-0000-000000000301'::uuid, 'CRS-VOC-04', 'western-singing', 'Western Singing', 4),
  ('00000000-0000-0000-0000-000000000301'::uuid, 'CRS-VOC-05', 'voice-training', 'Voice Training', 5),
  ('00000000-0000-0000-0000-000000000302'::uuid, 'CRS-STR-01', 'acoustic-guitar', 'Acoustic Guitar', 6),
  ('00000000-0000-0000-0000-000000000302'::uuid, 'CRS-STR-02', 'electric-guitar', 'Electric Guitar', 7),
  ('00000000-0000-0000-0000-000000000302'::uuid, 'CRS-STR-03', 'bass-guitar', 'Bass Guitar', 8),
  ('00000000-0000-0000-0000-000000000303'::uuid, 'CRS-KEY-01', 'keyboard', 'Keyboard', 9),
  ('00000000-0000-0000-0000-000000000303'::uuid, 'CRS-KEY-02', 'piano', 'Piano', 10),
  ('00000000-0000-0000-0000-000000000304'::uuid, 'CRS-PRC-01', 'drums', 'Drums', 11),
  ('00000000-0000-0000-0000-000000000304'::uuid, 'CRS-PRC-02', 'tabla', 'Tabla', 12),
  ('00000000-0000-0000-0000-000000000303'::uuid, 'CRS-KEY-03', 'harmonium', 'Harmonium', 13),
  ('00000000-0000-0000-0000-000000000305'::uuid, 'CRS-PRD-01', 'music-theory', 'Music Theory', 14),
  ('00000000-0000-0000-0000-000000000305'::uuid, 'CRS-PRD-02', 'music-composition-course', 'Music Composition', 15),
  ('00000000-0000-0000-0000-000000000305'::uuid, 'CRS-PRD-03', 'music-production-course', 'Music Production', 16),
  ('00000000-0000-0000-0000-000000000305'::uuid, 'CRS-PRD-04', 'sound-engineering', 'Sound Engineering', 17),
  ('00000000-0000-0000-0000-000000000305'::uuid, 'CRS-PRD-05', 'mixing-and-mastering-course', 'Mixing and Mastering', 18),
  ('00000000-0000-0000-0000-000000000305'::uuid, 'CRS-PRD-06', 'dj-and-electronic-music', 'DJ and Electronic Music', 19),
  ('00000000-0000-0000-0000-000000000306'::uuid, 'CRS-DAW-01', 'fl-studio', 'FL Studio', 20),
  ('00000000-0000-0000-0000-000000000306'::uuid, 'CRS-DAW-02', 'logic-pro', 'Logic Pro', 21),
  ('00000000-0000-0000-0000-000000000306'::uuid, 'CRS-DAW-03', 'ableton-live', 'Ableton Live', 22),
  ('00000000-0000-0000-0000-000000000306'::uuid, 'CRS-DAW-04', 'pro-tools', 'Pro Tools', 23),
  ('00000000-0000-0000-0000-000000000306'::uuid, 'CRS-DAW-05', 'cubase', 'Cubase', 24),
  ('00000000-0000-0000-0000-000000000306'::uuid, 'CRS-DAW-06', 'adobe-audition', 'Adobe Audition', 25)
) AS c(cat_id, code, slug, name_en, ord)
ON CONFLICT (organization_id, slug) DO NOTHING;

-- 11. Role-Permission Baseline Mappings
-- academy_admin
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'cms.view','cms.edit','crm.view','crm.create','crm.edit','admissions.view','admissions.approve',
  'students.view','students.edit','courses.view','courses.edit','attendance.view','attendance.edit',
  'fees.view','reports.view','reports.export'
) WHERE r.slug = 'academy_admin'
ON CONFLICT DO NOTHING;

-- receptionist
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'cms.view','crm.view','crm.create','crm.edit','admissions.view','students.view',
  'courses.view','attendance.view','fees.view','fees.collect','studio.view'
) WHERE r.slug = 'receptionist'
ON CONFLICT DO NOTHING;

-- accountant
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'fees.view','fees.collect','accounting.view','accounting.post','payroll.view','payroll.approve',
  'reports.view','reports.export','audit_logs.view','students.view','studio.view'
) WHERE r.slug = 'accountant'
ON CONFLICT DO NOTHING;

-- studio_manager
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'cms.view','cms.edit','portfolio.view','portfolio.edit','crm.view','crm.create','crm.edit',
  'studio.view','studio.edit','production.view','production.edit','inventory.view','inventory.edit',
  'attendance.view','attendance.edit','reports.view','reports.export'
) WHERE r.slug = 'studio_manager'
ON CONFLICT DO NOTHING;

-- sound_engineer
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r JOIN public.permissions p ON p.code IN (
  'portfolio.view','studio.view','production.view','production.edit','inventory.view'
) WHERE r.slug = 'sound_engineer'
ON CONFLICT DO NOTHING;
