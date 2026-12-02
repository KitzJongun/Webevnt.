import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import ServiceHealthBadge from "./ServiceHealthBadge";

const NAV = [
  { to: "/admin", label: "Dasbor" },
  { to: "/admin/events", label: "Event" },
  { to: "/admin/articles", label: "Artikel" },
  { to: "/admin/article-categories", label: "Kategori" },
  { to: "/admin/tamu", label: "Buku Tamu" },
  { to: "/admin/transaksi", label: "Transaksi" },
  { to: "/admin/email-bukti", label: "Email Bukti" },
  { to: "/admin/users", label: "Pengguna" },
  { to: "/admin/audit-logs", label: "Audit" },
  { to: "/admin/contact-messages", label: "Pesan" },
  { to: "/admin/payment-methods", label: "Metode Bayar" },
  { to: "/admin/reports/revenue", label: "Laporan" },
  { to: "/admin/city-images", label: "Gambar Kota" },
  { to: "/admin/bracelet-page", label: "Hal. Gelang" },
  { to: "/admin/bracelet-orders", label: "Pesanan Gelang" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/15 bg-paper/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link
              to="/"
              className="font-display text-2xl font-black tracking-tight text-ink transition hover:text-brick"
              aria-label="Texora"
            >
              Texora<span className="text-brick">.</span>
            </Link>

            <div className="flex items-center gap-3">
              <ServiceHealthBadge />
              <span className="hidden max-w-[200px] truncate font-mono text-[11px] uppercase tracking-[0.14em] text-ink/50 sm:block">
                {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="border border-ink/25 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/70 transition hover:border-ink hover:text-ink"
              >
                Keluar
              </button>
            </div>
          </div>

          <nav
            className="-mx-4 flex flex-wrap items-center gap-x-5 gap-y-1 px-4 pb-2"
            aria-label="Navigasi ruang kerja"
          >
            {NAV.map((n) => {
              const active = loc.pathname === n.to;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  aria-current={active ? "page" : undefined}
                  className={`border-b-2 pb-1 pt-1 font-mono text-[11px] uppercase tracking-[0.14em] transition ${
                    active
                      ? "border-brick text-brick"
                      : "border-transparent text-ink/50 hover:border-ink/30 hover:text-ink"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
