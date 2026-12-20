'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';

interface ThemedSelectProps {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  error?: string;
}

export default function ThemedSelect({
  id,
  name,
  label,
  required = false,
  value,
  options,
  onChange,
  error,
}: ThemedSelectProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(0, options.indexOf(value))
  );
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const labelId = useId();

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const openMenu = () => {
    setHighlightedIndex(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };

  const selectOption = (option: string) => {
    onChange(option);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        openMenu();
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openMenu();
      } else {
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length
        );
      }
    } else if (event.key === 'Home' && open) {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End' && open) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) {
        const picked = options[highlightedIndex];
        if (picked) selectOption(picked);
      } else {
        openMenu();
      }
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'Tab' && open) {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <label
        id={labelId}
        htmlFor={id}
        className="block text-[13px] font-medium text-[#E5E5E5]"
      >
        {label}{' '}
        {required ? <span className="text-[#F5B942]">*</span> : null}
      </label>

      <input type="hidden" name={name} value={value} />

      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}`}
        aria-controls={listboxId}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`mt-2 flex w-full cursor-pointer items-center justify-between gap-3 border bg-[#0B0B0B] px-4 py-3 text-left text-[14.5px] text-[#F5F5F5] transition-colors duration-200 focus-visible:outline-none ${
          open
            ? 'border-[#F5B942]'
            : 'border-white/15 hover:border-white/30 focus:border-[#F5B942]'
        }`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#F5B942]' : 'text-[#A1A1A1]'
          }`}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 left-0 z-40 mt-1.5 max-h-68 divide-y divide-white/[0.06] overflow-y-auto border border-white/15 bg-[#111111] shadow-[0_20px_50px_rgba(0,0,0,0.72)]"
          >
            {options.map((option, index) => {
              const isSelected = option === value;
              const isHighlighted = index === highlightedIndex;
              return (
                <li
                  key={option}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => selectOption(option)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-[14px] transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#F5B942]/[0.12] font-medium text-[#F5B942]'
                      : isHighlighted
                        ? 'bg-white/[0.06] text-[#F5F5F5]'
                        : 'text-[#C8C8C8]'
                  }`}
                >
                  <span className="truncate">{option}</span>
                  {isSelected ? (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#F5B942]"
                      aria-hidden="true"
                    />
                  ) : null}
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[12px] text-[#F5B942]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
