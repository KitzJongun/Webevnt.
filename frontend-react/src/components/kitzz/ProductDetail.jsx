import { useState } from "react";
import { Check, Lightbulb, QrCode, Sparkles } from "lucide-react";
import Reveal from "../Reveal";

const PALETTES = [
  {
    key: "sunset",
    label: "Sunset",
    from: "#FF8A00",
    to: "#FF3D00",
    accent: "#1f3a5f",
    chip: "bg-orange-100 text-orange-700",
  },
  {
    key: "ocean",
    label: "Ocean",
    from: "#0EA5E9",
    to: "#1f3a5f",
    accent: "#a63d2f",
    chip: "bg-sky-100 text-sky-700",
  },
];

const DEFAULT_SPECS = [
  "Bahan kain premium, lembut di kulit",
  "Ukuran 33 cm x 1,5 cm, dapat disesuaikan",
  "Tahan air dan tidak mudah pudar",
  "Cetak full color sesuai desain event",
  "QR code opsional untuk check-in peserta",
];

function BraceletVisual({ palette, compact = false }) {
  return (
    <svg
      viewBox="0 0 320 220"
      role="img"
      aria-label={`Mockup gelang Texora varian ${palette.label}`}
      className={compact ? "h-full w-full" : "h-full w-full"}
    >
      <defs>
        <linearGradient id={`band-${palette.key}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.from} />
          <stop offset="100%" stopColor={palette.to} />
        </linearGradient>
      </defs>

      <rect width="320" height="220" fill="transparent" />
      <ellipse cx="160" cy="188" rx="112" ry="16" fill="#1f3a5f" fillOpacity="0.08" />

      <g transform="rotate(-12 160 110)">
        <rect x="42" y="72" width="236" height="76" rx="38" fill={`url(#band-${palette.key})`} />
        <rect x="42" y="72" width="236" height="76" rx="38" fill="none" stroke="white" strokeOpacity="0.25" strokeWidth="2" />

        <rect x="74" y="96" width="92" height="28" rx="14" fill="white" fillOpacity="0.18" />
        <text x="120" y="115" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="800" fill="white" letterSpacing="0.5">
          Texora
        </text>

        <g fill="white" fillOpacity="0.9">
          <circle cx="200" cy="104" r="3.5" />
          <circle cx="214" cy="104" r="3.5" />
          <circle cx="228" cy="104" r="3.5" />
          <circle cx="200" cy="118" r="3.5" />
          <circle cx="228" cy="118" r="3.5" />
          <circle cx="200" cy="132" r="3.5" />
          <circle cx="214" cy="132" r="3.5" />
          <circle cx="228" cy="132" r="3.5" />
        </g>
      </g>

      <g transform="rotate(8 268 52)">
        <rect x="244" y="26" width="52" height="52" rx="12" fill="white" stroke="#E2E8F0" />
        <rect x="256" y="38" width="12" height="12" rx="3" fill={palette.accent} />
        <rect x="274" y="38" width="10" height="10" rx="3" fill={palette.accent} fillOpacity="0.35" />
        <rect x="256" y="56" width="10" height="10" rx="3" fill={palette.accent} fillOpacity="0.35" />
        <rect x="274" y="56" width="10" height="10" rx="3" fill={palette.accent} />
      </g>
    </svg>
  );
}

function ToggleGroup({ label, options, value, onChange }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-ink/60">{label}</p>
      <div className="mt-2 grid grid-cols-2 gap-1  bg-cream p-1" role="group" aria-label={label}>
        {options.map((option) => {
          const active = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={` px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                active ? "bg-ink text-paper shadow-sm" : "text-ink/70 hover:bg-paper hover:text-navy"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ProductDetail({ descriptions = [] }) {
  const [activeImage, setActiveImage] = useState(0);
  const [material, setMaterial] = useState("kain");
  const [qr, setQr] = useState("dengan");

  const palette = PALETTES[activeImage];
  const materialInfo =
    material === "kain"
      ? "Kain premium yang lembut, tahan air, dan nyaman dipakai sepanjang hari."
      : "Kertas tebal berlapis laminasi, ringan, dan cocok untuk event indoor berdurasi singkat.";

  const specs = descriptions.length > 0 ? descriptions.map((d) => d.description) : DEFAULT_SPECS;

  return (
    <section id="produk" className="scroll-mt-24 bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-brick">Detail Produk</span>
          <h2 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">Lebih Praktis Dengan Texora</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/60">
            Lihat langsung varian warnanya, pilih bahan yang paling cocok, dan tentukan apakah gelang
            perlu dilengkapi QR code.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-start">
          <Reveal>
            <div className="group relative grid aspect-[16/11] place-items-center overflow-hidden  border border-ink/20 bg-gradient-to-br from-white to-stone-50 p-6 shadow-sm transition hover: hover:shadow-stone-950/10">
              <span className="kitzz-blob pointer-events-none absolute -left-10 -top-12 h-48 w-48  bg-orange-200/40 blur-2xl" />
              <span className="kitzz-blob kitzz-blob-slow pointer-events-none absolute -bottom-14 right-0 h-52 w-52  bg-sky-200/40 blur-2xl" />
              <span className={`absolute left-4 top-4 z-10  px-3 py-1 text-[11px] font-bold ${palette.chip}`}>
                Varian {palette.label}
              </span>
              <div key={palette.key} className="kitzz-swap relative z-10 w-full">
                <BraceletVisual palette={palette} />
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              {PALETTES.map((item, index) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Tampilkan varian ${item.label}`}
                  aria-pressed={activeImage === index}
                  className={`w-28 overflow-hidden  border bg-paper p-1.5 transition hover:-translate-y-0.5 hover:shadow-md active:scale-95 ${
                    activeImage === index ? "border-primary ring-2 ring-primary/25" : "border-ink/20 hover:border-ink/30"
                  }`}
                >
                  <div className="grid aspect-[16/10] place-items-center">
                    <BraceletVisual palette={item} compact />
                  </div>
                  <span className="mt-1 block text-center text-[10px] font-semibold text-ink/60">{item.label}</span>
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100} className="space-y-6">
            <div className=" border border-ink/10 bg-cream p-5 transition hover:border-ink/20 hover:shadow-sm">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center  bg-paper text-brick shadow-sm">
                  <Lightbulb className="h-5 w-5" />
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-navy">
                    Tips memilih <Sparkles className="h-3.5 w-3.5 text-brick" />
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink/70">{materialInfo}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <ToggleGroup
                label="Bahan"
                value={material}
                onChange={setMaterial}
                options={[
                  { value: "kain", label: "Kain" },
                  { value: "kertas", label: "Kertas" },
                ]}
              />
              <ToggleGroup
                label="QR Code"
                value={qr}
                onChange={setQr}
                options={[
                  { value: "tanpa", label: "Tanpa QR" },
                  { value: "dengan", label: "Dengan QR" },
                ]}
              />
            </div>

            <div className=" border border-ink/20 bg-paper p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-navy">{descriptions.length > 0 ? "Deskripsi gelang" : "Spesifikasi gelang"}</p>
                <span className="inline-flex items-center gap-1.5  bg-cream px-2.5 py-1 text-[11px] font-semibold text-brick">
                  <QrCode className="h-3.5 w-3.5" />
                  {qr === "dengan" ? "QR aktif" : "Tanpa QR"}
                </span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {specs.map((spec, index) => (
                  <li
                    key={`${index}-${spec}`}
                    className="kitzz-rise flex items-start gap-2.5 text-sm text-ink/70"
                    style={{ animationDelay: `${120 + index * 60}ms` }}
                  >
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center  bg-cream text-ink/70">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span className="whitespace-pre-line">{spec}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4  bg-cream px-3 py-2 text-[11px] leading-relaxed text-ink/60">
                Pilihan bahan dan QR di atas membantu gambaran produk. Kombinasi final dikonfirmasi saat
                pemesanan.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
