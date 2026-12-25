/** El emblema de SMI, engranaje y plato de torno, en un solo color plano. */
export function BrandMark({ className }: { className?: string }) {
  const teeth = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 64 64" className={`text-accent ${className ?? ""}`} fill="none" aria-hidden>
      {teeth.map((deg) => (
        <rect key={deg} x="29" y="3" width="6" height="9" rx="1.5" fill="currentColor" transform={`rotate(${deg} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="21" stroke="currentColor" strokeWidth="4" />
      {[0, 120, 240].map((deg) => (
        <rect key={deg} x="29.5" y="14" width="5" height="11" rx="1" fill="currentColor" transform={`rotate(${deg} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="4.5" fill="currentColor" />
    </svg>
  );
}
