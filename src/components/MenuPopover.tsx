import { BellRing, Download, Eye, EyeOff, RotateCcw, Smartphone, Upload } from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface Props {
  open: boolean;
  showFreePeriods: boolean;
  onClose: () => void;
  onBellSchedule: () => void;
  onToggleFree: () => void;
  onExport: () => void;
  onImport: () => void;
  onReset: () => void;
  onInstallHelp: () => void;
}

function Item({ icon, label, danger, onClick }: { icon: ReactNode; label: string; danger?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] active:bg-[#F3F4F6] ${danger ? 'text-[#D9534F]' : 'text-[#111827]'}`}
    >
      <span className={danger ? 'text-[#D9534F]' : 'text-[#4B5563]'}>{icon}</span>
      {label}
    </button>
  );
}

/** The ⋮ dropdown in the header. */
export function MenuPopover({ open, showFreePeriods, onClose, onBellSchedule, onToggleFree, onExport, onImport, onReset, onInstallHelp }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const run = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const iconCls = 'h-[20px] w-[20px]';

  return (
    <div className="fixed inset-0 z-40 flex justify-center" onClick={onClose}>
      <div className="relative h-full w-full max-w-[430px]">
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className="animate-pop absolute right-3 top-[calc(env(safe-area-inset-top)+54px)] w-[250px] origin-top-right overflow-hidden rounded-2xl bg-white py-1.5 shadow-[0_12px_40px_rgba(17,24,39,0.22)] ring-1 ring-black/5"
        >
          <Item icon={<BellRing className={iconCls} />} label="Edit Bell Schedule" onClick={run(onBellSchedule)} />
          <Item
            icon={showFreePeriods ? <EyeOff className={iconCls} /> : <Eye className={iconCls} />}
            label={showFreePeriods ? 'Hide free periods' : 'Show free periods'}
            onClick={run(onToggleFree)}
          />
          <div className="my-1 border-t border-[#EEF0F3]" />
          <Item icon={<Download className={iconCls} />} label="Export JSON" onClick={run(onExport)} />
          <Item icon={<Upload className={iconCls} />} label="Import JSON" onClick={run(onImport)} />
          <Item icon={<Smartphone className={iconCls} />} label="Add to Home Screen" onClick={run(onInstallHelp)} />
          <div className="my-1 border-t border-[#EEF0F3]" />
          <Item icon={<RotateCcw className={iconCls} />} label="Reset to Default" danger onClick={run(onReset)} />
        </div>
      </div>
    </div>
  );
}
