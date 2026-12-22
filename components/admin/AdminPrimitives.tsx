'use client';

import { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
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
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B942] disabled:cursor-not-allowed disabled:opacity-40 ${
        checked
          ? 'border-[#F5B942] bg-[#F5B942]'
          : 'border-white/15 bg-[#1F1F23] hover:border-white/30'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full transition-transform duration-150 ${
          checked
            ? 'translate-x-[18px] bg-[#0A0A0B]'
            : 'translate-x-[2px] bg-[#8E8E93]'
        }`}
      />
    </button>
  );
}

const STATUS_STYLE: Record<EnquiryStatus, { text: string; dot: string }> = {
  New: { text: 'text-[#F5B942]', dot: 'bg-[#F5B942]' },
  Contacted: { text: 'text-sky-400', dot: 'bg-sky-400' },
  'In Progress': { text: 'text-indigo-300', dot: 'bg-indigo-300' },
  Completed: { text: 'text-emerald-400', dot: 'bg-emerald-400' },
};

/**
 * Unboxed status text indicator for tables and inbox lists.
 */
export function StatusLabel({ status }: { status: EnquiryStatus }) {
  const cfg = STATUS_STYLE[status] || STATUS_STYLE.New;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium whitespace-nowrap ${cfg.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

/**
 * Inline two-click delete confirmation — replaces jarring window.confirm().
 */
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
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[5px] bg-rose-500/90 px-2.5 text-[11.5px] font-medium text-white transition-colors hover:bg-rose-500 whitespace-nowrap"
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
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[5px] text-[#8E8E93] transition-colors hover:bg-white/[0.06] hover:text-[#EDEDEF]"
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
        `inline-flex cursor-pointer items-center justify-center rounded-[5px] text-[12.5px] text-[#8E8E93] transition-colors hover:bg-rose-500/10 hover:text-rose-400 ${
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
      className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-md border border-white/12 bg-[#161619] px-4 py-2.5 text-[13px] text-[#EDEDEF] shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isError ? 'bg-rose-400' : 'bg-emerald-400'
        }`}
        aria-hidden="true"
      />
      <span>{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 cursor-pointer text-[#71717A] transition-colors hover:text-[#EDEDEF]"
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
    const diffHrs = Math.floor(diffMs / 3600000);
    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

export const INPUT_CLASS =
  'w-full rounded-[6px] border border-white/[0.1] bg-[#0F0F11] px-3 py-2 text-[13.5px] text-[#EDEDEF] placeholder:text-[#5E5E66] transition-colors hover:border-white/[0.18] focus:border-[#F5B942]/70 focus:outline-none';

export const LABEL_CLASS =
  'block text-[12.5px] font-medium text-[#C8C8CE] mb-1.5';

export const BTN_PRIMARY =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] bg-[#F5B942] px-3.5 text-[13px] font-semibold text-[#0A0A0B] whitespace-nowrap transition-colors hover:bg-[#F7C966] disabled:cursor-not-allowed disabled:opacity-50';

export const BTN_SECONDARY =
  'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] border border-white/[0.1] bg-[#161619] px-3.5 text-[13px] font-medium text-[#EDEDEF] whitespace-nowrap transition-colors hover:border-white/[0.2] hover:bg-[#1C1C20] disabled:cursor-not-allowed disabled:opacity-50';

export const BTN_GHOST =
  'inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] px-2.5 text-[12.5px] font-medium text-[#8E8E93] whitespace-nowrap transition-colors hover:bg-white/[0.05] hover:text-[#EDEDEF]';
