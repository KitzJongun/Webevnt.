import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { useLanguage } from "../i18n.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { lang, setLang, t } = useLanguage();
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef(null);

  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (userRef.current && !userRef.current.contains(event.target)) {
        setUserOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const handleLogout = () => {
    setUserOpen(false);
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-ink/15 bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="grid grid-cols-3 items-center gap-2">
            <span className="hidden text-xs font-mono text-ink/50 sm:block">{today}</span>

            <div className="text-center">
              <Link
                to="/"
                className="font-display text-3xl font-black tracking-tight text-ink transition hover:text-brick md:text-4xl"
                aria-label="Texora"
              >
                Texora<span className="text-brick">.</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 justify-self-end">
              <div className="flex items-center gap-1 rounded-full border border-ink/15 bg-cream p-1">
                {[
                  { code: "id", label: "ID" },
                  { code: "en", label: "EN" },
                ].map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setLang(option.code)}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
                      lang === option.code
                        ? "bg-brick text-white"
                        : "text-ink/60 hover:bg-white"
                    }`}
                    aria-pressed={lang === option.code}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="relative" ref={userRef}>
              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserOpen((value) => !value)}
                    className="flex items-center gap-2 rounded-full border border-ink/15 bg-cream px-3 py-1.5 text-sm font-semibold text-ink transition hover:bg-orange-50"
                    aria-haspopup="menu"
                    aria-expanded={userOpen}
                  >
                    <span className="max-w-[140px] truncate">{user.name}</span>
                    <i
                      className={`fa-solid fa-chevron-down text-[10px] text-ink/50 transition-transform ${
                        userOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {userOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-lg border border-ink/15 bg-paper py-1 shadow-lg"
                    >
                      <div className="border-b border-ink/10 px-3 py-2 text-xs text-ink/60">
                        {user.email}
                      </div>
                      {user.role === "user" && (
                        <Link
                          to="/profil"
                          onClick={() => setUserOpen(false)}
                          className="block px-3 py-2 text-sm font-semibold text-ink transition hover:bg-cream"
                        >
                          Profil
                        </Link>
                      )}
                      {user.role === "admin" && (
                        <Link
                          to="/admin"
                          onClick={() => setUserOpen(false)}
                          className="block px-3 py-2 text-sm font-semibold text-ink transition hover:bg-cream"
                        >
                          Dasbor
                        </Link>
                      )}
                      {user.role === "petugas" && (
                        <Link
                          to="/petugas"
                          onClick={() => setUserOpen(false)}
                          className="block px-3 py-2 text-sm font-semibold text-ink transition hover:bg-cream"
                        >
                          Scanner
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="block w-full px-3 py-2 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="rounded-full bg-brick px-4 py-1.5 text-sm font-bold text-paper transition hover:bg-brick/90"
                >
                  Masuk
                </Link>
              )}
            </div>
          </div>

          </div>
          <nav className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm font-serif">
            <Link to="/" className="transition hover:text-brick">{t("nav.home")}</Link>
            <Link to="/explore" className="transition hover:text-brick">{t("nav.explore")}</Link>
            <Link to="/artikel" className="transition hover:text-brick">{t("nav.articles")}</Link>
            <Link to="/cek-tiket" className="transition hover:text-brick">Cek Tiket</Link>
            <Link to="/tiket-gelang" className="transition hover:text-brick">Tiket Gelang</Link>
            <Link to="/tentang" className="transition hover:text-brick">{t("nav.about")}</Link>
            <Link to="/faq" className="transition hover:text-brick">FAQ</Link>
            <Link to="/hubungi" className="transition hover:text-brick">{t("nav.contact")}</Link>
            <Link to="/our-journey" className="transition hover:text-brick">Perjalanan</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="mt-10 border-t border-ink/15">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-serif text-ink/60">
            <Link to="/" className="transition hover:text-brick">{t("nav.home")}</Link>
            <Link to="/explore" className="transition hover:text-brick">{t("nav.explore")}</Link>
            <Link to="/artikel" className="transition hover:text-brick">{t("nav.articles")}</Link>
            <Link to="/cek-tiket" className="transition hover:text-brick">Cek Tiket</Link>
            <Link to="/tentang" className="transition hover:text-brick">{t("nav.about")}</Link>
            <Link to="/hubungi" className="transition hover:text-brick">{t("nav.contact")}</Link>
          </div>
          <div className="mt-3 text-center text-xs font-mono text-ink/60">
            © {new Date().getFullYear()} Texora — Dicetak di layar Anda
          </div>
        </div>
      </footer>
    </div>
  );
}