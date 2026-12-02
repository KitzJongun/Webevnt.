import { Link } from "react-router-dom";

const stats = [
  { value: "5.737.217++", label: "Ticket Handling" },
  { value: "2.987++", label: "Events" },
  { value: "87++", label: "Cities" },
];

const gallery = [
  {
    src: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=80",
    alt: "Keramaian penonton konser musik",
    label: "Konser Musik",
  },
  {
    src: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80",
    alt: "Panggung konser dengan lampu sorot",
    label: "Festival Panggung",
  },
  {
    src: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80",
    alt: "Penonton merayakan event dengan confetti",
    label: "Perayaan Event",
  },
];

function Mascot() {
  return (
    <svg
      viewBox="0 0 240 260"
      className="h-56 w-auto drop- sm:h-64 lg:h-72"
      role="img"
      aria-label="Maskot Texora melambaikan tangan"
    >
      <defs>
        <linearGradient id="hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>

      {/* confetti */}
      <rect x="30" y="46" width="8" height="8" rx="2" fill="#FDE68A" transform="rotate(20 34 50)" />
      <rect x="196" y="58" width="7" height="7" rx="2" fill="#FCA5A5" transform="rotate(-18 199 61)" />
      <circle cx="214" cy="118" r="4" fill="#FDBA74" />
      <circle cx="26" cy="126" r="4" fill="#FECDD3" />
      <path d="M190 26 l5 9 10 2 -8 7 2 10 -9 -5 -9 5 2 -10 -8 -7 10 -2z" fill="#FDBA74" opacity=".9" />

      {/* shadow */}
      <ellipse cx="120" cy="247" rx="62" ry="9" fill="#000000" opacity=".28" />

      {/* waving arm */}
      <path
        d="M176 158 C198 148 208 126 201 104"
        stroke="url(#hoodie)"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="201" cy="99" r="12" fill="#FFE3C2" />
      <path d="M193 90 l5 -9 M201 87 l0 -10 M209 90 l6 -8" stroke="#FFE3C2" strokeWidth="4" strokeLinecap="round" />

      {/* legs */}
      <rect x="92" y="204" width="18" height="32" rx="9" fill="#1E293B" />
      <rect x="130" y="204" width="18" height="32" rx="9" fill="#1E293B" />
      <ellipse cx="97" cy="238" rx="20" ry="9" fill="#0F172A" />
      <ellipse cx="143" cy="238" rx="20" ry="9" fill="#0F172A" />

      {/* body */}
      <rect x="68" y="140" width="104" height="84" rx="34" fill="url(#hoodie)" />
      <path d="M84 152 C84 132 106 124 120 136 C134 124 156 132 156 152" fill="none" stroke="#FFE3C2" strokeWidth="8" strokeLinecap="round" opacity=".35" />

      {/* chest badge */}
      <circle cx="120" cy="176" r="18" fill="#FFFFFF" opacity=".95" />
      <path d="M112 169 h16 v14 h-16z" fill="none" stroke="#E11D48" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M112 173 h16 M116 169 v14" stroke="#E11D48" strokeWidth="1.5" strokeDasharray="2 2" />

      {/* left arm + ticket */}
      <path
        d="M72 158 C52 168 44 186 50 201"
        stroke="url(#hoodie)"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="50" cy="204" r="11" fill="#FFE3C2" />
      <g transform="translate(18 176) rotate(-12)">
        <rect width="64" height="38" rx="8" fill="#FFFFFF" />
        <rect x="9" y="10" width="24" height="4" rx="2" fill="#FB923C" />
        <rect x="9" y="18" width="34" height="3" rx="1.5" fill="#CBD5E1" />
        <rect x="9" y="25" width="20" height="3" rx="1.5" fill="#CBD5E1" />
        <path d="M48 8 v22" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx="55" cy="19" r="3.5" fill="#a63d2f" />
      </g>

      {/* head */}
      <circle cx="66" cy="104" r="10" fill="#FFD1A1" />
      <circle cx="174" cy="104" r="10" fill="#FFD1A1" />
      <circle cx="120" cy="100" r="54" fill="#FFE3C2" />

      {/* beanie */}
      <path d="M68 92 C68 52 172 52 172 92 Z" fill="#a63d2f" />
      <rect x="63" y="85" width="114" height="19" rx="9.5" fill="#EA580C" />
      <circle cx="120" cy="50" r="11" fill="#FDE68A" />

      {/* face */}
      <circle cx="101" cy="108" r="6.5" fill="#0F172A" />
      <circle cx="139" cy="108" r="6.5" fill="#0F172A" />
      <circle cx="103" cy="106" r="2" fill="#FFFFFF" />
      <circle cx="141" cy="106" r="2" fill="#FFFFFF" />
      <ellipse cx="86" cy="124" rx="10" ry="6" fill="#FB7185" opacity=".5" />
      <ellipse cx="154" cy="124" rx="10" ry="6" fill="#FB7185" opacity=".5" />
      <path d="M107 126 Q120 140 133 126" stroke="#0F172A" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function WaveAccent() {
  return (
    <>
      <svg
        className="pointer-events-none absolute -right-16 -top-10 h-56 w-[70%] opacity-80 sm:h-72"
        viewBox="0 0 700 240"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="waveTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="60%" stopColor="#a63d2f" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        <path
          d="M0 150 C120 60 210 220 340 140 C470 60 540 170 700 80 V0 H0 Z"
          fill="url(#waveTop)"
          opacity=".28"
        />
        <path
          d="M0 110 C140 30 250 170 390 100 C520 40 610 120 700 50"
          fill="none"
          stroke="url(#waveTop)"
          strokeWidth="3"
          opacity=".65"
        />
      </svg>

      <svg
        className="pointer-events-none absolute -bottom-6 -left-10 h-48 w-[85%] sm:h-64"
        viewBox="0 0 800 240"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="waveBottom" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="55%" stopColor="#a63d2f" />
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
        </defs>
        <path
          d="M0 130 C130 40 230 190 370 120 C510 50 640 160 800 70 V240 H0 Z"
          fill="url(#waveBottom)"
          opacity=".9"
        />
        <path
          d="M0 165 C150 90 270 205 420 145 C560 90 680 165 800 120 V240 H0 Z"
          fill="#0B1B3F"
          opacity=".55"
        />
      </svg>
    </>
  );
}

export default function About() {
  return (
    <div className="bg-[#FFFCF6]">
      {/* Profil + statistik */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brick">Tentang Texora</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-navy sm:text-4xl">
              Platform tiket digital yang tumbuh bersama event Indonesia.
            </h1>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-ink sm:text-base">
              <p>
                Texora lahir dari pengalaman sederhana: membeli tiket event seharusnya tidak ribet.
                Kami membangun satu platform yang mempertemukan pengunjung, penyelenggara, dan petugas
                dalam alur yang jelas — temukan event, pesan tiket, terima QR code, lalu check-in tanpa
                antre panjang.
              </p>
              <p>
                Sejak awal, fokus kami bukan hanya menjual tiket. Kami ingin setiap event terasa aman
                dan nyaman: tiket digital dengan kode unik, validasi real-time di gate, serta data
                kehadiran yang bisa dipantau penyelenggara. Dukungan untuk tiket gelang dan check-in
                manual membuat Texora tetap fleksibel di berbagai jenis acara.
              </p>
              <p>
                Kini Texora terus berkembang ke kota-kota baru dan menjadi rumah bagi ribuan event,
                dari konser musik, pameran, olahraga, hingga festival komunitas. Kami percaya
                pengalaman event terbaik dimulai dari proses yang mudah — dan itu yang ingin kami
                hadirkan untuk setiap pengunjung.
              </p>
            </div>
          </div>

          <div className="lg:border-l lg:border-ink/20 lg:pl-12">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brick">Texora dalam angka</p>
            <div className="mt-6 divide-y divide-stone-200">
              {stats.map((stat) => (
                <div key={stat.label} className="py-6 first:pt-0 last:pb-0">
                  <p className="text-3xl font-black tracking-tight text-navy sm:text-4xl">{stat.value}</p>
                  <p className="mt-1 text-sm font-bold text-ink/70">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Galeri event */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brick">Momen Kami</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              Energi dari setiap event
            </h2>
          </div>
          <Link to="/explore" className="text-sm font-bold text-brick hover:underline">
            Jelajahi event <i className="fa-solid fa-arrow-right ml-1 text-xs" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {gallery.map((item, index) => (
            <figure
              key={item.label}
              className={`group relative overflow-hidden   shadow-stone-900/10 ${
                index === 1 ? "sm:mt-6" : ""
              }`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B3F]/85 via-[#0B1B3F]/10 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-5 text-paper">
                <span className="text-sm font-bold">{item.label}</span>
                <span className="grid h-8 w-8 place-items-center  bg-paper/20 text-xs  transition group-hover:bg-paper group-hover:text-[#0B1B3F]">
                  <i className="fa-solid fa-arrow-up-right-from-square" />
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Banner NEW HOME */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#8B4513] via-[#5a3825] to-[#3e2723] px-6 pb-40 pt-10 text-paper sm:px-10 sm:pb-44 sm:pt-12 lg:px-14 lg:pb-52">
          <WaveAccent />
          <div className="pointer-events-none absolute -left-20 top-24 h-64 w-64  bg-cream0/10 blur-3xl" />

          <div className="relative z-10">
            <div className="flex justify-center">
              <Link to="/" className="text-3xl font-black tracking-tight text-paper sm:text-4xl">
                Texora<span className="text-brick">.</span>
              </Link>
            </div>

            <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
              <div className="text-center lg:text-left">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-paper/70">
                  Selamat datang di rumah baru
                </p>
                <h2 className="mt-3 text-4xl font-black leading-[0.95] tracking-tight sm:text-5xl lg:text-6xl">
                  Welcome to
                  <br />
                  Texora
                  <span className="mt-2 block text-2xl font-extrabold tracking-[0.12em] text-paper/90 sm:text-3xl">
                    NEW HOME
                  </span>
                </h2>
                <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-paper/70 sm:text-base lg:mx-0">
                  Rumah baru untuk semua pengalaman event: tiket lebih mudah, check-in lebih cepat,
                  dan kenangan yang lebih seru.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                  <Link
                    to="/explore"
                    className="inline-flex items-center gap-2  bg-gradient-to-r from-brick to-rose-600 px-5 py-3 text-sm font-bold text-paper  shadow-rose-900/30 transition hover:from-brick hover:to-rose-700"
                  >
                    Jelajahi Event
                    <i className="fa-solid fa-arrow-right text-xs" />
                  </Link>
                  <Link
                    to="/hubungi"
                    className="inline-flex items-center gap-2  border border-paper/25 bg-paper/5 px-5 py-3 text-sm font-semibold text-paper  transition hover:bg-paper/10"
                  >
                    Hubungi Kami
                  </Link>
                </div>
              </div>

              <div className="relative flex justify-center lg:justify-end">
                <div className="absolute inset-x-6 bottom-6 h-40  bg-brick/20 blur-2xl" />
                <svg viewBox="0 0 200 260" className="h-56 w-auto sm:h-64 lg:h-72 text-paper" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M30 60 Q30 20 100 18 Q170 20 170 60 Z" />
                  <ellipse cx="100" cy="60" rx="70" ry="14" />
                  <circle cx="100" cy="95" r="26" />
                  <circle cx="90" cy="90" r="2" fill="currentColor" />
                  <circle cx="110" cy="90" r="2" fill="currentColor" />
                  <path d="M92 105 Q100 112 108 105" />
                  <path d="M74 108 Q100 118 126 108" />
                  <path d="M100 121 L100 175" />
                  <path d="M100 135 L60 160 M100 135 L140 160" />
                  <path d="M80 125 L80 170 M120 125 L120 170" />
                  <path d="M100 175 L80 220 M100 175 L120 220" />
                  <path d="M70 220 L90 220 L90 235 L75 235 Z" />
                  <path d="M110 220 L130 220 L125 235 L110 235 Z" />
                  <ellipse cx="155" cy="150" rx="22" ry="8" transform="rotate(-20 155 150)" className="lasso-spin" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
