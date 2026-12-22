import { createSupabaseServerClient } from '@/lib/supabase/server';
import { UserManagerClient } from '@/components/admin/UserManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  let preauth: Array<{
    email: string;
    display_name: string | null;
    role_slug: string;
    created_at: string;
  }> = [];
  let profiles: Array<{
    id: string;
    email: string | null;
    full_name: string | null;
    created_at: string;
    roles: string[];
  }> = [];

  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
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

      preauth = preauthRes.data ?? [];
      profiles = (profilesRes.data ?? []).map((p) => {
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
    }
  } catch {
    preauth = [];
    profiles = [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">User &amp; Sub-Admin Management</h1>
        <p className="mt-1 text-sm opacity-70">
          Add Gmail accounts as Sub-Admins, Academy Admins, Receptionists, Accountants, Faculty, Students, or Clients. Normal Gmail visitors stay on the public website.
        </p>
      </div>
      <UserManagerClient initialPreauth={preauth} initialProfiles={profiles} />
    </div>
  );
}
