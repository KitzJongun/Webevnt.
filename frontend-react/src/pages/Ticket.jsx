import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../services/api";

export default function Ticket() {
  const { qrToken } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const load = () => {
    setLoading(true);
    setErr("");
    api.get(`/tickets/${qrToken}`)
      .then((res) => setTicket(res.data.data ?? res.data))
      .catch((e) => setErr(e?.response?.data?.message || "Tiket tidak ditemukan."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [qrToken]);

  const uploadProof = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("payment_proof", file);
    setUploading(true);
    try {
      const res = await api.post(`/tickets/${qrToken}/proof`, fd);
      toast.success(res.data.message || "Bukti pembayaran diunggah. Menunggu verifikasi petugas.");
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal unggah bukti.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  if (loading) return <p className="font-serif italic text-ink/60">Memuat tiket...</p>;
  if (err || !ticket) return <p className="font-serif text-brick">{err}</p>;

  const isPaid = ticket.payment_status === "paid";
  const isRefunded = ticket.payment_status === "refunded";
  const waitingVerification = ticket.payment_status === "pending" && Boolean(ticket.payment_proof);
  const rejected = ticket.payment_status === "failed";
  const reupload = rejected && Boolean(ticket.payment_proof);

  return (
    <div className="max-w-md mx-auto">
      <div className="print-area border-2 border-ink bg-paper shadow-stamp">
        <div className="bg-ink text-paper p-3 text-center">
          <div className="font-display text-2xl font-black">TEXORA • KARCIS</div>
          <div className="text-xs font-mono opacity-80">Tunjukkan QR ini saat masuk</div>
        </div>
        <div className="p-5 text-center">
          {isPaid ? (
            ticket.qr_image ? (
              <img src={ticket.qr_image} alt="QR" className="mx-auto w-56 h-56 border border-ink/20 pop-in" />
            ) : (
              <div className="mx-auto w-56 min-h-[14rem] border border-ink/20 flex flex-col items-center justify-center font-mono text-xs text-ink/50 px-4 py-3 text-center">
                <i className="fa-solid fa-hourglass-half text-2xl mb-2 text-ink/30" />
                <span>QR Code sedang disiapkan. Layanan QR belum aktif — coba muat ulang beberapa saat lagi.</span>
                <button
                  type="button"
                  onClick={load}
                  className="mt-3 border border-ink/40 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-ink/70 transition hover:bg-ink hover:text-paper"
                >
                  Muat ulang
                </button>
              </div>
            )
          ) : (
            <div className="mx-auto w-56 h-56 border border-ink/20 flex flex-col items-center justify-center font-mono text-xs text-ink/50 px-4 text-center">
              <i className={`fa-solid ${waitingVerification ? "fa-hourglass-half" : "fa-lock"} text-2xl mb-2 text-ink/30`} />
              {waitingVerification
                ? "Bukti pembayaran sedang diproses. QR akan tersedia setelah diverifikasi petugas."
                : rejected
                  ? "Bukti pembayaran ditolak. Silakan upload ulang bukti pembayaran."
                  : "QR Code akan dikirim via Gmail setelah pembayaran diverifikasi petugas."}
            </div>
          )}
          <div className="mt-4 font-mono text-xs text-ink/60">KODE TIKET</div>
          <div className="font-mono text-2xl font-bold tracking-widest">{ticket.ticket_code}</div>
          <div className="ticket-perf mt-4 pt-4 text-left space-y-1 text-sm font-serif">
            <div><span className="font-mono text-xs uppercase text-ink/50">Nama</span><div className="font-semibold">{ticket.name}</div></div>
            <div><span className="font-mono text-xs uppercase text-ink/50">Event</span><div>{ticket.event?.title}</div></div>
            <div><span className="font-mono text-xs uppercase text-ink/50">Tipe Tiket</span><div>{ticket.ticket_type_label} × {ticket.quantity}</div></div>
            <div><span className="font-mono text-xs uppercase text-ink/50">Waktu</span><div>{ticket.event?.event_date_label}</div></div>
            <div><span className="font-mono text-xs uppercase text-ink/50">Lokasi</span><div>{ticket.event?.location_label}</div></div>
            <div><span className="font-mono text-xs uppercase text-ink/50">Status</span><div>{ticket.status_label}</div></div>
            <div><span className="font-mono text-xs uppercase text-ink/50">Pembayaran</span><div>{ticket.payment_status_label} {ticket.payment_method ? `(${ticket.payment_method})` : ""}</div></div>
            {ticket.payment_proof && (
              <div><span className="font-mono text-xs uppercase text-ink/50">Bukti</span><div><a href={ticket.payment_proof} target="_blank" rel="noreferrer" className="text-brick underline">Lihat bukti</a></div></div>
            )}
          </div>
        </div>
        <div className="border-t-2 border-dashed border-ink/40 p-3 text-center text-xs font-mono text-ink/50">
          qr_content: {ticket.qr_content}
        </div>
      </div>
      {isPaid && (
        <div className="no-print mt-4 flex gap-2">
          <button onClick={() => window.print()} className="flex-1 bg-brick text-paper py-2 font-mono text-sm uppercase tracking-wider hover:bg-ink">
            Cetak Karcis
          </button>
          <a href={`${api.defaults.baseURL}/tickets/${qrToken}/invoice`} target="_blank" rel="noreferrer" className="flex-1 text-center border border-ink py-2 font-mono text-sm uppercase tracking-wider hover:bg-ink hover:text-paper">
            Download Invoice
          </a>
        </div>
      )}
      {!isPaid && !isRefunded && (
        <div className="no-print mt-3">
          <input ref={fileRef} type="file" accept="image/*" onChange={uploadProof} disabled={waitingVerification || uploading} className="hidden" />
          {waitingVerification ? (
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed border border-ink/20 bg-cream py-2 font-mono text-sm uppercase tracking-wider text-ink/50"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-ink/30 border-t-transparent" />
                Sedang Diproses
              </span>
            </button>
          ) : (
            <button onClick={() => fileRef.current?.click()} disabled={uploading} className="w-full border border-brick text-brick py-2 font-mono text-sm uppercase tracking-wider hover:bg-brick hover:text-paper disabled:opacity-50">
              {uploading ? "Mengunggah..." : reupload ? "Upload Ulang Bukti Pembayaran" : "Upload Bukti Pembayaran"}
            </button>
          )}
          {waitingVerification && (
            <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-wider text-moss">
              Menunggu verifikasi petugas.
            </p>
          )}
          {rejected && (
            <p className="mt-2 text-center font-serif text-xs text-brick">
              {ticket.payment_note || "Bukti pembayaran tidak valid. Silakan upload ulang."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}