import { ArrowLeft, LifeBuoy } from 'lucide-react';
import type { PageRoute } from '../types';

interface SectionBackBarProps {
  backLabel: string;
  onBack: () => void;
  sectionTitle?: string;
  onEmergencyHelp?: () => void;
  currentPage?: PageRoute;
}

export function SectionBackBar({
  backLabel,
  onBack,
  sectionTitle,
  onEmergencyHelp,
  currentPage,
}: SectionBackBarProps) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3.5">
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-navy-900 transition-all hover:border-navy-900/50 hover:bg-slate-50 active:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        {sectionTitle && (
          <span className="text-xs font-medium text-slate-500 truncate">{sectionTitle}</span>
        )}
      </div>

      {onEmergencyHelp && currentPage !== 'get-help' && (
        <button
          type="button"
          onClick={onEmergencyHelp}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100/80 active:bg-amber-200/60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LifeBuoy className="h-3.5 w-3.5 text-amber-800 shrink-0" aria-hidden="true" />
          <span>Emergency Help</span>
        </button>
      )}
    </div>
  );
}
