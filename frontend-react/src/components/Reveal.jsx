import { useEffect, useRef, useState } from "react";

/**
 * Membungkus konten agar muncul (fade + naik) saat masuk viewport.
 * Sekali tampil, observer dilepas supaya tidak ada kerja ekstra saat scroll.
 */
export default function Reveal({ children, delay = 0, className = "", once = true, ...rest }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`kitzz-view ${visible ? "kitzz-view-in" : "kitzz-view-hidden"} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
