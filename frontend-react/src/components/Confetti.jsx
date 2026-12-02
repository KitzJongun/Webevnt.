import { useEffect, useMemo, useState } from "react";

const COLORS = ["#EA580C", "#F59E0B", "#10B981", "#3B82F6", "#EC4899", "#8B5CF6", "#FCD34D"];

/** Ledakan confetti ringan tanpa dependency (hanya transform + opacity). */
export default function Confetti({ pieces = 48, duration = 2800 }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  const items = useMemo(
    () =>
      Array.from({ length: pieces }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        drift: `${(Math.random() - 0.5) * 220}px`,
        delay: Math.random() * 500,
        travel: 2200 + Math.random() * 1400,
        size: 7 + Math.random() * 7,
        color: COLORS[index % COLORS.length],
        round: Math.random() > 0.55,
      })),
    [pieces],
  );

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          style={{
            left: `${item.left}%`,
            width: `${item.size}px`,
            height: `${item.round ? item.size : item.size * 0.45}px`,
            backgroundColor: item.color,
            borderRadius: item.round ? "9999px" : "2px",
            animation: `kitzz-confetti-fall ${item.travel}ms linear ${item.delay}ms forwards`,
            "--drift": item.drift,
          }}
          className="absolute top-0 block"
        />
      ))}
    </div>
  );
}
