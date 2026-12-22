export const ROLE_OPTIONS = [
  { slug: 'super_admin', label: 'Super Admin', group: 'Admin Panel', desc: 'Full system control & user management' },
  { slug: 'academy_admin', label: 'Academy Admin', group: 'Admin Panel', desc: 'Admissions, students, courses & batches' },
  { slug: 'receptionist', label: 'Receptionist', group: 'Admin Panel', desc: 'Enquiries, demos, admissions & bookings' },
  { slug: 'accountant', label: 'Accountant', group: 'Admin Panel', desc: 'Fees, receipts, payroll & accounting' },
  { slug: 'studio_manager', label: 'Studio Manager', group: 'Admin Panel', desc: 'Studio rooms, bookings & equipment' },
  { slug: 'sound_engineer', label: 'Sound Engineer', group: 'Admin Panel', desc: 'Assigned sessions & production projects' },
  { slug: 'faculty', label: 'Faculty', group: 'Portal', desc: 'Assigned batches, attendance & LMS' },
  { slug: 'student', label: 'Student', group: 'Portal', desc: 'Courses, attendance, fees & results' },
  { slug: 'parent_guardian', label: 'Parent / Guardian', group: 'Portal', desc: 'Linked child records & fees' },
  { slug: 'client', label: 'Client', group: 'Portal', desc: 'Bookings, projects & invoices' },
] as const;

export type SystemRoleSlug = (typeof ROLE_OPTIONS)[number]['slug'];

export const ADMIN_PANEL_ROLES = new Set<string>([
  'super_admin',
  'academy_admin',
  'receptionist',
  'accountant',
  'studio_manager',
  'sound_engineer',
]);

export function getHomePathForRole(roleSlug: string | null | undefined): string {
  if (!roleSlug) return '/';
  if (ADMIN_PANEL_ROLES.has(roleSlug)) return '/admin';
  if (roleSlug === 'faculty') return '/faculty-portal';
  if (roleSlug === 'student') return '/student';
  if (roleSlug === 'parent_guardian') return '/parent';
  if (roleSlug === 'client') return '/client';
  return '/';
}

export function getRoleLabel(slug: string): string {
  return ROLE_OPTIONS.find((r) => r.slug === slug)?.label ?? slug.replace(/_/g, ' ');
}
