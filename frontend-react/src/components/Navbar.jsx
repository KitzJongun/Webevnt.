import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { useLanguage } from "../i18n";

const TOP_LINKS = [
  { labelKey: "top.ourJourney", to: "/our-journey" },
  { labelKey: "top.pricing", to: "/#informasi" },
  { labelKey: "top.wristband", to: "/tiket-gelang" },
  { labelKey: "top.faq", to: "/faq" },
];

const MAIN_LINKS = [
  { labelKey: "nav.home", to: "/" },
  { labelKey: "nav.explore", to: "/explore" },
  { labelKey: "nav.articles", to: "/artikel" },
  { labelKey: "nav.about", to: "/tentang" },
  { labelKey: "nav.contact", to: "/hubungi" },
];

const LANGUAGES = [
  { code: "id", flag: "🇮🇩", label: "Indonesia" },
  { code: "en", flag: "🇬🇧", label: "English" },
];

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    setOpen(false);
    setLangOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname === to);
  const isStaff = user?.role === "admin" || user?.role === "petugas";
  const panelPath = user?.role === "admin" ? "/admin" : "/petugas";
  const panelLabel = user?.role === "admin" ? t("nav.adminPanel") : t("nav.scanner");
  const activeLanguage = LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  return (
    <>
      <div className="bg-gradient-to-r from-[#a63d2f] via-[#FFA94D] to-[#7DD3FC] text-ink/80">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 text-[11px]">
          <nav className="flex items-center gap-4 overflow-x-auto whitespace-nowrap sm:gap-6" aria-label={t("nav.info")}>
            {TOP_LINKS.map((link) => (
              <Link key={link.labelKey} to={link.to} className="transition hover:text-paper">
                {t(link.labelKey)}
              </Link>
            ))}
          </nav>
          <Link to="/cek-tiket" className="hidden shrink-0 items-center gap-1.5 transition hover:text-paper sm:flex">
            <i className="fa-solid fa-ticket text-[10px] text-orange-700" />
            {t("top.lostTicket")}
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-orange-100 bg-paper/95 text-ink shadow-md shadow-orange-900/5 ">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Link
            to="/"
            className="shrink-0 text-2xl font-black tracking-tight text-ink"
            aria-label={`Texora - ${t("nav.home")}`}
          >
            Texora<span className="text-brick">.</span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex" aria-label={t("nav.main")}>
            {MAIN_LINKS.map((link) => (
              <Link
                key={link.labelKey}
                to={link.to}
                className={` px-4 py-2.5 text-sm font-semibold transition ${
                  isActive(link.to)
                    ? "bg-ink text-paper shadow-sm shadow-orange-900/10"
                    : "text-ink/70 hover:bg-orange-50 hover:text-brick"
                }`}
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangOpen((value) => !value)}
                className="flex h-9 items-center gap-1.5  px-2.5 text-sm font-semibold text-ink/70 transition hover:bg-orange-50"
                aria-label={t("nav.language")}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                title={`${activeLanguage.label} / English`}
              >
                <span className="text-base leading-none">{activeLanguage.flag}</span>
                <span className="uppercase">{lang}</span>
                <i
                  className={`fa-solid fa-chevron-down text-[9px] text-ink/40 transition-transform ${
                    langOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {langOpen && (
                <div
                  role="listbox"
                  aria-label={t("nav.language")}
                  className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden  border border-ink/20 bg-paper py-1  shadow-stone-900/15"
                >
                  {LANGUAGES.map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      role="option"
                      aria-selected={lang === option.code}
                      onClick={() => {
                        setLang(option.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm transition ${
                        lang === option.code ? "bg-orange-50" : "hover:bg-cream"
                      }`}
                    >
                      <span className="text-base leading-none">{option.flag}</span>
                      <span className="flex-1 font-semibold text-ink">{option.label}</span>
                      {lang === option.code && <i className="fa-solid fa-check text-[11px] text-brick" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <>
                {isStaff ? (
                  <Link
                    to={panelPath}
                    className="hidden  bg-navy px-4 py-2 text-sm font-bold text-paper transition hover:bg-stone-800 sm:block"
                  >
                    {panelLabel}
                  </Link>
                ) : (
                  <Link
                    to="/profil"
                    className="hidden h-9 max-w-[180px] items-center gap-2  bg-orange-50 px-3 text-sm font-semibold text-brick transition hover:bg-orange-100 sm:flex"
                    title={`Buka profil ${user.name}`}
                    aria-label="Buka halaman profil"
                  >
                    <i className="fa-solid fa-user text-[11px]" />
                    <span className="truncate">{user.name}</span>
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="grid h-9 w-9 place-items-center  text-ink/60 transition hover:bg-orange-50 hover:text-brick"
                  title={t("nav.logout")}
                  aria-label={t("nav.logout")}
                >
                  <i className="fa-solid fa-right-from-bracket text-sm" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className=" bg-gradient-to-r from-primary to-[#F59E0B] px-4 py-2 text-sm font-bold text-paper shadow-sm shadow-orange-900/10 transition hover:from-orange-700 hover:to-stone-500"
              >
                {t("nav.login")}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center  text-ink transition hover:bg-orange-50 md:hidden"
              aria-label={open ? t("nav.menuClose") : t("nav.menuOpen")}
              aria-expanded={open}
            >
              <i className={`fa-solid ${open ? "fa-xmark" : "fa-bars"}`} />
            </button>
          </div>
        </div>

        {open && (
          <nav className="border-t border-orange-100 bg-paper px-4 py-3 md:hidden" aria-label={t("nav.mobile")}>
            <div className="mx-auto grid max-w-7xl gap-1">
              {MAIN_LINKS.map((link) => (
                <Link
                  key={link.labelKey}
                  to={link.to}
                  className={` px-3 py-2.5 text-sm font-semibold ${
                    isActive(link.to) ? "bg-ink text-paper" : "text-ink/70 hover:bg-orange-50"
                  }`}
                >
                  {t(link.labelKey)}
                </Link>
              ))}
              {isStaff && (
                <Link to={panelPath} className=" px-3 py-2.5 text-sm font-semibold text-ink/70 hover:bg-orange-50">
                  {panelLabel}
                </Link>
              )}
              {user && !isStaff && (
                <Link
                  to="/profil"
                  className="mt-1 flex items-center gap-2 truncate  bg-orange-50 px-3 py-2.5 text-sm font-semibold text-brick transition hover:bg-orange-100"
                >
                  <i className="fa-solid fa-user text-xs" />
                  <span className="truncate">{user.name}</span>
                  <span className="ml-auto text-[11px] font-semibold">Profil</span>
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
