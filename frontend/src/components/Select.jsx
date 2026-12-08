import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Height estimate used to decide whether the menu opens up or down.
const ITEM_HEIGHT = 38;

/**
 * Themed select.
 *
 * A native <select> can't be styled consistently: the arrow sits flush against
 * the edge, the popup ignores Tailwind, and it looks different on every OS.
 * This renders a real listbox in a portal so the small chevron lines up with
 * the date-picker icon and the option panel matches the app theme.
 */
export default function Select({
  id,
  value,
  onChange,
  options,
  variant = 'md',
  className = '',
  ariaLabel,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuStyle, setMenuStyle] = useState(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const listId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selected = options[selectedIndex];

  const sizeClasses =
    variant === 'sm'
      ? 'min-h-[36px] px-3 py-2 text-xs text-slate-700 sm:min-h-0 sm:py-1.5 sm:text-xs dark:text-slate-300'
      : 'px-3.5 py-2.5 text-sm text-slate-900';

  function measureMenu() {
    const button = buttonRef.current;
    if (!button) return null;

    const rect = button.getBoundingClientRect();
    const margin = 8;
    const gap = 6;
    const width = Math.max(Math.round(rect.width), variant === 'sm' ? 176 : 0);
    const estimatedHeight = Math.min(options.length * ITEM_HEIGHT + 12, 288);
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
      maxHeight: estimatedHeight,
      zIndex: 80,
      ...(opensUp
        ? { bottom: Math.round(window.innerHeight - rect.top + gap) }
        : { top: Math.round(rect.bottom + gap) }),
    };
  }

  function openMenu() {
    if (disabled) return;
    setActiveIndex(selectedIndex);
    setMenuStyle(measureMenu());
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
  }

  function commit(option) {
    if (!option) return;
    if (option.value !== value) onChange(option.value);
    closeMenu();
    buttonRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (disabled) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openMenu();
        else setActiveIndex((index) => Math.min(options.length - 1, index + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openMenu();
        else setActiveIndex((index) => Math.max(0, index - 1));
        break;
      case 'Home':
        if (!open) return;
        event.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        if (!open) return;
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (open) commit(options[activeIndex]);
        else openMenu();
        break;
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        event.stopPropagation();
        closeMenu();
        break;
      case 'Tab':
        if (open) closeMenu();
        break;
      default:
        break;
    }
  }

  // Close on outside press, and keep the portal anchored while the page scrolls.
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
  }, [open, options.length, variant]);

  // Keep the highlighted row visible when navigating with the keyboard.
  useEffect(() => {
    if (!open) return;
    const node = menuRef.current?.querySelector(`[data-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  return (
    <>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-option-${activeIndex}` : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        className={`relative flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white text-left outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 ${sizeClasses} ${className}`}
      >
        <span className="truncate">{selected?.label}</span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 dark:text-slate-500 ${
            open ? 'rotate-180 text-brand-600 dark:text-brand-400' : ''
          }`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 8 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={ariaLabel}
            style={menuStyle}
            onMouseDown={(event) => event.preventDefault()}
            className="nice-scroll overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10 ring-1 ring-black/5 animate-fade-in dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/50 dark:ring-white/5"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = index === activeIndex;
              return (
                <li
                  key={option.value || option.label}
                  id={`${listId}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  data-index={index}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => commit(option)}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    isActive ? 'bg-slate-100 dark:bg-slate-700/70' : ''
                  } ${
                    isSelected
                      ? 'font-semibold text-brand-700 dark:text-brand-300'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="flex-1 truncate">{option.label}</span>
                  {isSelected && (
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      aria-hidden="true"
                    >
                      <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
}
