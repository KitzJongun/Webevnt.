import { useEffect, useRef, useState } from "react";

/** Angka menghitung naik/turun dengan easing lembut. */
export default function CountUp({ value = 0, duration = 900, className = "", suffix = "" }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const startedAt = performance.now();
    let raf;

    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (target - from) * eased));

      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return (
    <span className={className}>
      {display.toLocaleString("id-ID")}
      {suffix}
    </span>
  );
}
