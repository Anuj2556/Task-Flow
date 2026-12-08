import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function pad(value) {
  return String(value).padStart(2, '0');
}

function toISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromISO(iso) {
  if (!iso) return null;
  const [year, month, day] = iso.split('T')[0].split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date, delta) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function addDays(date, delta) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

function sameDay(a, b) {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Themed date picker.
 *
 * The native date input opens an OS-calendar that ignores the theme and can't
 * be rounded, so this renders a compact calendar in a portal instead — same
 * card radius, borders and graphite/emerald colours as the rest of the UI.
 */
export default function DatePicker({
  id,
  value,
  onChange,
  ariaLabel = 'Due date',
  placeholder = 'Set a due date',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const [viewDate, setViewDate] = useState(() => startOfMonth(fromISO(value) || new Date()));
  const [cursor, setCursor] = useState(() => fromISO(value) || new Date());
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const panelId = useId();

  const selected = fromISO(value);
  const today = new Date();
  const label = selected
    ? selected.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  function measureMenu() {
    const button = buttonRef.current;
    if (!button) return null;

    const rect = button.getBoundingClientRect();
    const margin = 8;
    const gap = 6;
    const width = Math.min(304, Math.max(280, Math.round(rect.width)));
    const estimatedHeight = 332;
    const opensUp =
      rect.bottom + gap + estimatedHeight > window.innerHeight - margin &&
      rect.top > estimatedHeight;

    return {
      position: 'fixed',
      left: Math.min(
        Math.max(margin, rect.left),
        Math.max(margin, window.innerWidth - width - margin),
      ),
      width,
      zIndex: 80,
      ...(opensUp
        ? { bottom: Math.round(window.innerHeight - rect.top + gap) }
        : { top: Math.round(rect.bottom + gap) }),
    };
  }

  function openPicker() {
    const base = fromISO(value) || new Date();
    setViewDate(startOfMonth(base));
    setCursor(base);
    setMenuStyle(measureMenu());
    setOpen(true);
  }

  function closePicker() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function commit(date) {
    if (!date) return;
    onChange(toISO(date));
    closePicker();
  }

  function moveCursor(delta) {
    const next = addDays(cursor, delta);
    setCursor(next);
    if (next.getMonth() !== viewDate.getMonth() || next.getFullYear() !== viewDate.getFullYear()) {
      setViewDate(startOfMonth(next));
    }
  }

  function shiftMonth(delta) {
    const nextView = addMonths(viewDate, delta);
    setViewDate(nextView);
    setCursor(new Date(nextView.getFullYear(), nextView.getMonth(), 1));
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        if (open) moveCursor(1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (open) moveCursor(-1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (open) moveCursor(7);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (open) moveCursor(-7);
        break;
      case 'PageDown':
        if (!open) return;
        event.preventDefault();
        shiftMonth(1);
        break;
      case 'PageUp':
        if (!open) return;
        event.preventDefault();
        shiftMonth(-1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (open) commit(cursor);
        else openPicker();
        break;
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        event.stopPropagation();
        closePicker();
        break;
      case 'Tab':
        if (open) setOpen(false);
        break;
      default:
        break;
    }
  }

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (buttonRef.current?.contains(event.target)) return;
      if (menuRef.current?.contains(event.target)) return;
      setOpen(false);
    }

    function reposition() {
      setMenuStyle(measureMenu());
    }

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const monthStart = startOfMonth(viewDate);
  const offset = (monthStart.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(monthStart.getFullYear(), monthStart.getMonth(), index - offset + 1);
    return {
      date,
      inMonth: date.getMonth() === monthStart.getMonth(),
    };
  });

  return (
    <>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openPicker())}
        onKeyDown={handleKeyDown}
        className={`relative flex h-[42px] w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-left text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-800 ${className}`}
      >
        <span className={selected ? 'truncate text-slate-900 dark:text-slate-100' : 'truncate text-slate-400 dark:text-slate-500'}>
          {label || placeholder}
        </span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 transition-colors ${
            open ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'
          }`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <rect x="3" y="4.5" width="14" height="12.5" rx="2.5" />
          <path d="M3 8.5h14M7 2.5v4M13 2.5v4" strokeLinecap="round" />
        </svg>
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            id={panelId}
            role="dialog"
            aria-modal="false"
            aria-label="Choose due date"
            style={menuStyle}
            onMouseDown={(event) => event.preventDefault()}
            className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10 ring-1 ring-black/5 animate-fade-in dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/50 dark:ring-white/5"
          >
            <div className="mb-2 flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m12 5-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100" aria-live="polite">
                {viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </p>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m8 5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <div className="mb-1 grid grid-cols-7 gap-0.5">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="flex h-7 items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5" role="grid" aria-label="Calendar days">
              {cells.map(({ date, inMonth }) => {
                const isSelected = sameDay(date, selected);
                const isToday = sameDay(date, today);
                const isCursor = sameDay(date, cursor);
                return (
                  <button
                    key={toISO(date)}
                    type="button"
                    aria-label={date.toLocaleDateString(undefined, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                    aria-selected={isSelected}
                    onMouseEnter={() => setCursor(date)}
                    onClick={() => commit(date)}
                    className={`flex h-8 w-full items-center justify-center rounded-lg text-xs transition-colors ${
                      isSelected
                        ? 'bg-brand-600 font-semibold text-white shadow-sm shadow-brand-500/30'
                        : inMonth
                        ? 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700'
                        : 'text-slate-300 hover:bg-slate-50 dark:text-slate-600 dark:hover:bg-slate-700/40'
                    } ${!isSelected && isToday ? 'font-semibold text-brand-700 ring-1 ring-inset ring-brand-500/50 dark:text-brand-300' : ''} ${
                      isCursor && !isSelected ? 'ring-1 ring-inset ring-brand-500/70' : ''
                    }`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
              <button
                type="button"
                onClick={() => commit(new Date())}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  closePicker();
                }}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                Clear
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
