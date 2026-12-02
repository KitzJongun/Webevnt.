import { useState } from "react";
import { ArrowRight, Sparkles, Timer, Wallet } from "lucide-react";

function CowboyIllustration() {
  return (
    <svg viewBox="0 0 200 260" role="img" aria-label="Karakter cowboy maskot gelang" className="h-auto w-full max-w-xs text-ink">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M55 60 Q55 20 100 18 Q145 20 145 60 Z" />
        <ellipse cx="100" cy="60" rx="70" ry="14" />
        <circle cx="100" cy="95" r="26" />
        <circle cx="90" cy="90" r="2" fill="currentColor" />
        <circle cx="110" cy="90" r="2" fill="currentColor" />
        <path d="M92 105 Q100 112 108 105" />
        <path d="M74 108 Q100 118 126 108" />
        <path d="M78 112 L70 124 M122 112 L130 124" />
        <path d="M100 121 L100 175" />
        <path d="M100 135 L60 160" />
        <path d="M100 135 L140 160" />
        <path d="M80 125 L80 170 M120 125 L120 170" />
        <path d="M100 175 L80 220" />
        <path d="M100 175 L120 220" />
        <path d="M70 220 L90 220 L90 235 L75 235 Z" />
        <path d="M110 220 L130 220 L125 235 L110 235 Z" />
        <g className="lasso-spin">
          <ellipse cx="155" cy="150" rx="22" ry="8" transform="rotate(-20 155 150)" />
          <path d="M140 160 Q130 175 125 195" />
        </g>
      </g>
      <text x="100" y="255" textAnchor="middle" fontSize="10" fill="currentColor">COWBOY GELANG</text>
    </svg>
  );
}

export default function HeroSection({ imageUrl }) {
  return (
    <section className="relative overflow-hidden bg-cream text-ink border-b-4 border-double border-ink">
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div>
          <span className="inline-flex items-center gap-2 border border-ink px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider text-brick">
            <Sparkles className="h-3.5 w-3.5" />
            Layanan Cetak Tiket Gelang
          </span>

          <h1 className="mt-5 font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Cetak Tiket
            <br />
            Gelang
            <span className="mt-1 block text-brick">Makin Gampang.</span>
          </h1>

          <p className="mt-5 max-w-xl font-serif text-sm leading-relaxed text-ink/80 sm:text-base">
            Gelang fabric premium dengan cetak penuh warna dan QR code opsional. Cocok untuk konser,
            festival, seminar, dan event komunitas — diproduksi cepat, harga bersahabat.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#harga"
              className="inline-flex items-center gap-2 border-2 border-ink bg-ink px-5 py-3 text-sm font-mono uppercase tracking-wider text-paper transition hover:bg-brick"
            >
              Pesan Sekarang
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#produk"
              className="inline-flex items-center gap-2 border border-ink px-5 py-3 text-sm font-mono uppercase tracking-wider text-ink transition hover:bg-cream"
            >
              Lihat Detail Produk
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 text-xs font-mono text-ink/80">
            <span className="inline-flex items-center gap-2 border border-ink/30 px-3 py-2">
              <Timer className="h-4 w-4 text-brick" />
              Produksi 4–6 hari
            </span>
            <span className="inline-flex items-center gap-2 border border-ink/30 px-3 py-2">
              <Wallet className="h-4 w-4 text-brick" />
              Mulai Rp3.000/pcs
            </span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md border-2 border-ink bg-paper p-4">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Foto tiket gelang"
              className="aspect-[4/5] w-full object-cover"
              loading="lazy"
            />
          ) : (
            <CowboyIllustration />
          )}
        </div>
      </div>
    </section>
  );
}