import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  ChartColumn,
  CreditCard,
  Image,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Newspaper,
  Package,
  Receipt,
  ScrollText,
  Tag,
  Ticket,
  Users,
  Watch,
  X,
} from "lucide-react";
import { useAuth } from "../auth.jsx";
import ServiceHealthBadge from "./ServiceHealthBadge";

const NAV_GROUPS = [
  {
    label: "Ringkasan",
    items: [{ to: "/admin", label: "Dasbor", icon: LayoutDashboard, end: true }],
  },
  {
    label: "Acara & Tiket",
    items: [
      { to: "/admin/events", label: "Event", icon: CalendarDays },
      { to: "/admin/tamu", label: "Buku Tamu", icon: Ticket },
      { to: "/admin/transaksi", label: "Transaksi", icon: Receipt },
      { to: "/admin/email-bukti", label: "Email Bukti", icon: Mail },
      { to: "/admin/reports/revenue", label: "Laporan", icon: ChartColumn },
    ],
  },
  {
    label: "Konten",
    items: [
      { to: "/admin/articles", label: "Artikel", icon: Newspaper },
      { to: "/admin/article-categories", label: "Kategori", icon: Tag },
      { to: "/admin/city-images", label: "Gambar Kota", icon: Image },
      { to: "/admin/contact-messages", label: "Pesan", icon: MessageSquare },
      { to: "/admin/bracelet-page", label: "Halaman Gelang", icon: Watch },
      { to: "/admin/bracelet-orders", label: "Pesanan Gelang", icon: Package },
    ],
  },
  {
    label: "Sistem",
    items: [
      { to: "/admin/users", label: "Pengguna", icon: Users },
      { to: "/admin/payment-methods", label: "Metode Bayar", icon: CreditCard },
      { to: "/admin/audit-logs", label: "Audit", icon: ScrollText },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const isActive = (item) =>
    item.end
      ? loc.pathname === item.to
      : loc.pathname === item.to || loc.pathname.startsWith(`${item.to}/`);

  useEffect(() => {
    setSidebarOpen(false);
  }, [loc.pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const onKey = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };

    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-paper text-ink lg:flex">
      <header className="sticky top-0 z-40 border-b border-ink/15 bg-paper/95 backdrop-blur lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu admin"
            aria-expanded={sidebarOpen}
            aria-controls="admin-sidebar"
            className="flex h-9 w-9 items-center justify-center border border-ink/20 text-ink/70 transition hover:border-ink hover:text-ink"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            to="/admin"
            className="font-display text-2xl font-black tracking-tight text-ink transition hover:text-brick"
            aria-label="Texora"
          >
            Texora<span className="text-brick">.</span>
          </Link>

          <div className="flex items-center gap-2">
            <ServiceHealthBadge />
            <span className="hidden max-w-[140px] truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50 sm:block">
              {user?.name}
            </span>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 bg-ink/40 transition-opacity duration-200 lg:hidden ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="admin-sidebar"
        aria-label="Navigasi admin"
        inert={!isDesktop && !sidebarOpen ? true : undefined}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-ink/15 bg-paper transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:w-64 lg:max-w-none lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink/15 px-5">
          <Link
            to="/admin"
            className="font-display text-2xl font-black tracking-tight text-ink transition hover:text-brick"
            aria-label="Texora"
          >
            Texora<span className="text-brick">.</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu admin"
            className="flex h-8 w-8 items-center justify-center border border-ink/20 text-ink/60 transition hover:border-ink hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="shrink-0 px-5 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/40">
          Panel Admin
        </p>

        <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Menu admin">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-3 last:mb-0">
              <p className="px-3 pb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/35">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`group flex items-center gap-3 border-l-2 py-1.5 pl-3 pr-2 text-sm transition ${
                          active
                            ? "border-brick bg-cream font-semibold text-brick"
                            : "border-transparent font-serif text-ink/65 hover:border-ink/20 hover:bg-cream/70 hover:text-ink"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-brick" : "text-ink/40 group-hover:text-ink/70"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-ink/15 p-3">
          <div className="mb-2 hidden items-center justify-between gap-2 sm:flex">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/40">
              Status
            </span>
            <ServiceHealthBadge />
          </div>

          <p className="truncate font-serif text-sm font-semibold text-ink">
            {user?.name || "Admin"}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/40">
            {user?.role || "admin"}
          </p>

          <div className="mt-2 flex gap-2">
            <Link
              to="/"
              className="flex flex-1 items-center justify-center gap-1.5 border border-ink/20 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/60 transition hover:border-ink hover:text-ink"
            >
              Lihat situs
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 border border-ink/20 px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/60 transition hover:border-brick hover:text-brick"
            >
              <LogOut className="h-3 w-3" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
