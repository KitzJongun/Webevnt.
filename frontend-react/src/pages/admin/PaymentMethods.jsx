import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import api from "../../services/api";

export default function PaymentMethods() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ code: "", name: "", instructions: "", is_active: true });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/payment-methods");
      setRows(res.data.data ?? res.data ?? []);
    } catch (e) {
      toast.error("Gagal memuat metode pembayaran.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/payment-methods/${editing}`, form);
        toast.success("Metode diperbarui.");
      } else {
        await api.post("/admin/payment-methods", form);
        toast.success("Metode ditambahkan.");
      }
      setForm({ code: "", name: "", instructions: "", is_active: true });
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menyimpan.");
    }
  };

  const edit = (r) => {
    setEditing(r.id);
    setForm({ code: r.code, name: r.name, instructions: r.instructions || "", is_active: r.is_active });
  };

  const remove = async (id) => {
    if (!confirm("Hapus metode ini?")) return;
    try {
      await api.delete(`/admin/payment-methods/${id}`);
      toast.success("Metode dihapus.");
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menghapus.");
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-black mb-4">Kelola Metode Pembayaran</h1>
      <form onSubmit={submit} className="border border-ink/20 bg-cream p-4 mb-6 space-y-3 max-w-xl">
        <div className="grid grid-cols-2 gap-3">
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Kode (transfer, qris...)" required className="border border-ink/30 bg-paper px-3 py-2 font-serif" />
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama metode" required className="border border-ink/30 bg-paper px-3 py-2 font-serif" />
        </div>
        <textarea value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} placeholder="Instruksi pembayaran" className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" rows={2} />
        <label className="flex items-center gap-2 text-sm font-mono">
          <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
          Aktif
        </label>
        <div className="flex gap-2">
          <button type="submit" className="bg-ink text-paper px-4 py-2 font-mono text-sm uppercase hover:bg-brick">{editing ? "Update" : "Tambah"}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm({ code: "", name: "", instructions: "", is_active: true }); }} className="border border-ink px-4 py-2 font-mono text-sm uppercase">Batal</button>}
        </div>
      </form>

      {loading ? <p className="font-serif italic text-ink/60">Memuat...</p> : (
        <div className="border border-ink/20">
          <table className="w-full koran-table text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2 font-mono text-xs uppercase">Kode</th>
                <th className="p-2 font-mono text-xs uppercase">Nama</th>
                <th className="p-2 font-mono text-xs uppercase">Instruksi</th>
                <th className="p-2 font-mono text-xs uppercase">Status</th>
                <th className="p-2 font-mono text-xs uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-2 font-mono text-xs">{r.code}</td>
                  <td className="p-2 font-serif">{r.name}</td>
                  <td className="p-2 font-serif text-ink/70 text-xs">{r.instructions}</td>
                  <td className="p-2 font-mono text-xs">{r.is_active ? "Aktif" : "Nonaktif"}</td>
                  <td className="p-2 flex gap-2">
                    <button onClick={() => edit(r)} className="text-xs border border-ink px-2 py-1 hover:bg-ink hover:text-paper">Edit</button>
                    <button onClick={() => remove(r.id)} className="text-xs border border-brick text-brick px-2 py-1 hover:bg-brick hover:text-paper">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}