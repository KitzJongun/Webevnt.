import { Link } from "react-router-dom";
import { useLanguage } from "../i18n";

const socials = [
  { label: "Instagram", icon: "fa-instagram", href: "https://instagram.com" },
  { label: "TikTok", icon: "fa-tiktok", href: "https://tiktok.com" },
  { label: "X", icon: "fa-x-twitter", href: "https://x.com" },
  { label: "LinkedIn", icon: "fa-linkedin-in", href: "https://linkedin.com" },
  { label: "YouTube", icon: "fa-youtube", href: "https://youtube.com" },
];

function FooterLink({ link }) {
  if (link.to.startsWith("mailto:") || link.to.startsWith("http")) {
    return (
      <a href={link.to} className="transition hover:text-paper">
        {link.label}
      </a>
    );
  }

  return (
    <Link to={link.to} className="transition hover:text-paper">
      {link.label}
    </Link>
  );
}

export default function Footer() {
  const { t } = useLanguage();

  const aboutLinks = [
    { label: t("footer.about"), to: "/tentang" },
    { label: t("footer.journey"), to: "/our-journey" },
    { label: t("footer.contact"), to: "/hubungi" },
    { label: t("footer.pricing"), to: "/#informasi" },
  ];

  const infoLinks = [
    { label: t("footer.terms"), to: "/#informasi" },
    { label: t("footer.privacy"), to: "/#informasi" },
    { label: t("footer.faq"), to: "/faq" },
    { label: t("footer.wristband"), to: "/tiket-gelang" },
    { label: t("footer.validate"), to: "/cek-tiket" },
  ];

  const categoryLinks = [
    { label: t("footer.music"), to: "/explore?category=Musik" },
    { label: t("footer.exhibition"), to: "/explore?category=Pameran" },
    { label: t("footer.sports"), to: "/explore?category=Olahraga" },
    { label: t("footer.travel"), to: "/explore?category=Wisata" },
    { label: t("footer.allCategories"), to: "/explore" },
  ];

  return (
    <footer id="kontak" className="scroll-mt-24 bg-gradient-to-br from-[#1c1a16] via-[#1E2A5A] to-[#0E7490] text-paper">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 md:pb-14 lg:pt-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="text-3xl font-black tracking-tight">
              Texora<span className="text-stone-300">.</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-paper/70">
              Your Professional Ticketing Partner.
            </p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-paper/50">{t("footer.description")}</p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider">{t("footer.aboutHeading")}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-paper/70">
              {aboutLinks.map((link) => (
                <li key={link.to}>
                  <FooterLink link={link} />
                </li>
              ))}
            </ul>
          </div>

          <div id="informasi" className="scroll-mt-24">
            <h2 className="text-sm font-bold uppercase tracking-wider">{t("footer.infoHeading")}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-paper/70">
              {infoLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink link={link} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider">{t("footer.categoryHeading")}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-paper/70">
              {categoryLinks.map((link) => (
                <li key={link.to}>
                  <FooterLink link={link} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t border-paper/10 pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-paper/60">
            <span>&copy; 2026 Texora. All rights reserved.</span>
            <span className="hidden h-3 w-px bg-paper/20 sm:block" />
            <Link to="/login?role=admin" className="font-semibold text-paper/80 transition hover:text-paper">
              {t("footer.adminLogin")}
            </Link>
            <Link to="/login?role=petugas" className="font-semibold text-paper/80 transition hover:text-paper">
              {t("footer.staffLogin")}
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                title={social.label}
                className="grid h-8 w-8 place-items-center  bg-paper/10 text-xs text-paper/80 transition hover:bg-paper hover:text-[#1c1a16]"
              >
                <i className={`fa-brands ${social.icon}`} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
