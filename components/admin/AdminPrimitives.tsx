'use client';

import { useState, useEffect } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Hammer,
  MailCheck,
  X,
} from 'lucide-react';
import type { EnquiryStatus } from '@/lib/cms';

export function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B942] disabled:cursor-not-allowed disabled:opacity-40 ${
        checked
          ? 'border-[#F5B942] bg-[#F5B942]'
          : 'border-white/[0.14] bg-[#1C1C22] hover:border-white/[0.28]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full shadow-sm transition-transform duration-150 ${
          checked
            ? 'translate-x-[20px] bg-[#0C0C0E]'
            : 'translate-x-[2px] bg-[#9A9AA6]'
        }`}
      />
    </button>
  );
}

const STATUS_STYLE: Record<
  EnquiryStatus,
  { text: string; bg: string; icon: typeof Clock }
> = {
  New: {
    text: 'text-[#F5B942]',
    bg: 'bg-[#F5B942]/12',
    icon: Clock,
  },
  Contacted: {
    text: 'text-sky-300',
    bg: 'bg-sky-400/12',
    icon: MailCheck,
  },
  'In Progress': {
    text: 'text-indigo-300',
    bg: 'bg-indigo-400/12',
    icon: Hammer,
  },
  Completed: {
    text: 'text-emerald-300',
    bg: 'bg-emerald-400/12',
    icon: CheckCircle2,
  },
};

export function StatusLabel({ status }: { status: EnquiryStatus }) {
  const cfg = STATUS_STYLE[status] || STATUS_STYLE.New;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${cfg.text} ${cfg.bg}`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2} />
      <span>{status}</span>
    </span>
  );
}

export function ConfirmDeleteButton({
  onConfirm,
  label = 'Delete',
  className = '',
  compact = false,
}: {
  onConfirm: () => void | Promise<void>;
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(t);
  }, [armed]);

  if (armed) {
    return (
      <span className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={async (e) => {
            e.stopPropagation();
            setArmed(false);
            await onConfirm();
          }}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-rose-500 px-2.5 text-[11.5px] font-medium text-white transition-colors hover:bg-rose-400 whitespace-nowrap"
        >
          <Check className="h-3 w-3" />
          <span>Confirm</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setArmed(false);
          }}
          aria-label="Cancel delete"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[#9A9AA6] transition-colors hover:bg-white/[0.07] hover:text-[#F4F4F6]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setArmed(true);
      }}
      className={
        className ||
        `inline-flex cursor-pointer items-center justify-center rounded-[7px] text-[12.5px] font-medium text-[#9A9AA6] transition-colors hover:bg-rose-500/12 hover:text-rose-300 ${
          compact ? 'h-7 px-2' : 'h-8 px-2.5'
        }`
      }
    >
      {label}
    </button>
  );
}

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'error';
}

export function AdminToast({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isError = toast.tone === 'error';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-5 bottom-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-[10px] border bg-[#16161B] px-4 py-3 text-[13px] font-medium text-[#F4F4F6] shadow-[0_16px_40px_rgba(0,0,0,0.6)] sm:max-w-[460px] ${
        isError ? 'border-rose-500/35' : 'border-white/[0.12]'
      }`}
    >
      {isError ? (
        <X className="h-4 w-4 shrink-0 text-rose-400" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
      )}
      <span className="leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 cursor-pointer text-[#7A7A85] transition-colors hover:text-[#F4F4F6]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

export const SURFACE_CLASS =
  'rounded-[12px] border border-white/[0.08] bg-[#131317] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]';

export const INPUT_CLASS =
  'w-full rounded-[8px] border border-white/[0.1] bg-[#0E0E12] px-3.5 py-2 text-[13.5px] text-[#F4F4F6] placeholder:text-[#666672] transition-colors hover:border-white/[0.2] focus:border-[#F5B942]/75 focus:ring-2 focus:ring-[#F5B942]/12 focus:outline-none';

export const LABEL_CLASS =
  'block text-[12.5px] font-medium text-[#C8C8D2] mb-1.5';

export const BTN_PRIMARY =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#F5B942] px-4 text-[13px] font-semibold text-[#0C0C0E] whitespace-nowrap transition-colors hover:bg-[#F7C966] disabled:cursor-not-allowed disabled:opacity-50';

export const BTN_SECONDARY =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-white/[0.11] bg-[#1A1A20] px-3.5 text-[13px] font-medium text-[#F4F4F6] whitespace-nowrap transition-colors hover:border-white/[0.22] hover:bg-[#22222A] disabled:cursor-not-allowed disabled:opacity-50';

export const BTN_GHOST =
  'inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium text-[#9A9AA6] whitespace-nowrap transition-colors hover:bg-white/[0.06] hover:text-[#F4F4F6]';
