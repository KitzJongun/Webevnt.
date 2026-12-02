import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";

export default function ArticleCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    api
      .get("/admin/article-categories", { signal: controller.signal })
      .then((r) => setCategories(r.data.data || []))
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat kategori.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const refresh = () => setReloadKey((k) => k + 1);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "" });
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || "" });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/article-categories/${editing.slug}`, form);
        toast.success("Kategori diperbarui.");
      } else {
        await api.post("/admin/article-categories", form);
        toast.success("Kategori dibuat.");
      }
      setShowForm(false);
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menyimpan kategori."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (cat) => {
    if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
    try {
      await api.delete(`/admin/article-categories/${cat.slug}`);
      toast.success("Kategori dihapus.");
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus kategori."));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kategori Artikel"
        description="Kelola kategori untuk portal artikel."
        actions={<Button onClick={openCreate}>+ Tambah Kategori</Button>}
      />

      {loading ? (
        <div className="grid place-items-center py-16">
          <Spinner />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : categories.length === 0 ? (
        <EmptyState title="Belum ada kategori" description="Tambahkan kategori pertama Anda." />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="pb-2 pr-4">Nama</th>
                  <th className="pb-2 pr-4">Slug</th>
                  <th className="pb-2 pr-4">Artikel</th>
                  <th className="pb-2">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} className="border-b border-gray-100">
                    <td className="py-3 pr-4 font-semibold text-gray-900">{cat.name}</td>
                    <td className="py-3 pr-4 text-gray-500">{cat.slug}</td>
                    <td className="py-3 pr-4 text-gray-500">{cat.articles_count ?? 0}</td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="text-xs font-semibold text-brick hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(cat)}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Kategori" : "Tambah Kategori"}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-800">Nama</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-800">Deskripsi</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}