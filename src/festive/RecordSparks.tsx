const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  // The golden angle keeps neighbouring sparks apart.
  angle: `${(i * 137.5) % 360}deg`,
  size: `${6 + ((i * 5) % 4)}cqh`,
  delay: `${i * 0.15}s`,
  turn: `${((i % 5) - 2) * 40}deg`,
}));

interface RecordSparksProps {
  spark: string;
  playing: boolean;
}

/** Festive figures flying out from the record while the song plays. */
export function RecordSparks({ spark, playing }: RecordSparksProps) {
  return (
    <div aria-hidden className="festive-sparks pointer-events-none absolute inset-0">
      {PARTICLES.map(({ angle, size, delay, turn }) => (
        <span
          key={angle}
          className="festive-spark"
          style={{
            fontSize: size,
            animationDelay: delay,
            animationPlayState: playing ? 'running' : 'paused',
            ['--angle' as string]: angle,
            ['--turn' as string]: turn,
          }}
        >
          {spark}
        </span>
      ))}
    </div>
  );
}
