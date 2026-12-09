import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-zinc-500 hover:text-[#0062FF] transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
          {item.to ? (
            <Link to={item.to} className="hover:text-[#0062FF] transition-colors font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-[#111827] font-semibold line-clamp-1">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
