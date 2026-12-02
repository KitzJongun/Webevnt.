import { Link } from "react-router-dom";
import { useLanguage } from "../i18n";

const stats = [
  { value: "50K+", key: "journey.stat.tickets" },
  { value: "1.200+", key: "journey.stat.events" },
  { value: "35+", key: "journey.stat.cities" },
  { value: "4.9/5", key: "journey.stat.rating" },
];

const features = [
  { icon: "fa-bolt", titleKey: "journey.feature.checkin", descKey: "journey.feature.checkin.desc" },
  { icon: "fa-shield-halved", titleKey: "journey.feature.safe", descKey: "journey.feature.safe.desc" },
  { icon: "fa-chart-line", titleKey: "journey.feature.dashboard", descKey: "journey.feature.dashboard.desc", highlight: true },
  { icon: "fa-wand-magic-sparkles", titleKey: "journey.feature.setup", descKey: "journey.feature.setup.desc" },
  { icon: "fa-headset", titleKey: "journey.feature.support", descKey: "journey.feature.support.desc" },
  { icon: "fa-mobile-screen", titleKey: "journey.feature.mobile", descKey: "journey.feature.mobile.desc" },
];

const payments = [
  "BCA",
  "Mandiri",
  "BNI",
  "BRI",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
  "QRIS",
  "VISA",
  "Mastercard",
];

const collage = [
  { label: "Konser Musik", emoji: "🎵", style: "left-2 top-6 h-28 w-24 -rotate-6 sm:h-36 sm:w-32", bg: "bg-gray-100" },
  { label: "Festival", emoji: "🎉", style: "left-24 top-0 h-24 w-28 rotate-3 sm:left-28 sm:h-32 sm:w-36", bg: "bg-gray-100" },
  { label: "Olahraga", emoji: "🏟️", style: "right-24 top-2 h-24 w-24 -rotate-3 sm:right-28 sm:h-32 sm:w-32", bg: "bg-gray-100" },
  { label: "Pameran", emoji: "🎨", style: "right-2 top-8 h-28 w-24 rotate-6 sm:h-36 sm:w-32", bg: "bg-gray-100" },
  { label: "Komunitas", emoji: "🤝", style: "bottom-2 left-10 h-24 w-28 rotate-2 sm:left-14 sm:h-32 sm:w-36", bg: "bg-gray-100" },
  { label: "Wisata", emoji: "🌴", style: "bottom-0 right-10 h-24 w-28 -rotate-2 sm:right-14 sm:h-32 sm:w-36", bg: "bg-gray-100" },
];

function Mascot() {
  return (
    <div className="relative mx-auto h-44 w-44 sm:h-52 sm:w-52" aria-hidden="true">
      <div className="absolute -right-2 -top-2 grid h-12 w-12 place-items-center rounded-full bg-brick/10 text-2xl animate-bounce">
        🎟️
      </div>
      <div className="absolute inset-x-6 top-0 h-28 rounded-[2.5rem] bg-white shadow-sm ring-1 ring-gray-200">
        <div className="absolute left-6 top-7 h-4 w-4 rounded-full bg-gray-800" />
        <div className="absolute right-6 top-7 h-4 w-4 rounded-full bg-gray-800" />
        <div className="absolute left-8 top-8 h-1.5 w-1.5 rounded-full bg-white" />
        <div className="absolute right-8 top-8 h-1.5 w-1.5 rounded-full bg-white" />
        <div className="absolute left-4 top-12 h-3 w-5 rounded-full bg-rose-300/70" />
        <div className="absolute right-4 top-12 h-3 w-5 rounded-full bg-rose-300/70" />
        <div className="absolute left-1/2 top-14 h-4 w-8 -translate-x-1/2 rounded-b-full border-b-4 border-gray-800" />
      </div>
      <div className="absolute left-1/2 top-24 h-16 w-24 -translate-x-1/2 rounded-[1.5rem] bg-gradient-to-b from-brick/80 to-brick shadow-sm" />
      <div className="absolute bottom-4 left-8 h-10 w-7 -rotate-12 rounded-md bg-white shadow ring-1 ring-gray-200" />
      <div className="absolute bottom-4 right-8 h-10 w-7 rotate-12 rounded-md bg-white shadow ring-1 ring-gray-200" />
      <div className="absolute bottom-0 left-10 h-6 w-8 rounded-b-xl rounded-t-md bg-gray-800" />
      <div className="absolute bottom-0 right-10 h-6 w-8 rounded-b-xl rounded-t-md bg-gray-800" />
      <div className="absolute left-1/2 top-[6.75rem] h-7 w-12 -translate-x-1/2 rounded-md bg-white/90 shadow-inner ring-1 ring-gray-200">
        <div className="mx-auto mt-1 h-5 w-5 rounded border-2 border-gray-700 bg-[linear-gradient(90deg,#334155_25%,transparent_25%,transparent_50%,#334155_50%,#334155_75%,transparent_75%)] bg-[length:4px_4px] opacity-70" />
      </div>
    </div>
  );
}

export default function OurJourney() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:pb-20 sm:pt-20">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brick/20 bg-brick/5 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-brick">
              Our Journey
            </span>
            <h1 className="mt-5 text-5xl font-black tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
              Texora<span className="text-brick">.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
              {t("journey.hero.subtitle")}
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 lg:grid-cols-[1fr_auto_1fr]">
            <div className="relative mx-auto h-72 w-full max-w-md sm:h-80">
              {collage.map((item) => (
                <div
                  key={item.label}
                  className={`absolute overflow-hidden rounded-xl border-4 border-white ${item.bg} p-3 shadow-sm ${item.style}`}
                >
                  <div className="flex h-full flex-col justify-between">
                    <span className="text-3xl drop-shadow sm:text-4xl">{item.emoji}</span>
                    <span className="rounded-md bg-gray-900/70 px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white sm:text-[11px]">
                      {item.label}
                    </span>
                  </div>
                </div>
              ))}
              <div className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border-4 border-white bg-brick text-2xl font-black text-white shadow-sm sm:h-24 sm:w-24 sm:text-3xl">
                Kz.
              </div>
            </div>

            <div className="hidden h-40 w-px bg-gray-200 lg:block" />

            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <Mascot />
              <p className="mt-4 max-w-xs text-sm font-medium text-gray-700">
                {t("journey.mascot")}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-lg bg-brick px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brick/90"
                >
                  <i className="fa-solid fa-compass" />
                  {t("journey.btn.explore")}
                </Link>
                <Link
                  to="/hubungi"
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-800 transition hover:bg-gray-50"
                >
                  {t("journey.btn.contact")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.22em] text-brick">
            {t("journey.stats.heading")}
          </p>
          <h2 className="mt-2 text-center text-2xl font-extrabold text-gray-900 sm:text-3xl">
            {t("journey.stats.title")}
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-6 text-center"
              >
                <p className="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
                  {item.value}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:text-sm">
                  {t(item.key)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <div className="mb-8 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brick">{t("journey.features.heading")}</p>
          <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            {t("journey.features.title")}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-gray-600">
            {t("journey.features.desc")}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className={`rounded-xl border p-5 shadow-sm transition hover:-translate-y-0.5 ${
                feature.highlight
                  ? "border-brick bg-brick text-white"
                  : "border-gray-200 bg-white text-gray-900"
              }`}
            >
              <span
                className={`grid h-11 w-11 place-items-center rounded-lg text-lg ${
                  feature.highlight ? "bg-white/20 text-white" : "bg-brick/10 text-brick"
                }`}
              >
                <i className={`fa-solid ${feature.icon}`} />
              </span>
              <h3
                className={`mt-4 text-lg font-bold ${
                  feature.highlight ? "text-white" : "text-gray-900"
                }`}
              >
                {t(feature.titleKey)}
              </h3>
              <p
                className={`mt-1.5 text-sm leading-relaxed ${
                  feature.highlight ? "text-white/90" : "text-gray-600"
                }`}
              >
                {t(feature.descKey)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Payments */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-gray-900 shadow-sm sm:p-10">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brick">
              {t("journey.payments.heading")}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              {t("journey.payments.title")}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-gray-600">
              {t("journey.payments.desc")}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {payments.map((name) => (
              <div
                key={name}
                className="flex h-12 min-w-[96px] items-center justify-center rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm font-extrabold tracking-wide text-gray-800"
              >
                {name}
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-xs text-gray-400">
            {t("journey.payments.note")}
          </p>
        </div>
      </section>

      {/* Promo bracelet */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:pb-20">
        <div className="relative overflow-hidden rounded-2xl border border-brick/20 bg-brick p-6 text-white shadow-sm sm:p-10">
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                <i className="fa-solid fa-ticket" />
                {t("journey.promo.badge")}
              </span>
              <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                {t("journey.promo.title")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/90 sm:text-base">
                {t("journey.promo.desc")}
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-white/95">
                <li className="flex items-center gap-2">
                  <i className="fa-solid fa-circle-check text-white" /> {t("journey.promo.f1")}
                </li>
                <li className="flex items-center gap-2">
                  <i className="fa-solid fa-circle-check text-white" /> {t("journey.promo.f2")}
                </li>
                <li className="flex items-center gap-2">
                  <i className="fa-solid fa-circle-check text-white" /> {t("journey.promo.f3")}
                </li>
              </ul>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row md:flex-col">
              <Link
                to="/tiket-gelang"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-extrabold text-brick shadow-sm transition hover:bg-gray-100"
              >
                {t("journey.promo.btn1")}
                <i className="fa-solid fa-arrow-right" />
              </Link>
              <Link
                to="/hubungi"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                {t("journey.promo.btn2")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}