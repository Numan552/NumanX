import React from 'react';
import { PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4FF] text-[#0062FF]">
        {icon ?? <PackageSearch className="h-7 w-7" />}
      </div>
      <h3 className="text-lg font-bold text-[#111827]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-zinc-500">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center rounded-full bg-[#0062FF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#004ED6] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center rounded-full bg-[#0062FF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#004ED6] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
