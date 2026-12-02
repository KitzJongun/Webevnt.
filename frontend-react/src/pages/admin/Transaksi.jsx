import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
const PAYMENT_OPTIONS = [
  { value: "pending", label: "Menunggu" },
  { value: "paid", label: "Lunas/Berhasil" },
  { value: "failed", label: "Ditolak" },
  { value: "refunded", label: "Refund" },
];

const REUPLOAD_NOTE = "Bukti pembayaran tidak valid. Silakan upload ulang bukti pembayaran yang benar.";

const paymentClass = (status) => {
  switch (status) {
    case "paid":
      return "bg-cream text-ink border-ink/20";
    case "pending":
      return "bg-cream text-ink border-ink/20";
    case "failed":
      return "bg-red-50 text-red-700 border-red-200";
    case "refunded":
      return "bg-cream text-ink border-ink/20";
    default:
      return "bg-cream text-ink border-ink/20";
  }
};

function PaymentSelect({ row, onUpdated }) {
  const [saving, setSaving] = useState(false);

  const change = async (e) => {
    const payment_status = e.target.value;
    if (payment_status === (row.payment_status || "paid")) return;
    setSaving(true);
    try {
      const res = await api.patch(`/admin/tamu/${row.id}/payment`, { payment_status });
      if (res.data.email_error) {
        toast.error(res.data.message || "Pembayaran diperbarui, tetapi email gagal dikirim.");
      } else {
        toast.success(res.data.message || "Status pembayaran diperbarui.");
      }
      onUpdated(res.data.data);
    } catch (err) {
      toast.error(errMsg(err, "Gagal memperbarui status pembayaran."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <select
      value={row.payment_status || "paid"}
      onChange={change}
      disabled={saving}
      className={` border px-2 py-1.5 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-primary ${paymentClass(row.payment_status || "paid")} disabled:opacity-60`}
      title="Ubah status pembayaran"
    >
      {PAYMENT_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export default function Transaksi() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [sendingId, setSendingId] = useState(null);
  const [requestingId, setRequestingId] = useState(null);
  const [togglingEmailId, setTogglingEmailId] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [bulkSending, setBulkSending] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [eventId, setEventId] = useState("");
  const [page, setPage] = useState(1);
  const [applied, setApplied] = useState({ search: "", status: "", event_id: "" });

  useEffect(() => {
    api.get("/admin/events?per_page=100").then((r) => setEvents(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = { page, per_page: 10 };
    if (applied.search) params.search = applied.search;
    if (applied.status) params.status = applied.status;
    if (applied.event_id) params.event_id = applied.event_id;

    api
      .get("/admin/tamu", { params, signal: controller.signal })
      .then((r) => {
        setRows(r.data.data || []);
        setMeta(r.data.meta || null);
        setSelected(new Set());
      })
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat transaksi tiket.");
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
    setApplied({ search: search.trim(), status, event_id: eventId });
  };

  const reset = () => {
    setSearch("");
    setStatus("");
    setEventId("");
    setPage(1);
    setApplied({ search: "", status: "", event_id: "" });
  };

  const kirimBukti = async (row) => {
    setSendingId(row.id);
    try {
      const res = await api.post(`/admin/tamu/${row.id}/kirim-bukti`);
      toast.success(res.data.message || "Bukti transaksi masuk antrean email.");
    } catch (err) {
      toast.error(errMsg(err, "Gagal mengantrekan bukti transaksi."));
    } finally {
      setSendingId(null);
    }
  };

  const mintaUploadUlang = async (row) => {
    if (!window.confirm(`Minta ${row.name} mengunggah ulang bukti pembayaran?`)) return;

    setRequestingId(row.id);
    try {
      const res = await api.patch(`/admin/tamu/${row.id}/payment`, {
        payment_status: "failed",
        payment_note: REUPLOAD_NOTE,
      });
      if (res.data.email_error) {
        toast.error(res.data.message || "Permintaan dibuat, tetapi email gagal dikirim.");
      } else {
        toast.success(res.data.message || "Permintaan upload ulang dikirim.");
      }
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, ...res.data.data } : r)));
    } catch (err) {
      toast.error(errMsg(err, "Gagal meminta upload ulang."));
    } finally {
      setRequestingId(null);
    }
  };

  const toggleKirimEmail = async (row) => {
    setTogglingEmailId(row.id);
    try {
      const res = await api.patch(`/admin/tamu/${row.id}/kirim-email`, { kirim_email: !row.kirim_email });
      toast.success(res.data.message || "Preferensi email diperbarui.");
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, ...res.data.data } : r)));
    } catch (err) {
      toast.error(errMsg(err, "Gagal memperbarui preferensi email."));
    } finally {
      setTogglingEmailId(null);
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelected((prev) => {
      if (prev.size === rows.length && rows.length > 0) return new Set();
      return new Set(rows.map((r) => r.id));
    });
  };

  const kirimTerpilih = async () => {
    if (selected.size === 0) return;
    setBulkSending(true);
    try {
      const res = await api.post("/admin/email-queue/kirim-terpilih", { ids: Array.from(selected) });
      toast.success(res.data.message || "Transaksi terpilih masuk antrean email.");
      setSelected(new Set());
    } catch (err) {
      toast.error(errMsg(err, "Gagal mengantrekan transaksi terpilih."));
    } finally {
      setBulkSending(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
    } catch {
      return iso;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Transaksi Tiket"
        description="Daftar pemesanan tiket, status pembayaran, dan status hadir."
      />

      <form onSubmit={applyFilters} className="mb-5 grid gap-3  border border-ink/20 bg-paper  p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_auto_auto]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, kode tiket…"
          className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <select value={eventId} onChange={(e) => setEventId(e.target.value)} className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="">Semua Event</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>{ev.title}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="">Semua Status Hadir</option>
          <option value="belum_hadir">Belum Hadir</option>
          <option value="hadir">Hadir</option>
        </select>
        <button type="submit" className=" bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/90">Terapkan</button>
        <button type="button" onClick={reset} className=" border border-ink/30 px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary hover:text-brick">Reset</button>
      </form>

      {loading ? (
        <Spinner label="Memuat transaksi…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : rows.length === 0 ? (
        <EmptyState icon="fa-receipt" title="Tidak ada transaksi" description="Belum ada pemesanan tiket pada filter ini." />
      ) : (
        <>
          {selected.size > 0 && (
             <div className="mb-3 flex items-center gap-3">
               <button type="button" onClick={kirimTerpilih} disabled={bulkSending} className="border border-ink bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-50">
                 {bulkSending ? "Memproses…" : `Kirim Terpilih (${selected.size})`}
               </button>
               <button type="button" onClick={() => setSelected(new Set())} className="border border-ink/30 px-4 py-2 text-sm font-semibold text-ink/70">
                 Batal Pilih
               </button>
             </div>
           )}
           <div className="overflow-x-auto  border border-ink/20 bg-paper  shadow-sm">
            <table className="min-w-full text-sm">
              <thead className="bg-cream text-left text-xs font-bold uppercase tracking-wide text-ink/60">
                <tr>
                  <th className="px-4 py-3">
                     <input type="checkbox" checked={rows.length > 0 && selected.size === rows.length} onChange={toggleSelectAll} />
                   </th>
                   <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Pemesan</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Kode Tiket</th>
                  <th className="px-4 py-3">Harga</th>
                  <th className="px-4 py-3">Bukti</th>
                  <th className="px-4 py-3">Pembayaran</th>
                  <th className="px-4 py-3">Status Hadir</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                       <input type="checkbox" checked={selected.has(row.id)} onChange={() => toggleSelect(row.id)} />
                     </td>
                     <td className="px-4 py-3 text-ink/70 whitespace-nowrap">{formatDate(row.created_at)}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{row.name}</p>
                      <p className="text-xs text-ink/60">{row.email}</p>
                       {row.kirim_email === false && <p className="text-[10px] text-ink/40">Tanpa bukti email</p>}
                      {row.phone && <p className="text-xs text-ink/40">{row.phone}</p>}
                    </td>
                    <td className="px-4 py-3 text-ink">{row.event?.title || "-"}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">{row.ticket_code}</td>
                    <td className="px-4 py-3 font-semibold text-ink">{row.event?.price_label || "-"}</td>
                    <td className="px-4 py-3">
                      {row.payment_proof ? (
                        <a href={row.payment_proof} target="_blank" rel="noreferrer" className="text-xs font-semibold text-brick underline">Lihat</a>
                      ) : (
                        <span className="text-xs text-ink/40">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentSelect row={row} onUpdated={(updated) => setRows((prev) => prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)))} />
                      {row.payment_note && (
                        <p className="mt-1 max-w-[180px] text-[10px] leading-tight text-brick">{row.payment_note}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={row.status === "hadir" ? "success" : "warning"}>{row.status_label || row.status}</Badge>
                    </td>
                    <td className="px-4 py-3 flex flex-wrap gap-2">
                      {row.payment_status === "pending" && row.payment_proof && (
                        <button
                          type="button"
                          onClick={() => mintaUploadUlang(row)}
                          disabled={requestingId === row.id}
                          className="border border-brick px-3 py-1.5 text-[11px] font-semibold text-brick hover:bg-brick hover:text-paper disabled:opacity-50"
                          title="Tandai bukti tidak valid dan minta user upload ulang"
                        >
                          {requestingId === row.id ? "Memproses…" : "Minta Upload Ulang"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleKirimEmail(row)}
                        disabled={togglingEmailId === row.id}
                        className={`border px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50 ${row.kirim_email === false ? "border-ink/20 text-ink/40" : "border-emerald-200 text-emerald-700"}`}
                        title="Aktif/nonaktif pengiriman bukti transaksi ke email pemesan"
                      >
                        {togglingEmailId === row.id ? "…" : row.kirim_email === false ? "Email OFF" : "Email ON"}
                      </button>
                      <button
                        type="button"
                        onClick={() => kirimBukti(row)}
                        disabled={sendingId === row.id}
                        className="border border-ink/30 px-3 py-1.5 text-[11px] font-semibold text-ink/70 hover:border-primary hover:text-brick disabled:opacity-50"
                        title="Kirim PDF bukti transaksi + QR Code ke email pemesan"
                      >
                        {sendingId === row.id ? "Memproses…" : "Kirim Bukti"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.last_page > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(p - 1, 1))} className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 disabled:opacity-40">Prev</button>
              <span className="text-sm text-ink/60">Halaman {meta.current_page} dari {meta.last_page}</span>
              <button disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
