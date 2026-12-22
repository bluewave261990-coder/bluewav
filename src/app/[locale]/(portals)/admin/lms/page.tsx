import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminLmsPage() {
  const supabase = await createSupabaseServerClient();
  let materials: Array<{ id: string; title: string; material_type: string; is_published: boolean }> = [];
  if (supabase) {
    const { data } = await supabase.from('learning_materials').select('id,title,material_type,is_published').order('created_at', { ascending: false }).limit(50);
    materials = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Learning Management System (Module 13)</h1>
        <p className="mt-1 text-sm opacity-70">Private, enrollment-gated lessons, practice tracks, PDF notes, and live class links served strictly via signed URLs.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {materials.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {materials.map((m) => (
              <li key={m.id} className="flex justify-between rounded-xl border border-current/10 p-3">
                <span><strong>{m.title}</strong> <span className="text-xs opacity-65">({m.material_type.replace(/_/g, ' ')})</span></span>
                <span className="text-xs font-semibold text-bw-primary">{m.is_published ? 'Published' : 'Draft'}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No LMS lessons uploaded yet.</p>
        )}
      </div>
    </div>
  );
}
