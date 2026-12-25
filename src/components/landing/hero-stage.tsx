/**
 * Hero backdrop rendered on the server: a drawn lathe chuck and gear train en
 * líneas de plano. It is the first paint, the reduced-motion version and the
 * fallback if WebGL is unavailable; the 3D workshop fades in over it.
 */
export function HeroStage() {
  const teeth = Array.from({ length: 28 }, (_, i) => (i * 360) / 28);
  const small = Array.from({ length: 14 }, (_, i) => (i * 360) / 14);
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <svg viewBox="0 0 800 600" className="absolute right-[-12%] top-1/2 h-[min(92svh,820px)] -translate-y-1/2 opacity-70 sm:right-[-4%]" fill="none">
        <defs>
          <radialGradient id="poster-chuck" cx="50%" cy="45%" r="60%">
            <stop offset="0" stopColor="#c4c8cc" stopOpacity="0.55" />
            <stop offset="1" stopColor="#26292d" stopOpacity="0.15" />
          </radialGradient>
        </defs>
        {/* Big gear */}
        <g transform="translate(470 300)" stroke="#4a4d53" strokeWidth="2">
          {teeth.map((d) => (
            <rect key={d} x="-9" y="-196" width="18" height="26" rx="3" transform={`rotate(${d})`} fill="#26292d" />
          ))}
          <circle r="172" fill="#191a1d" />
          <circle r="120" stroke="#4a4d53" strokeDasharray="6 8" />
          <circle r="34" stroke="#686c73" strokeWidth="3" />
        </g>
        {/* Lathe chuck in front, three jaws */}
        <g transform="translate(300 330)">
          <circle r="132" fill="url(#poster-chuck)" stroke="#8d9197" strokeWidth="3" />
          <circle r="96" stroke="#686c73" strokeOpacity="0.6" strokeDasharray="3 6" />
          {[0, 120, 240].map((d) => (
            <rect key={d} x="-16" y="-122" width="32" height="70" rx="5" fill="#686c73" stroke="#c4c8cc" strokeWidth="1.5" transform={`rotate(${d})`} />
          ))}
          <circle r="26" fill="#c4c8cc" />
          <circle r="10" fill="#111214" />
        </g>
        {/* Small gear meshing at the top */}
        <g transform="translate(655 120)" stroke="#686c73" strokeWidth="1.5">
          {small.map((d) => (
            <rect key={d} x="-8" y="-98" width="16" height="22" rx="3" transform={`rotate(${d})`} fill="#26292d" />
          ))}
          <circle r="80" fill="#191a1d" />
          <circle r="18" stroke="#8d9197" />
        </g>
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-page)_10%,rgb(17_18_20/0.5)_50%,transparent_75%)]" />
    </div>
  );
}
