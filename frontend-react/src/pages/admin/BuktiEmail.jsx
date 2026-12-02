import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "pending", label: "Menunggu" },
  { value: "terkirim", label: "Terkirim" },
  { value: "gagal", label: "Gagal" },
];

const statusClass = (status) => {
  switch (status) {
    case "terkirim":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "gagal":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

function RingkasanBox({ label, value, hint }) {
  return (
    <div className="border border-ink/20 bg-paper p-4 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-1 text-2xl font-black text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
    </div>
  );
}

export default function BuktiEmail() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [ringkasan, setRingkasan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState({ status: "", search: "" });
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const params = { page, per_page: 15 };
    if (applied.status) params.status = applied.status;
    if (applied.search) params.search = applied.search;

    api
      .get("/admin/email-queue", { params, signal: controller.signal })
      .then((r) => {
        setRows(r.data.data || []);
        setMeta(r.data.meta || null);
        setRingkasan(r.data.ringkasan || null);
      })
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat antrean email.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, applied, reloadKey]);

  const applyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied({ status, search: search.trim() });
  };

  const resetFilters = () => {
    setStatus("");
    setSearch("");
    setPage(1);
    setApplied({ status: "", search: "" });
  };

  const kirimSemua = async () => {
    if (!window.confirm("Masukkan SEMUA transaksi ke antrean email bukti? Email dikirim oleh worker.")) return;
    setBusy("semua");
    try {
      const res = await api.post("/admin/email-queue/kirim-semua");
      toast.success(res.data.message || "Transaksi masuk antrean email.");
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error(errMsg(err, "Gagal mengantrekan semua transaksi."));
    } finally {
      setBusy("");
    }
  };

  const kirimUlang = async (row) => {
    setBusy(String(row.id));
    try {
      const res = await api.post(`/admin/email-queue/${row.id}/kirim-ulang`);
      toast.success(res.data.message || "Email dikembalikan ke antrean.");
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error(errMsg(err, "Gagal mengembalikan email ke antrean."));
    } finally {
      setBusy("");
    }
  };

  const prosesAntrean = async () => {
    setBusy("proses");
    try {
      const res = await api.post("/admin/email-queue/proses");
      const d = res.data.data || {};
      toast.success(res.data.message || `Diproses ${d.diproses ?? 0}, terkirim ${d.terkirim ?? 0}.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error(errMsg(err, "Gagal memproses antrean email."));
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Email Bukti Transaksi"
        description="Antrean pengiriman PDF bukti transaksi (berisi QR Code check-in) ke email pemesan."
      />

      {ringkasan && (
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <RingkasanBox label="Menunggu" value={ringkasan.pending} hint="Belum diproses worker" />
          <RingkasanBox label="Terkirim" value={ringkasan.terkirim} hint="Total email sukses" />
          <RingkasanBox label="Gagal" value={ringkasan.gagal} hint="Perlu kirim ulang" />
          <RingkasanBox
            label="Kuota Hari Ini"
            value={`${ringkasan.terkirim_hari_ini}/${ringkasan.batas_harian}`}
            hint={`Sisa ${ringkasan.sisa_kuota_hari_ini} email`}
          />
        </div>
      )}

      <div className="mb-5 border border-ink/20 bg-cream/60 p-4 text-xs leading-relaxed text-ink/70">
        Antrean diproses oleh worker: <code className="font-mono text-ink">php artisan emails:send-queue</code> atau endpoint{" "}
        <code className="font-mono text-ink">POST /api/worker/email-queue</code> dengan header{" "}
        <code className="font-mono text-ink">X-Worker-Token</code> (lihat docs/EMAIL_BUKTI.md).
      </div>

      <form
        onSubmit={applyFilters}
        className="mb-5 grid gap-3 border border-ink/20 bg-paper p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_auto_auto_auto]"
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, kode transaksi…"
          className="border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <button type="submit" className="bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/90">
          Terapkan
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="border border-ink/30 px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary hover:text-brick"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={kirimSemua}
          disabled={busy === "semua"}
          className="border border-ink bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-50"
        >
          {busy === "semua" ? "Memproses…" : "Kirim Semua"}
        </button>
        <button
          type="button"
          onClick={prosesAntrean}
          disabled={busy === "proses"}
          className="border border-emerald-600 bg-emerald-600 px-4 py-2 text-sm font-semibold text-paper hover:bg-emerald-700 disabled:opacity-50"
        >
          {busy === "proses" ? "Memproses…" : "Proses Antrean"}
        </button>
      </form>

      {loading ? (
        <Spinner label="Memuat antrean email…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon="fa-envelope"
          title="Antrean kosong"
          description="Belum ada email bukti transaksi pada filter ini. Gunakan tombol Kirim Semua atau Kirim Bukti di halaman Transaksi."
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-ink/20 bg-paper shadow-sm">
            <table className="min-w-full text-sm">
              <thead className="bg-cream text-left text-xs font-bold uppercase tracking-wide text-ink/60">
                <tr>
                  <th className="px-4 py-3">Diantrekan</th>
                  <th className="px-4 py-3">Penerima</th>
                  <th className="px-4 py-3">Kode Transaksi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Percobaan</th>
                  <th className="px-4 py-3">Bukti</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3 whitespace-nowrap text-ink/70">{row.created_at_label || "-"}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{row.nama}</p>
                      <p className="text-xs text-ink/60">{row.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">{row.kode_transaksi}</td>
                    <td className="px-4 py-3">
                      <span className={`border px-2 py-1 text-[11px] font-semibold ${statusClass(row.status)}`}>
                        {row.status_label}
                      </span>
                      {row.sent_at_label && <p className="mt-1 text-[11px] text-ink/50">{row.sent_at_label}</p>}
                      {row.error && (
                        <p className="mt-1 max-w-xs truncate text-[11px] text-red-600" title={row.error}>
                          {row.error}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink/70">{row.attempts}</td>
                    <td className="px-4 py-3">
                      {row.url_bukti ? (
                        <a
                          href={row.url_bukti}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-brick underline hover:text-ink"
                        >
                          PDF
                        </a>
                      ) : (
                        <span className="text-xs text-ink/40">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => kirimUlang(row)}
                        disabled={busy === String(row.id)}
                        className="border border-ink/30 px-3 py-1.5 text-[11px] font-semibold text-ink/70 hover:border-primary hover:text-brick disabled:opacity-50"
                      >
                        {busy === String(row.id) ? "Memproses…" : "Kirim Ulang"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.last_page > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-sm text-ink/60">
                Halaman {meta.current_page} dari {meta.last_page}
              </span>
              <button
                disabled={page >= meta.last_page}
                onClick={() => setPage((p) => p + 1)}
                className="border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
