const BULB_COLORS = ['#ff5a4f', '#ffd35c', '#62c6ff', '#6fe08d'];
const SEGMENTS = Array.from({ length: 32 }, (_, i) => i);
const BULBS = [
  { x: 20, y: 11 },
  { x: 60, y: 17 },
  { x: 100, y: 11 },
];

// Multiplying by primes scatters the flakes evenly without randomness on each render.
const FLAKES = Array.from({ length: 60 }, (_, i) => ({
  left: `${(i * 61.8) % 100}%`,
  size: 3 + ((i * 7) % 5),
  duration: `${11 + ((i * 5) % 10)}s`,
  delay: `${-((i * 37) % 21)}s`,
  drift: `${((i * 13) % 9) * 12 - 48}px`,
}));

/** Lights along the top edge and falling snow. Purely decorative, never blocks clicks. */
export function FestiveDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <div className="absolute left-0 top-0 flex">
        {SEGMENTS.map((segment) => (
          <svg key={segment} width="120" height="38" viewBox="0 0 120 38" className="shrink-0">
            <path d="M0 0Q60 28 120 0" fill="none" stroke="#04110b" strokeWidth="2.5" />
            {BULBS.map(({ x, y }, i) => {
              const n = segment * BULBS.length + i;
              const color = BULB_COLORS[n % BULB_COLORS.length];
              return (
                <g key={x} transform={`translate(${x} ${y - 3})`}>
                  <g className="festive-bulb" style={{ animationDelay: `${-(n % 4) * 0.6}s` }}>
                    <circle cy="11" r="12" fill={color} opacity="0.2" />
                    <path d="M0 3C6 7 6 17 0 20C-6 17-6 7 0 3Z" fill={color} />
                  </g>
                  <rect x="-2.5" width="5" height="5" rx="1" fill="#04110b" />
                </g>
              );
            })}
          </svg>
        ))}
      </div>
      {FLAKES.map(({ left, size, duration, delay, drift }, i) => (
        <span
          key={i}
          className="festive-flake"
          style={{
            left,
            width: size,
            height: size,
            animationDuration: duration,
            animationDelay: delay,
            ['--drift' as string]: drift,
          }}
        />
      ))}
    </div>
  );
}
