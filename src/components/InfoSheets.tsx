import { PlusSquare, Share } from 'lucide-react';
import type { ResolvedEntry } from '../types';
import { formatShortDate } from '../lib/date';
import { THEMES } from '../lib/theme';
import { formatRange } from '../lib/time';
import { BottomSheet } from './BottomSheet';
import { TaskBadge } from './ClassCard';

export interface InboxItem {
  date: Date;
  item: ResolvedEntry;
}

export function InboxSheet({
  open,
  items,
  onClose,
  onPick,
}: {
  open: boolean;
  items: InboxItem[];
  onClose: () => void;
  onPick: (x: InboxItem) => void;
}) {
  return (
    <BottomSheet open={open} title="Tasks this week" onClose={onClose}>
      {items.length === 0 ? (
        <p className="py-10 text-center text-[15px] text-[#6B7280]">No task badges this week.</p>
      ) : (
        <ul className="space-y-2 pb-2">
          {items.map((x) => {
            const t = THEMES[x.item.entry.theme];
            return (
              <li key={`${x.date.toDateString()}-${x.item.entry.id}`}>
                <button
                  type="button"
                  onClick={() => onPick(x)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left"
                  style={{ backgroundColor: t.bg, borderColor: t.border }}
                >
                  <span className="min-w-0">
                    <span className="block text-[13px] text-[#4B5563]">
                      {formatShortDate(x.date)} · {formatRange(x.item.start, x.item.end)}
                    </span>
                    <span className="block truncate text-[15px] font-semibold text-[#111827]">{x.item.entry.subject}</span>
                  </span>
                  <TaskBadge count={x.item.entry.taskCount} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </BottomSheet>
  );
}

export function InstallHelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const steps = [
    { icon: <Share className="h-5 w-5 text-[#1870E8]" />, text: 'Open this page in Safari and tap the Share button.' },
    { icon: <PlusSquare className="h-5 w-5 text-[#1870E8]" />, text: 'Scroll down and choose “Add to Home Screen”.' },
    { icon: <span className="text-[15px] font-semibold text-[#1870E8]">Add</span>, text: 'Tap Add. The app opens full-screen, like a native app, and works offline.' },
  ];
  return (
    <BottomSheet open={open} title="Add to Home Screen" onClose={onClose}>
      <ol className="space-y-3 pb-3">
        {steps.map((s, i) => (
          <li key={i} className="flex items-center gap-3 rounded-xl bg-[#F8F9FB] p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-[#E5E7EB]">{s.icon}</span>
            <span className="text-[15px] text-[#374151]">{s.text}</span>
          </li>
        ))}
      </ol>
      <p className="pb-2 text-[13px] text-[#6B7280]">Your timetable is saved on this device. Use ⋮ → Export JSON to back it up or move it to another device.</p>
    </BottomSheet>
  );
}
