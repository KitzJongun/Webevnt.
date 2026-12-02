import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import api from "../../services/api";

const REUPLOAD_NOTE = "Bukti pembayaran tidak valid. Silakan upload ulang bukti pembayaran yang benar.";

export default function PetugasPayments() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [report, setReport] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 10 };
      if (status) params.payment_status = status;
      if (search) params.search = search;
      const res = await api.get("/petugas/payments", { params });
      const d = res.data.data ?? res.data;
      setRows(Array.isArray(d) ? d : d?.data ?? []);
      setMeta(res.data.meta ?? null);
    } catch (e) {
      toast.error("Gagal memuat pembayaran.");
    } finally {
      setLoading(false);
    }
  };

  const loadReport = async () => {
    try {
      const res = await api.get("/petugas/reports/daily");
      setReport(res.data.data ?? res.data);
    } catch {}
  };

  useEffect(() => { load(); }, [page, status, search]);
  useEffect(() => { loadReport(); }, []);

  const verify = async (id, newStatus) => {
    try {
      const res = await api.patch(`/petugas/tamu/${id}/payment`, {
        payment_status: newStatus,
        payment_note: note[id] || (newStatus === "failed" ? REUPLOAD_NOTE : null),
      });
      const data = res.data;
      if (data?.email_error) {
        toast.error(data.message || "Pembayaran diverifikasi, tetapi email gagal dikirim.");
      } else {
        toast.success(data?.message || (newStatus === "paid" ? "Pembayaran diverifikasi." : "Bukti ditolak. User diminta upload ulang."));
      }
      load();
      loadReport();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal memperbarui.");
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-black mb-4">Verifikasi Pembayaran</h1>

      {report && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="border border-ink/20 bg-cream p-3">
            <div className="text-xs font-mono uppercase text-ink/50">Tanggal</div>
            <div className="font-display text-lg font-black">{report.tanggal}</div>
          </div>
          <div className="border border-ink/20 bg-cream p-3">
            <div className="text-xs font-mono uppercase text-ink/50">Total</div>
            <div className="font-display text-lg font-black">{report.total_transaksi}</div>
          </div>
          <div className="border border-ink/20 bg-cream p-3">
            <div className="text-xs font-mono uppercase text-ink/50">Pending</div>
            <div className="font-display text-lg font-black">{report.pending}</div>
          </div>
          <div className="border border-ink/20 bg-cream p-3">
            <div className="text-xs font-mono uppercase text-ink/50">Lunas</div>
            <div className="font-display text-lg font-black">{report.paid}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Cari nama/kode..." className="md:col-span-2 border border-ink/30 bg-paper px-3 py-2 font-serif" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="border border-ink/30 bg-paper px-3 py-2 font-serif">
          <option value="">Semua status bayar</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Ditolak</option>
        </select>
      </div>

      {loading ? <p className="font-serif italic text-ink/60">Memuat...</p> : (
        <div className="border border-ink/20 overflow-x-auto">
          <table className="w-full koran-table text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2 font-mono text-xs uppercase">Nama</th>
                <th className="p-2 font-mono text-xs uppercase">Event</th>
                <th className="p-2 font-mono text-xs uppercase">Kode</th>
                <th className="p-2 font-mono text-xs uppercase">Status Bayar</th>
                <th className="p-2 font-mono text-xs uppercase">Bukti</th>
                <th className="p-2 font-mono text-xs uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td className="p-2 font-serif">
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-ink/60">{t.email}</div>
                  </td>
                  <td className="p-2 font-serif text-ink/70">{t.event?.title}</td>
                  <td className="p-2 font-mono text-xs">{t.ticket_code}</td>
                  <td className="p-2 font-mono text-xs">{t.payment_status_label}</td>
                  <td className="p-2">
                    {t.payment_proof ? <a href={t.payment_proof} target="_blank" rel="noreferrer" className="text-brick underline text-xs">Lihat</a> : <span className="text-xs text-ink/40">-</span>}
                  </td>
                  <td className="p-2 space-y-1">
                    {t.payment_status === "pending" ? (
                      <>
                        <input value={note[t.id] || ""} onChange={(e) => setNote({ ...note, [t.id]: e.target.value })} placeholder="Catatan" className="w-full border border-ink/30 bg-paper px-2 py-1 text-xs font-serif" />
                        <div className="flex gap-1">
                          <button
                            onClick={() => verify(t.id, "paid")}
                            disabled={!t.payment_proof}
                            title={t.payment_proof ? "Verifikasi pembayaran" : "User belum mengunggah bukti"}
                            className="text-xs border border-moss text-moss px-2 py-1 hover:bg-moss hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Verifikasi
                          </button>
                          <button
                            onClick={() => verify(t.id, "failed")}
                            disabled={!t.payment_proof}
                            title={t.payment_proof ? "Minta user upload ulang" : "User belum mengunggah bukti"}
                            className="text-xs border border-brick text-brick px-2 py-1 hover:bg-brick hover:text-paper disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Minta Upload Ulang
                          </button>
                        </div>
                      </>
                    ) : (
                      <span className="text-xs text-ink/40">Selesai</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="border border-ink px-3 py-1 text-sm disabled:opacity-40">Prev</button>
          <span className="font-mono text-sm self-center">{page} / {meta.last_page}</span>
          <button disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className="border border-ink px-3 py-1 text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}