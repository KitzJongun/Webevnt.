import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth";

const ITEMS = [
  { to: "/", label: "Beranda", icon: "fa-house" },
  { to: "/explore", label: "Jelajah", icon: "fa-compass" },
  { to: "/cek-tiket", label: "Tiket", icon: "fa-ticket" },
  { to: "/profil", label: "Profil", icon: "fa-user" },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const items = ITEMS.map((item) =>
    item.to === "/profil" && !user ? { ...item, to: "/login", label: "Masuk", icon: "fa-right-to-bracket" } : item,
  );

  const activeIndex = items.findIndex((item) =>
    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to),
  );

  // Halaman dengan CTA lengket sendiri (detail event) & login dibuat fokus tanpa nav bawah.
  if (pathname.startsWith("/event/") || pathname.startsWith("/login")) return null;

  return (
    <nav
      aria-label="Navigasi cepat"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/20/80 bg-paper/95 pb-[max(0.4rem,env(safe-area-inset-bottom))] -md shadow-[0_-10px_30px_-20px_rgba(15,23,42,0.45)] md:hidden"
    >
      <div className="relative mx-auto grid max-w-md grid-cols-4 px-2 pt-1.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-1.5 h-[52px]  bg-orange-50 transition-transform duration-300 ease-out"
          style={{
            width: "calc((100% - 1rem) / 4)",
            transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`,
            opacity: activeIndex < 0 ? 0 : 1,
          }}
        />
        {items.map((item, index) => {
          const active = index === activeIndex;
          return (
            <Link
              key={item.label}
              to={item.to}
              aria-current={active ? "page" : undefined}
              className={`relative z-10 flex h-[52px] flex-col items-center justify-center gap-0.5  transition active:scale-95 ${
                active ? "text-brick" : "text-ink/40"
              }`}
            >
              <i
                className={`fa-solid ${item.icon} text-base transition-transform duration-300 ${
                  active ? "-translate-y-0.5 scale-110" : ""
                }`}
              />
              <span className="text-[10px] font-semibold">{item.label}</span>
              {active && <span className="absolute -bottom-0.5 h-1 w-1  bg-ink" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
