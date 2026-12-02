import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import api from "../../services/api";

export default function Tamu() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [eventId, setEventId] = useState("");
  const [page, setPage] = useState(1);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ event_id: "", name: "", email: "", phone: "", kirim_email: true });
  const [adding, setAdding] = useState(false);

  const [qrPreview, setQrPreview] = useState(null); // {id, data}

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 10 };
      if (search) params.search = search;
      if (status) params.status = status;
      if (eventId) params.event_id = eventId;
      const res = await api.get("/admin/tamu", { params });
      const d = res.data.data ?? res.data;
      setRows(Array.isArray(d) ? d : d?.data ?? []);
      setMeta(res.data.meta ?? null);
    } catch (e) {
      toast.error("Gagal memuat tamu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get("/admin/events").then((res) => {
      const d = res.data.data ?? res.data;
      setEvents(Array.isArray(d) ? d : []);
    }).catch(() => setEvents([]));
  }, []);

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [search, status, eventId, page]);

  const submitAdd = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await api.post("/admin/tamu", {
        event_id: Number(form.event_id),
        name: form.name,
        email: form.email,
        phone: form.phone,
        kirim_email: form.kirim_email,
      });
      toast.success("Tamu berhasil ditambahkan.");
      setShowAdd(false);
      setForm({ event_id: "", name: "", email: "", phone: "", kirim_email: true });
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menambah tamu.");
    } finally {
      setAdding(false);
    }
  };

  const previewQr = async (id) => {
    try {
      const res = await api.get(`/admin/tamu/${id}/qr`);
      const d = res.data.data ?? res.data;
      setQrPreview({ id, data: d });
    } catch (err) {
      toast.error("Gagal memuat QR.");
    }
  };

  const sendEmail = async (id) => {
    try {
      const res = await api.post(`/admin/tamu/${id}/send-email`);
      toast.success(res.data.message || "Email terkirim.");
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal kirim email.");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-display text-3xl font-black">Buku Tamu</h1>
        <button onClick={() => setShowAdd(true)} className="bg-ink text-paper px-4 py-2 font-mono text-sm uppercase hover:bg-brick">
          + Tambah Manual
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Cari nama/email/kode..." className="md:col-span-2 border border-ink/30 bg-paper px-3 py-2 font-serif" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="border border-ink/30 bg-paper px-3 py-2 font-serif">
          <option value="">Semua status</option>
          <option value="belum_hadir">Belum Hadir</option>
          <option value="hadir">Hadir</option>
        </select>
        <select value={eventId} onChange={(e) => { setEventId(e.target.value); setPage(1); }} className="border border-ink/30 bg-paper px-3 py-2 font-serif">
          <option value="">Semua event</option>
          {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="font-serif italic text-ink/60">Memuat...</p>
      ) : (
        <div className="border border-ink/20 overflow-x-auto">
          <table className="w-full koran-table text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2 font-mono text-xs uppercase">Nama</th>
                <th className="p-2 font-mono text-xs uppercase">Event</th>
                <th className="p-2 font-mono text-xs uppercase">Tipe/Qty</th>
                <th className="p-2 font-mono text-xs uppercase">Kode</th>
                <th className="p-2 font-mono text-xs uppercase">Status</th>
                <th className="p-2 font-mono text-xs uppercase">Bayar</th>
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
                  <td className="p-2 font-mono text-xs">{t.ticket_type_label} ×{t.quantity}</td>
                  <td className="p-2 font-mono text-xs">{t.ticket_code}</td>
                  <td className="p-2 font-mono text-xs">{t.status_label}</td>
                  <td className="p-2 font-mono text-xs">{t.payment_status_label}</td>
                  <td className="p-2 flex gap-2">
                    <button onClick={() => previewQr(t.id)} className="text-xs border border-ink px-2 py-1 hover:bg-ink hover:text-paper">QR</button>
                    <button onClick={() => sendEmail(t.id)} className="text-xs border border-brick text-brick px-2 py-1 hover:bg-brick hover:text-paper">Email</button>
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

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 no-print">
          <form onSubmit={submitAdd} className="bg-paper border-2 border-ink p-5 w-full max-w-md">
            <h2 className="font-display text-xl font-bold mb-3">Tambah Tamu Manual</h2>
            <div className="space-y-3">
              <select value={form.event_id} onChange={(e) => setForm({ ...form, event_id: e.target.value })} required className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif">
                <option value="">Pilih event</option>
                {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
              </select>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama" required className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" />
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" required className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="No HP" required className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" />
              <label className="flex items-center gap-2 text-sm font-serif text-ink/70">
                <input type="checkbox" checked={form.kirim_email} onChange={(e) => setForm({ ...form, kirim_email: e.target.checked })} />
                Kirim bukti transaksi ke Gmail
              </label>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" disabled={adding} className="flex-1 bg-ink text-paper py-2 font-mono text-sm uppercase hover:bg-brick disabled:opacity-50">{adding ? "..." : "Simpan"}</button>
              <button type="button" onClick={() => setShowAdd(false)} className="flex-1 border border-ink py-2 font-mono text-sm uppercase">Batal</button>
            </div>
          </form>
        </div>
      )}

      {/* QR preview modal */}
      {qrPreview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 no-print" onClick={() => setQrPreview(null)}>
          <div className="bg-paper border-2 border-ink p-5 max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-xl font-bold mb-2">Preview QR</h2>
            <p className="text-sm font-serif mb-2">{qrPreview.data?.name} • {qrPreview.data?.ticket_code}</p>
            {qrPreview.data?.qr_image ? (
              <img src={qrPreview.data.qr_image} alt="QR" className="mx-auto w-52 h-52 border border-ink/20" />
            ) : (
              <p className="font-mono text-xs text-ink/50">QR tidak tersedia</p>
            )}
            <p className="text-xs font-mono text-ink/50 mt-2 break-all">{qrPreview.data?.qr_content}</p>
            <button onClick={() => setQrPreview(null)} className="mt-3 w-full border border-ink py-2 font-mono text-sm uppercase">Tutup</button>
          </div>
        </div>
      )}
    </div>
  );
}