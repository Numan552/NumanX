import { Link } from 'react-router-dom';
import { GitCompareArrows, X } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';

export function CompareFloatingBar() {
  const { items, removeCompare, clearCompare } = useCompare();
  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-3xl rounded-2xl border border-zinc-200 bg-white/95 backdrop-blur-md p-3 shadow-2xl shadow-zinc-900/15 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-3 py-1.5 text-xs font-bold text-[#0062FF] shrink-0">
            <GitCompareArrows className="h-4 w-4" />
            Compare ({items.length}/4)
          </span>
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-[#F7F8FA] pl-1.5 pr-2.5 py-1 shrink-0 max-w-[165px]"
            >
              <img src={item.image} alt={item.name} className="h-7 w-7 object-contain rounded" />
              <span className="text-[11px] font-semibold text-[#111827] truncate">{item.name}</span>
              <button
                type="button"
                onClick={() => removeCompare(item.id)}
                className="text-zinc-400 hover:text-rose-600 cursor-pointer"
                aria-label={`Remove ${item.name} from comparison`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs font-semibold text-zinc-500 hover:text-[#111827] px-2 py-1 cursor-pointer"
          >
            Clear
          </button>
          <Link
            to="/compare"
            className="rounded-full bg-[#0062FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#004ED6] transition-colors"
          >
            Compare Specs
          </Link>
        </div>
      </div>
    </div>
  );
}
