import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/layout/AdminShell';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ALLOWED_ADMIN_STAFF_ROLES, isAllowedAdminEmail } from '@/lib/auth/admin-config';

export const metadata = {
  title: 'Admin Panel',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect('/login?next=/admin');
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
        redirect('/login?error=unauthorized_email');
      }
    }
  }

  return <AdminShell>{children}</AdminShell>;
}
