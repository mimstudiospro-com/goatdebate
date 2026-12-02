import { useMemo } from "react";

/**
 * Championship Arena: a burst of gold / cyan / white confetti that
 * fires when a vote lands. Purely decorative — no data, no dependency.
 * Particles fly outward from the centre and fade (see the
 * confetti-burst keyframes in index.css). The parent removes this
 * after ~1s; the animation itself runs once (forwards).
 */
const COLORS = ["#f59e0b", "#06b6d4", "#f5c518", "#ffffff", "#fde68a"];

interface Particle {
  tx: number;
  ty: number;
  rot: number;
  size: number;
  color: string;
  delay: number;
}

export default function ConfettiBurst({ count = 28 }: { count?: number }) {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const distance = 50 + Math.random() * 90;
        return {
          tx: Math.cos(angle) * distance,
          ty: Math.sin(angle) * distance - 30,
          rot: Math.random() * 540 - 270,
          size: 5 + Math.random() * 6,
          color: COLORS[i % COLORS.length],
          delay: Math.random() * 90,
        };
      }),
    [count],
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-visible"
    >
      {particles.map((p, i) => (
        <span
          key={i}
          className="confetti-particle absolute rounded-[2px]"
          style={{
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            animationDelay: `${p.delay}ms`,
            ["--tx" as string]: `${p.tx}px`,
            ["--ty" as string]: `${p.ty}px`,
            ["--rot" as string]: `${p.rot}deg`,
          }}
        />
      ))}
    </div>
  );
}
