import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  danger?: boolean;
  dividerAbove?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  options: DropdownOption[];
  value?: string;
  onSelect: (value: string) => void;
  align?: 'left' | 'right';
  placement?: 'bottom' | 'top';
  fullWidth?: boolean;
  widthClass?: string;
  header?: string;
  ariaLabel?: string;
}

export function Dropdown({
  trigger,
  options,
  value,
  onSelect,
  align = 'left',
  placement = 'bottom',
  fullWidth = false,
  widthClass = 'w-48',
  header,
  ariaLabel,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`relative ${fullWidth ? 'flex w-full' : 'inline-flex'}`}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            setOpen((v) => !v);
          }
        }}
        className={`cursor-pointer ${fullWidth ? 'flex w-full' : 'inline-flex'}`}
      >
        {trigger}
      </div>

      {open && (
        <div
          role="menu"
          className={`tf-popover animate-popover-in absolute z-50 ${widthClass} rounded-lg p-1 ${
            placement === 'top' ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]'
          } ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {header && (
            <div className="px-2.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
              {header}
            </div>
          )}
          <div className="max-h-64 overflow-y-auto">
            {options.map((opt) => {
              const isSelected = value !== undefined && opt.value === value;
              return (
                <React.Fragment key={opt.value}>
                  {opt.dividerAbove && <div className="my-1 h-px bg-[var(--border-subtle)]" />}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelect(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12.5px] transition-colors ${
                      opt.danger
                        ? 'text-[var(--danger)] hover:bg-[var(--danger-subtle)]'
                        : isSelected
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-medium'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.icon && <span className="shrink-0 flex items-center">{opt.icon}</span>}
                    <span className="flex-1 min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.description && (
                        <span className="block truncate text-[11px] font-normal text-[var(--text-tertiary)]">
                          {opt.description}
                        </span>
                      )}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
