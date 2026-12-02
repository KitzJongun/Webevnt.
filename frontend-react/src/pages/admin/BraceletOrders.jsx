import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  Package,
  Pencil,
  Plus,
  QrCode,
  Search,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import useDebounce from "../../hooks/useDebounce";
import { ErrorState } from "../../components/Feedback";

const rupiah = (value) => `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const EMPTY_FORM = {
  customer_name: "",
  quantity: 100,
  material: "kain",
  with_qr: true,
  status: "pending",
};

const STATUS_STYLE = {
  pending: "bg-cream text-ink",
  selesai: "bg-cream text-ink",
};

export default function BraceletOrders() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, from: 0, to: 0 });
  const [stats, setStats] = useState({ total_orders: 0, pending_orders: 0, completed_orders: 0, total_revenue: 0 });
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 400);
  const [filters, setFilters] = useState({ status: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFilters((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api
      .get("/admin/bracelet-orders", {
        params: {
          search: search || undefined,
          status: filters.status || undefined,
          page: filters.page,
          per_page: 10,
        },
        signal: controller.signal,
      })
      .then((r) => {
        setRows(r.data.data);
        setMeta(r.data.meta);
        if (r.data.stats) setStats(r.data.stats);
      })
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat pesanan gelang.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, filters, reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (order) => {
    setEditing(order);
    setForm({
      customer_name: order.customer_name,
      quantity: order.quantity,
      material: order.material,
      with_qr: order.with_qr,
      status: order.status,
    });
    setFormError("");
    setFormOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    const payload = {
      customer_name: form.customer_name.trim(),
      quantity: Number(form.quantity),
      material: form.material,
      with_qr: form.with_qr,
      status: form.status,
    };

    try {
      const res = editing
        ? await api.put(`/admin/bracelet-orders/${editing.id}`, payload)
        : await api.post("/admin/bracelet-orders", payload);
      toast.success(res.data.message || "Pesanan disimpan.");
      setFormOpen(false);
      refresh();
    } catch (err) {
      const message = errMsg(err, "Gagal menyimpan pesanan.");
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (order) => {
    if (!window.confirm(`Hapus pesanan ${order.order_code} atas nama ${order.customer_name}?`)) return;

    try {
      const res = await api.delete(`/admin/bracelet-orders/${order.id}`);
      toast.success(res.data.message || "Pesanan dihapus.");
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus pesanan."));
    }
  };

  const cards = [
    { label: "Total Pesanan", value: stats.total_orders.toLocaleString("id-ID"), icon: Package, color: "bg-cream text-ink/70" },
    { label: "Pending", value: stats.pending_orders.toLocaleString("id-ID"), icon: Clock3, color: "bg-cream text-ink/70" },
    { label: "Selesai", value: stats.completed_orders.toLocaleString("id-ID"), icon: CheckCircle2, color: "bg-cream text-ink/70" },
    { label: "Total Nilai", value: rupiah(stats.total_revenue), icon: Wallet, color: "bg-cream text-ink/70" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Kelola Pesanan Gelang</h1>
          <p className="text-sm text-ink/60">Pesanan cetak tiket gelang Texora dari halaman publik.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2  bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-ink/90"
        >
          <Plus className="h-4 w-4" />
          Tambah Pesanan Baru
        </button>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className=" border border-ink/20 bg-paper  p-5 shadow-sm">
            <span className={`grid h-10 w-10 place-items-center  ${color}`}>
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink/40">{label}</p>
            <p className="mt-1 text-xl font-extrabold text-navy">{value}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 grid gap-3  border border-ink/20 bg-paper  p-4 shadow-sm md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari ID pesanan atau nama pemesan…"
            className="w-full  border border-ink/30 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>

      {error && <ErrorState message={error} onRetry={refresh} className="mb-4 text-left" />}

      <div className="overflow-x-auto  border border-ink/20 bg-paper  shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-cream text-left text-ink/60">
            <tr>
              {["ID Pesanan", "Nama Pemesan", "Jumlah (pcs)", "Bahan", "QR Code", "Total Harga", "Status", "Aksi"].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan="8" className="px-4 py-10 text-center text-ink/40">
                  <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                  Memuat pesanan…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-4 py-10 text-center text-ink/40">
                  <Package className="mx-auto mb-2 h-8 w-8 text-stone-300" />
                  Belum ada pesanan yang cocok.
                </td>
              </tr>
            ) : (
              rows.map((order) => (
                <tr key={order.id} className="hover:bg-cream">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-navy">
                    {order.order_code}
                    <span className="mt-0.5 block font-sans text-[11px] font-normal text-ink/40">
                      {order.created_at_label}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">{order.customer_name}</td>
                  <td className="px-4 py-3 text-ink/70">{order.quantity.toLocaleString("id-ID")}</td>
                  <td className="px-4 py-3 text-ink/70">{order.material_label}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1  px-2.5 py-1 text-xs font-semibold ${
                        order.with_qr ? "bg-cream text-ink" : "bg-cream text-ink/60"
                      }`}
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      {order.qr_label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink">{rupiah(order.total_price)}</td>
                  <td className="px-4 py-3">
                    <span className={` px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[order.status] || STATUS_STYLE.pending}`}>
                      {order.status_label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openEdit(order)}
                      className="mr-1 grid h-8 w-8 place-items-center  text-brick transition hover:bg-cream"
                      title="Edit pesanan"
                      aria-label={`Edit pesanan ${order.order_code}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(order)}
                      className="grid h-8 w-8 place-items-center  text-red-600 transition hover:bg-red-50"
                      title="Hapus pesanan"
                      aria-label={`Hapus pesanan ${order.order_code}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink/60">
          {meta.total > 0 ? `Menampilkan ${meta.from}–${meta.to} dari ${meta.total} pesanan` : "Tidak ada data"}
        </p>
        {meta.last_page > 1 && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={meta.current_page <= 1}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
              className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-sm text-ink/60">
              Halaman {meta.current_page} dari {meta.last_page}
            </span>
            <button
              type="button"
              disabled={meta.current_page >= meta.last_page}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
              className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={() => setFormOpen(false)}>
          <div
            className="w-full max-w-md  bg-paper p-6"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bracelet-order-form-title"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="bracelet-order-form-title" className="text-xl font-bold text-navy">
                  {editing ? "Edit Pesanan" : "Tambah Pesanan Baru"}
                </h2>
                <p className="mt-0.5 text-xs text-ink/60">
                  {editing ? `Kode pesanan ${editing.order_code}` : "Pesanan akan mendapat kode otomatis."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="grid h-8 w-8 place-items-center  text-ink/40 hover:bg-cream hover:text-ink/70"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4  border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</div>
            )}

            <form onSubmit={save} className="space-y-3">
              <label className="block text-sm font-medium text-ink">
                Nama pemesan
                <input
                  required
                  maxLength={120}
                  value={form.customer_name}
                  onChange={(event) => setForm({ ...form, customer_name: event.target.value })}
                  placeholder="Nama pemesan / event"
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </label>

              <label className="block text-sm font-medium text-ink">
                Jumlah (pcs)
                <input
                  required
                  type="number"
                  min="1"
                  max="10000"
                  value={form.quantity}
                  onChange={(event) => setForm({ ...form, quantity: event.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-medium text-ink">
                  Bahan
                  <select
                    value={form.material}
                    onChange={(event) => setForm({ ...form, material: event.target.value })}
                    className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="kain">Kain</option>
                    <option value="kertas">Kertas</option>
                  </select>
                </label>
                <label className="block text-sm font-medium text-ink">
                  QR Code
                  <select
                    value={form.with_qr ? "dengan" : "tanpa"}
                    onChange={(event) => setForm({ ...form, with_qr: event.target.value === "dengan" })}
                    className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="dengan">Dengan QR</option>
                    <option value="tanpa">Tanpa QR</option>
                  </select>
                </label>
              </div>

              <label className="block text-sm font-medium text-ink">
                Status
                <select
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="pending">Pending</option>
                  <option value="selesai">Selesai</option>
                </select>
              </label>

              <div className="flex items-center justify-between  bg-cream px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink">Total harga</span>
                <span className="text-lg font-black text-navy">{rupiah((Number(form.quantity) || 0) * 3000)}</span>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2  bg-ink py-2.5 text-sm font-bold text-paper transition hover:bg-ink/90 disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {saving ? "Menyimpan…" : "Simpan Pesanan"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
