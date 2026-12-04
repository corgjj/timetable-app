import { Inbox, Search } from 'lucide-react';
import type { ReactNode } from 'react';

export type NavTab = 'home' | 'search' | 'edit';

interface Props {
  active: NavTab;
  inboxCount: number;
  onHome: () => void;
  onSearch: () => void;
  onQuickAdd: () => void;
  onInbox: () => void;
  onMe: () => void;
}

function HomeGridIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[26px] w-[26px]" fill="currentColor">
      <rect x="2.5" y="2.5" width="8.5" height="8.5" rx="2" />
      <rect x="13" y="2.5" width="8.5" height="8.5" rx="2" />
      <rect x="2.5" y="13" width="8.5" height="8.5" rx="2" />
      <rect x="13" y="13" width="8.5" height="8.5" rx="2" />
    </svg>
  );
}

function NavItem({ label, active, onClick, children }: { label: string; active?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-[13px] ${
        active ? 'bg-[#EEF0F4] font-medium text-[#1870E8]' : 'text-[#111827]'
      }`}
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

export function BottomNav({ active, inboxCount, onHome, onSearch, onQuickAdd, onInbox, onMe }: Props) {
  return (
    <nav className="shrink-0 bg-white px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-1px_0_#E5E7EB,0_-4px_12px_rgba(17,24,39,0.04)]">
      <div className="flex items-center gap-1">
        <NavItem label="Home" active={active === 'home'} onClick={onHome}>
          <HomeGridIcon />
        </NavItem>
        <NavItem label="Search" active={active === 'search'} onClick={onSearch}>
          <Search className="h-[26px] w-[26px]" strokeWidth={3} />
        </NavItem>
        <NavItem label="Quick Add" active={active === 'edit'} onClick={onQuickAdd}>
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#111827] text-white">
            <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </NavItem>
        <NavItem label="Inbox" onClick={onInbox}>
          <span className="relative">
            <Inbox className="h-[26px] w-[26px]" strokeWidth={2.5} />
            {inboxCount > 0 && (
              <span className="absolute -right-3.5 -top-2.5 min-w-[22px] rounded-full bg-[#EF4444] px-1.5 text-center text-[12px] font-semibold leading-[20px] text-white">
                {inboxCount > 999 ? '999+' : inboxCount}
              </span>
            )}
          </span>
        </NavItem>
        <NavItem label="Me" onClick={onMe}>
          <span className="flex h-[28px] w-[28px] items-center justify-center rounded-full bg-gradient-to-br from-[#4B5563] to-[#1F2937] text-[11px] font-semibold text-white">
            ME
          </span>
        </NavItem>
      </div>
    </nav>
  );
}
