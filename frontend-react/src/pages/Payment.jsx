import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../services/api";

export default function Payment() {
  const { qrToken } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await api.get(`/tickets/${qrToken}/payment-status`);
      setTicket(res.data.data);
      setError("");
    } catch (e) {
      setError(e?.response?.data?.message || "Tiket tidak ditemukan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [qrToken]);

  // Polling status pembayaran
  useEffect(() => {
    if (!ticket || ticket.payment_status === "paid" || ticket.payment_status === "failed" || ticket.payment_status === "refunded") {
      return;
    }
    const id = setInterval(async () => {
      try {
        const res = await api.post(`/tickets/${qrToken}/sync-payment`);
        const data = res.data.data;
        setTicket((prev) => ({ ...prev, ...data, payment_status: data.payment_status }));
      } catch {
        // ignore transient errors
      }
    }, 5000);
    return () => clearInterval(id);
  }, [qrToken, ticket?.payment_status]);

  const loadSnapScript = (clientKey) =>
    new Promise((resolve, reject) => {
      if (window.snap) return resolve(window.snap);
      if (!clientKey) return reject(new Error("Client key tidak tersedia."));
      const existing = document.querySelector('script[src*="snap/snap.js"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(window.snap));
        existing.addEventListener("error", reject);
        return;
      }
      const script = document.createElement("script");
      const isSandbox = !clientKey || clientKey.startsWith("SB-");
      script.src = isSandbox
        ? "https://app.sandbox.midtrans.com/snap/snap.js"
        : "https://app.midtrans.com/snap/snap.js";
      script.setAttribute("data-client-key", clientKey);
      script.onload = () => resolve(window.snap);
      script.onerror = () => reject(new Error("Gagal memuat Midtrans Snap."));
      document.body.appendChild(script);
    });

  const pay = async () => {
    if (!ticket?.snap_token) {
      if (ticket?.snap_redirect_url) {
        window.location.href = ticket.snap_redirect_url;
        return;
      }
      toast.error("Token pembayaran tidak tersedia.");
      return;
    }
    setPaying(true);
    try {
      const snap = await loadSnapScript(ticket?.client_key || ticket?.payment?.client_key);
      snap.pay(ticket.snap_token, {
        onSuccess: async () => {
          toast.success("Pembayaran berhasil.");
          await api.post(`/tickets/${qrToken}/sync-payment`).catch(() => {});
          load();
        },
        onPending: () => {
          toast("Pembayaran tertunda. Silakan selesaikan pembayaran Anda.");
        },
        onError: () => {
          toast.error("Pembayaran gagal.");
        },
        onClose: () => {
          // user closed popup; status akan disinkronkan lewat polling
        },
      });
    } catch (e) {
      // fallback ke redirect
      if (ticket?.snap_redirect_url) {
        window.location.href = ticket.snap_redirect_url;
      } else {
        toast.error(e?.message || "Gagal membuka pembayaran.");
      }
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return <p className="text-center py-24 text-ink/60">Memuat pembayaran…</p>;
  }
  if (error || !ticket) {
    return (
      <div className="text-center py-24">
        <p className="text-red-600 font-semibold mb-4">{error}</p>
        <Link to="/" className="text-brick font-semibold hover:underline">Kembali</Link>
      </div>
    );
  }

  const paid = ticket.payment_status === "paid";

  return (
    <div className="max-w-xl mx-auto py-10 px-4">
      <h1 className="font-display text-3xl font-black mb-4">Pembayaran Tiket</h1>
      <div className="border border-ink/20 p-4 mb-4 bg-cream">
        <div className="font-display text-xl font-bold">{ticket.ticket_code}</div>
        <div className="text-sm font-serif text-ink/70 mt-1">
          Status: <span className="font-semibold">{ticket.payment_status_label || ticket.payment_status}</span>
        </div>
        {ticket.payment_order_id && (
          <div className="text-xs font-mono text-ink/50 mt-1">Order: {ticket.payment_order_id}</div>
        )}
      </div>

      {!paid && (
        <div className="space-y-3">
          <button
            disabled={paying}
            onClick={pay}
            className="w-full bg-ink text-paper py-2 font-mono text-sm uppercase tracking-wider hover:bg-brick disabled:opacity-50"
          >
            {paying ? "Memproses..." : "Bayar Sekarang"}
          </button>
          {ticket.snap_redirect_url && (
            <a
              href={ticket.snap_redirect_url}
              target="_blank"
              rel="noreferrer"
              className="block text-center border border-ink/30 py-2 text-sm font-serif text-ink/70 hover:text-brick"
            >
              Buka halaman pembayaran Midtrans
            </a>
          )}
          <p className="text-xs text-ink/50 text-center">
            Status akan diperbarui otomatis setelah pembayaran dikonfirmasi.
          </p>
        </div>
      )}

      {paid && (
        <div className="text-center space-y-3">
          <p className="text-green-700 font-semibold">Pembayaran berhasil! Tiket Anda aktif.</p>
          <Link to={`/ticket-success/${qrToken}`} className="inline-block bg-ink text-paper px-4 py-2 text-sm font-semibold">
            Lihat Tiket
          </Link>
        </div>
      )}

      <div className="text-center mt-6">
        <Link to="/profil" className="text-sm font-serif text-ink/60 hover:text-brick">Kembali ke Profil</Link>
      </div>
    </div>
  );
}