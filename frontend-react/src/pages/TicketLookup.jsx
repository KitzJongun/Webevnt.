import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../services/api";

export default function TicketLookup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ ticket_code: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/tickets/lookup", form);
      toast.success(res.data.message || "Tiket ditemukan.");
      navigate(`/ticket/${res.data.data.qr_content}`);
    } catch (err) {
      const message = errMsg(err, "Tiket tidak ditemukan. Periksa data Anda.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] grid place-items-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <span className="inline-grid place-items-center w-14 h-14  bg-navy text-paper text-2xl mb-3">
            <i className="fa-solid fa-ticket" />
          </span>
          <h1 className="text-2xl font-extrabold text-navy">Cek Tiket</h1>
          <p className="text-sm text-ink/60">Masukkan kode tiket dan email yang dipakai saat memesan.</p>
        </div>

        <div className="bg-paper   border border-ink/20 p-6">
          {error && (
            <div className="mb-4  bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">
              <i className="fa-solid fa-circle-exclamation mr-1" /> {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-medium text-ink">
              Kode tiket
              <input
                required
                value={form.ticket_code}
                onChange={(e) => setForm({ ...form, ticket_code: e.target.value.toUpperCase() })}
                placeholder="EVT-XXXXXXXX"
                className="mt-1 w-full  border border-ink/30 px-3 py-2.5 text-sm font-mono uppercase focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </label>
            <label className="block text-sm font-medium text-ink">
              Email
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@contoh.com"
                className="mt-1 w-full  border border-ink/30 px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </label>
            <button
              disabled={loading}
              className="w-full bg-ink hover:bg-ink/90 disabled:opacity-50 text-paper font-semibold py-2.5 "
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin mr-2" />
                  Mencari tiket…
                </>
              ) : (
                "Cari Tiket"
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-ink/40">
            Kode tiket ada pada e-ticket atau simulasi email yang dikirim penyelenggara.
          </p>
        </div>

        <p className="mt-5 text-center text-sm text-ink/60">
          Belum punya tiket?{" "}
          <Link to="/explore" className="text-brick font-semibold hover:underline">
            Jelajahi event
          </Link>
        </p>
      </div>
    </div>
  );
}
