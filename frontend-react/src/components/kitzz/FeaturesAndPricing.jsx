import { BadgeDollarSign, Layers, Link2, Minus, Palette, Plus, ShieldCheck, Timer, Zap } from "lucide-react";
import Reveal from "../Reveal";

const FEATURES = [
  {
    icon: Link2,
    title: "Terintegrasi",
    desc: "Sistem pesanan rapi dan mudah dipantau dari dashboard admin.",
  },
  {
    icon: Palette,
    title: "Bebas Kustomisasi",
    desc: "Warna, logo, dan desain gelang sesuai identitas event kamu.",
  },
  {
    icon: Layers,
    title: "Variatif",
    desc: "Pilihan bahan kain atau kertas, dengan atau tanpa QR code.",
  },
  {
    icon: BadgeDollarSign,
    title: "Harga Kompetitif",
    desc: "Mulai Rp3.000 per pcs, cocok untuk event kecil sampai besar.",
  },
  {
    icon: Zap,
    title: "Proses Cepat",
    desc: "Produksi 4–6 hari kerja setelah desain dikonfirmasi.",
  },
  {
    icon: ShieldCheck,
    title: "Terpercaya",
    desc: "Sudah dipakai penyelenggara konser dan festival di berbagai kota.",
  },
];

const PRICE_PER_UNIT = 3000;

const rupiah = (value) => `Rp${Number(value || 0).toLocaleString("id-ID")}`;

export default function FeaturesAndPricing({ quantity, onQuantityChange, onOrder }) {
  const validQuantity = Number.isFinite(quantity) && quantity >= 1;
  const total = validQuantity ? quantity * PRICE_PER_UNIT : 0;

  const changeQuantity = (value) => {
    const next = Number.parseInt(value, 10);
    onQuantityChange(Number.isNaN(next) ? "" : Math.min(Math.max(next, 1), 10000));
  };

  return (
    <section id="harga" className="scroll-mt-24 bg-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[1.35fr_1fr] lg:py-20">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brick">Kenapa Texora?</span>
          <h2 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">Semua yang eventmu butuhkan</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/60">
            Dari desain sampai pengiriman, Texora membantu memastikan gelang peserta datang tepat waktu
            dengan kualitas yang bisa diandalkan.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, desc }, index) => (
              <Reveal key={title} delay={index * 70}>
                <div className="group relative h-full overflow-hidden  border border-ink/20 bg-paper p-5 shadow-sm transition hover:-translate-y-1 hover:border-ink/20 hover: hover:shadow-stone-950/5">
                  <span className="kitzz-shine" aria-hidden="true" />
                  <span className="kitzz-wiggle grid h-11 w-11 place-items-center  bg-cream text-ink/70 transition group-hover:bg-ink group-hover:text-paper">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-navy">{title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink/60">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal delay={120} className="relative">
          <span
            aria-hidden="true"
            className="kitzz-pulse-ring pointer-events-none absolute -right-2 -top-2 z-10 grid h-12 w-12 place-items-center  bg-[#a63d2f] text-[#1c1a16] "
          >
            <Zap className="h-5 w-5" />
          </span>
          <div className="overflow-hidden  border border-ink/20 bg-paper  shadow-stone-950/5">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#1c1a16] to-[#1f3a5f] px-6 py-6 text-paper">
              <span className="kitzz-blob pointer-events-none absolute -right-10 -top-12 h-36 w-36  bg-[#a63d2f]/20 blur-2xl" />
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-200">Panel Harga</p>
                  <p className="mt-1 text-lg font-bold">Gelang Custom Texora</p>
                </div>
                <span className="grid h-11 w-11 place-items-center  bg-paper/10 text-[#a63d2f]">
                  <BadgeDollarSign className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-end gap-x-2">
                <span className="text-4xl font-black leading-none">Rp3.000</span>
                <span className="pb-1 text-sm text-stone-200">/ pcs</span>
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-stone-100/90">
                <Timer className="h-3.5 w-3.5" />
                Waktu produksi: 4–6 hari
              </p>
            </div>

            <div className="space-y-5 px-6 py-6">
              <div>
                <label htmlFor="bracelet-quantity" className="text-sm font-semibold text-ink">
                  Jumlah gelang (pcs)
                </label>
                <div className="mt-2 flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => changeQuantity((quantity || 1) - 1)}
                    disabled={!validQuantity || quantity <= 1}
                    className="grid w-11 place-items-center  border border-ink/30 text-ink/60 transition hover:border-primary hover:text-brick active:scale-90 disabled:opacity-40"
                    aria-label="Kurangi jumlah"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="bracelet-quantity"
                    type="number"
                    min="1"
                    max="10000"
                    value={quantity}
                    onChange={(e) => changeQuantity(e.target.value)}
                    className="w-full  border border-ink/30 px-3 py-2.5 text-center text-sm font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => changeQuantity((quantity || 0) + 1)}
                    disabled={quantity >= 10000}
                    className="grid w-11 place-items-center  border border-ink/30 text-ink/60 transition hover:border-primary hover:text-brick active:scale-90 disabled:opacity-40"
                    aria-label="Tambah jumlah"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-xs text-ink/40">Minimal 1 pcs, maksimal 10.000 pcs per pesanan.</p>
              </div>

              <div className="flex items-center justify-between  bg-cream px-4 py-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink">Total harga</p>
                  <p className="text-[11px] text-ink/70/70">{validQuantity ? `${quantity.toLocaleString("id-ID")} pcs` : "Isi jumlah dulu"}</p>
                </div>
                <p key={total} className="kitzz-price-pop text-2xl font-black text-navy">
                  {rupiah(total)}
                </p>
              </div>

              <button
                type="button"
                onClick={onOrder}
                disabled={!validQuantity}
                className="group relative w-full overflow-hidden  bg-ink py-3 text-sm font-bold text-paper transition hover:bg-ink/90 hover: hover:shadow-primary/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="kitzz-shine" aria-hidden="true" />
                Pesan Sekarang
              </button>
              <p className="text-center text-[11px] text-ink/40">Harga belum termasuk biaya pengiriman.</p>
            </div>
          </div>
          </Reveal>
        </aside>
      </div>
    </section>
  );
}

export { PRICE_PER_UNIT };
