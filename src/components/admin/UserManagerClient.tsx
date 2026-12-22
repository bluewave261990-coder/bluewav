'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { getRoleLabel, ROLE_OPTIONS } from '@/lib/auth/roles';
import { DEFAULT_ADMIN_EMAIL } from '@/lib/auth/admin-config';

interface PreauthEntry {
  email: string;
  display_name: string | null;
  role_slug: string;
  created_at: string;
}

interface ProfileEntry {
  id: string;
  email: string | null;
  full_name: string | null;
  created_at: string;
  roles: string[];
}

export function UserManagerClient({
  initialPreauth,
  initialProfiles,
}: {
  initialPreauth: PreauthEntry[];
  initialProfiles: ProfileEntry[];
}) {
  const [preauth, setPreauth] = useState<PreauthEntry[]>(initialPreauth);
  const [profiles, setProfiles] = useState<ProfileEntry[]>(initialProfiles);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [roleSlug, setRoleSlug] = useState('academy_admin');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  async function refreshList() {
    const res = await fetch('/api/admin/users');
    if (res.ok) {
      const data = await res.json();
      setPreauth(data.preauthorized ?? []);
      setProfiles(data.profiles ?? []);
    }
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          display_name: displayName,
          role_slug: roleSlug,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ kind: 'err', text: data?.message || 'Could not add account.' });
        return;
      }
      setStatus({
        kind: 'ok',
        text: `${data.entry.email} assigned as ${getRoleLabel(data.entry.role_slug)}! When they sign in with Gmail, their panel opens automatically.`,
      });
      setEmail('');
      setDisplayName('');
      await refreshList();
    } catch {
      setStatus({ kind: 'err', text: 'Network error while saving account.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(targetEmail: string) {
    setStatus(null);
    const res = await fetch(`/api/admin/users?email=${encodeURIComponent(targetEmail)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus({ kind: 'err', text: data?.message || 'Could not remove account.' });
      return;
    }
    setStatus({ kind: 'ok', text: `Admin/staff access removed for ${targetEmail}.` });
    await refreshList();
  }

  return (
    <div className="space-y-8">
      {/* Add Sub-Admin / Staff Gmail */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-current/15 bg-[var(--surface-card)] p-5 space-y-5 sm:p-6"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-bw-primary" />
          <div>
            <h2 className="font-display text-lg font-bold">Add / Authorize Sub-Admin or Staff Gmail</h2>
            <p className="text-xs opacity-70">
              Any Gmail added here opens the Admin Panel (or assigned portal) automatically on Google Sign-In. All other Gmail users open the normal website.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium opacity-75">Gmail / Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@gmail.com"
              className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium opacity-75">Full Name (optional)</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Staff / Manager Name"
              className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium opacity-75">Access Role *</label>
            <select
              value={roleSlug}
              onChange={(e) => setRoleSlug(e.target.value)}
              className="w-full rounded-xl border border-current/15 bg-transparent px-4 py-2.5 text-sm focus:border-bw-primary focus:outline-none"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.slug} value={r.slug} className="text-black">
                  {r.label} ({r.group})
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-bw-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-bw-cyan hover:text-bw-midnight disabled:opacity-50"
        >
          <ShieldCheck className="h-4 w-4" />
          {saving ? 'Saving...' : 'Authorize Account'}
        </button>

        {status && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
              status.kind === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                : 'border-red-500/30 bg-red-500/10 text-red-400'
            }`}
          >
            {status.kind === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{status.text}</span>
          </div>
        )}
      </form>

      {/* Pre-Authorized Sub-Admins & Staff */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-bw-primary" />
          <h2 className="font-display text-lg font-bold">
            Authorized Admin &amp; Staff Accounts ({preauth.length})
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-current/15 bg-[var(--surface-card)]">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="border-b border-current/10 text-[11px] uppercase tracking-wider opacity-65">
              <tr>
                <th className="px-4 py-3">Gmail</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {preauth.map((row) => {
                const isPrimary = row.email.toLowerCase() === DEFAULT_ADMIN_EMAIL;
                return (
                  <tr key={row.email}>
                    <td className="px-4 py-3 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-bw-primary" />
                        {row.email}
                      </span>
                    </td>
                    <td className="px-4 py-3 opacity-80">{row.display_name || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-bw-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-bw-primary">
                        {getRoleLabel(row.role_slug)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isPrimary ? (
                        <span className="text-[11px] font-semibold opacity-60">Primary Owner</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRemove(row.email)}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Registered / Signed-In Users */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-bw-primary" />
          <h2 className="font-display text-lg font-bold">
            Signed-In Gmail Users ({profiles.length})
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-current/15 bg-[var(--surface-card)]">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="border-b border-current/10 text-[11px] uppercase tracking-wider opacity-65">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Active Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {profiles.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center opacity-65">
                    No users signed in yet.
                  </td>
                </tr>
              ) : (
                profiles.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium">{p.email || '—'}</td>
                    <td className="px-4 py-3 opacity-80">{p.full_name || '—'}</td>
                    <td className="px-4 py-3">
                      {p.roles.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {p.roles.map((r) => (
                            <span
                              key={r}
                              className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500"
                            >
                              {getRoleLabel(r)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="rounded-full bg-current/10 px-2.5 py-0.5 text-[11px] opacity-70">
                          Website Visitor
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
