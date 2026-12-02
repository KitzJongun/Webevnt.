import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import Confetti from "../components/Confetti";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function TicketSuccess() {
  const { qrToken } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [shine, setShine] = useState({ x: 50, y: 30 });
  const cardRef = useRef(null);

  useEffect(() => {
    api
      .get(`/tickets/${qrToken}`)
      .then((r) => setTicket(r.data.data))
      .catch((e) => setError(e?.response?.data?.message || "Tiket tidak ditemukan."))
      .finally(() => setLoading(false));
  }, [qrToken]);

  const handleMove = (event) => {
    if (prefersReducedMotion()) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({ x: (0.5 - py) * 10, y: (px - 0.5) * 12 });
    setShine({ x: px * 100, y: py * 100 });
  };

  const resetTilt = () => {
    setTilt({ x: 0, y: 0 });
    setShine({ x: 50, y: 30 });
  };

  if (loading) {
    return (
      <p className="text-center py-24 text-ink/60">
        <i className="fa-solid fa-spinner fa-spin mr-2" />
        Memuat tiket…
      </p>
    );
  }
  if (error || !ticket) {
    return (
      <div className="text-center py-24">
        <p className="text-red-600 font-semibold mb-4">{error}</p>
        <Link to="/" className="text-brick font-semibold hover:underline">
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  const ev = ticket.event || {};

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Confetti duration={2600} />

      <div className="text-center mb-6">
        <div className="kitzz-stamp w-16 h-16 mx-auto  bg-cream grid place-items-center mb-3">
          <i className="fa-solid fa-check text-3xl text-ink/70" />
        </div>
        <h1 className="text-2xl font-extrabold text-navy">Pemesanan Berhasil!</h1>
        <p className="text-ink/60 text-sm">
          Pemesanan berhasil. QR code &amp; bukti transaksi (PDF) dikirim ke email dan dapat dilihat di Profil Anda.
        </p>
      </div>

      <div className="[perspective:1200px]">
        <div
          ref={cardRef}
          onMouseMove={handleMove}
          onMouseLeave={resetTilt}
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
          className="relative overflow-hidden  border border-ink/20 bg-paper   transition-transform duration-200 ease-out will-change-transform hover:"
        >
          <div className="bg-navy text-paper p-5">
            <p className="text-xs uppercase tracking-wide text-stone-300 mb-1">E-Ticket</p>
            <h2 className="font-bold text-lg">{ev.title}</h2>
            <p className="text-sm text-stone-300 mt-1">
              <i className="fa-regular fa-calendar mr-1" />
              {ev.event_date_label} · {ev.location}
            </p>
          </div>

          <div className="p-6 text-center">
            <div className="mx-auto w-56 h-56 border-2 border-dashed border-ink/20 bg-cream/40 grid place-items-center text-ink/60 text-sm px-4">
              <div>
                <i className="fa-solid fa-qrcode text-3xl text-ink/40 mb-2 block" />
                QR Code tersedia di
                <br />
                Profil &amp; email Anda.
              </div>
            </div>
            <p className="mt-4 font-mono text-sm bg-cream  px-3 py-2 inline-block text-ink">
              {ticket.ticket_code}
            </p>
            {ticket.contact_masked && (
              <p className="mt-3 text-xs text-ink/40">
                <i className="fa-solid fa-shield-halved mr-1" />
                Kontak disamarkan demi privasi. Gunakan menu Cek Tiket untuk verifikasi.
              </p>
            )}
            <dl className="mt-4 text-sm text-left divide-y divide-stone-100">
              {[
                ["Nama", ticket.name],
                ["Email", ticket.email],
                ["No. HP", ticket.phone],
                ["Status", ticket.status_label],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2">
                  <dt className="text-ink/60">{k}</dt>
                  <dd className="font-semibold text-ink text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Kilau holografis mengikuti kursor */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(260px circle at ${shine.x}% ${shine.y}%, rgba(255,255,255,0.28), transparent 55%)`,
              opacity: tilt.x === 0 && tilt.y === 0 ? 0 : 0.75,
            }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent" />
        </div>
      </div>

      <div className="text-center mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/profil"
          className=" bg-ink px-4 py-2 text-sm font-semibold text-paper shadow-md shadow-orange-900/15 transition hover:bg-orange-700 active:scale-95"
        >
          <i className="fa-solid fa-user mr-1" />
          Lihat di Profil
        </Link>
        <a
          href={`/api/tickets/${ticket.qr_token}/invoice`}
          target="_blank"
          rel="noreferrer"
          className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 transition hover:border-primary hover:text-brick active:scale-95"
        >
          <i className="fa-solid fa-print mr-1" />
          Cetak Bukti (PDF)
        </a>
        <Link
          to="/cek-tiket"
          className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 transition hover:border-primary hover:text-brick active:scale-95"
        >
          <i className="fa-solid fa-magnifying-glass mr-1" />
          Cek tiket lain
        </Link>
      </div>
    </div>
  );
}
