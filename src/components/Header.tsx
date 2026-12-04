import { ArrowLeft, EllipsisVertical } from 'lucide-react';

export type TopTab = 'calendar' | 'timetables';

interface Props {
  tab: TopTab;
  onTabChange: (tab: TopTab) => void;
  onBack: () => void;
  onMenu: () => void;
}

export function Header({ tab, onTabChange, onBack, onMenu }: Props) {
  return (
    <header className="shrink-0 bg-[#1870E8] pt-[env(safe-area-inset-top)] text-white">
      <div className="relative flex h-[58px] items-center justify-between border-b border-white/15 px-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full active:bg-white/15"
        >
          <ArrowLeft className="h-[26px] w-[26px]" strokeWidth={2.25} />
        </button>
        <h1 className="pointer-events-none absolute inset-x-0 text-center text-[20px] font-semibold tracking-[-0.01em]">
          Timetables
        </h1>
        <button
          type="button"
          onClick={onMenu}
          aria-label="More options"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#125CC2] active:bg-[#0F4FA8]"
        >
          <EllipsisVertical className="h-6 w-6" strokeWidth={2.75} />
        </button>
      </div>

      <div className="flex gap-2 px-4 py-2.5">
        {(['calendar', 'timetables'] as const).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => onTabChange(t)}
              className={`h-[42px] flex-1 rounded-lg text-[16px] transition-colors ${
                active ? 'bg-white font-medium text-[#1870E8]' : 'bg-[#125CC2] text-white/95'
              }`}
            >
              {t === 'calendar' ? 'Calendar' : 'Timetables'}
            </button>
          );
        })}
      </div>
    </header>
  );
}
