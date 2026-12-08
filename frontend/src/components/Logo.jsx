/**
 * TaskFlow brand mark: an open progress orbit with a spark in its gap and a
 * check inside — "flow, measured". Used in the navbar, auth card and favicon.
 */
export default function Logo({ className = 'h-9 w-9' }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-[0.7rem] bg-gradient-to-br from-brand-400 via-brand-500 to-brand-600 text-white shadow-lg shadow-brand-500/30 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-[72%] w-[72%]">
        <path
          d="M21.5 6.5a11 11 0 1 1-11 0"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="16" cy="5.4" r="1.9" fill="currentColor" />
        <path
          d="m11.4 15.8 3.2 3.4 6.2-7"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
