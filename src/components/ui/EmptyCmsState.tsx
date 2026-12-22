import { Info } from 'lucide-react';
import { Link } from '@/i18n/routing';

interface EmptyCmsStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyCmsState({
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyCmsStateProps) {
  return (
    <div className="bw-card mx-auto max-w-2xl rounded-2xl p-8 text-center">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-bw-primary/15 text-bw-cyan">
        <Info className="h-5 w-5" />
      </div>
      <h3 className="font-display text-lg font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-bw-muted">{description}</p>
      {actionLabel && actionHref && (
        <div className="mt-6">
          <Link
            href={actionHref}
            className="inline-flex items-center rounded-full border border-bw-cyan/40 px-5 py-2 text-xs font-semibold text-bw-cyan hover:bg-bw-cyan hover:text-bw-midnight transition"
          >
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}
