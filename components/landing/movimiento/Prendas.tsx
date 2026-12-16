/** Prendas dibujadas en SVG (heredan el color con `currentColor`). Decorativas. */

export function Calcetin({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 36" aria-hidden className={className}>
      <path d="M9 2h11v15c0 2 1 3 3 4l4 2c3 1.5 4 5 2 8s-5 3-8 2l-9-4c-3-1.5-4-4-4-7V2z" fill="currentColor" />
      <path d="M9 5h11M9 9h11" stroke="white" strokeOpacity=".7" strokeWidth="2" />
      <path d="M20 31c-2-.6-3.4-2-3.6-4" stroke="white" strokeOpacity=".35" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Polera({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 36" aria-hidden className={className}>
      <path d="M14 2 4 7l4 8 4-2v21h16V13l4 2 4-8-10-5c-1 3-4 5-6 5s-5-2-6-5z" fill="currentColor" />
      <path d="M14 2c1 3 4 5 6 5s5-2 6-5" stroke="white" strokeOpacity=".5" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function Toalla({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 24" aria-hidden className={className}>
      <rect x="2" y="3" width="26" height="16" rx="3" fill="currentColor" />
      <path d="M2 8h26" stroke="white" strokeOpacity=".55" strokeWidth="1.6" />
      <path d="M5 19v3M9 19v3M13 19v3M17 19v3M21 19v3M25 19v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
