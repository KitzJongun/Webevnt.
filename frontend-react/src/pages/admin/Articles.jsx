import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import { cityNames } from "../../data/cities";

const emptyForm = {
  title: "",
  excerpt: "",
  region: "",
  content: "",
  category_id: "",
  event_id: "",
  status: "draft",
  published_at: "",
  cover_image: "",
};

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");

  useEffect(() => {
    api.get("/admin/article-categories").then((r) => setCategories(r.data.data || [])).catch(() => {});
    api.get("/admin/events").then((r) => setEvents(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    api
      .get("/admin/articles", { signal: controller.signal })
      .then((r) => setArticles(r.data.data || []))
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat artikel.");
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
    setForm(emptyForm);
    setCoverFile(null);
    setCoverPreview("");
    setShowForm(true);
  };

  const openEdit = (article) => {
    setEditing(article);
    setForm({
      title: article.title || "",
      excerpt: article.excerpt || "",
      region: article.region || "",
      content: article.content || "",
      category_id: article.category?.id || "",
      event_id: article.event?.id || "",
      status: article.status || "draft",
      published_at: article.published_at ? article.published_at.slice(0, 16) : "",
      cover_image: article.cover_image || "",
    });
    setCoverFile(null);
    setCoverPreview(article.cover_image || "");
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      if (form.excerpt) fd.append("excerpt", form.excerpt);
      if (form.region) fd.append("region", form.region);
      fd.append("content", form.content);
      if (form.category_id) fd.append("category_id", form.category_id);
      if (form.event_id) fd.append("event_id", form.event_id);
      fd.append("status", form.status);
      if (form.published_at) fd.append("published_at", form.published_at);
      if (coverFile) fd.append("cover", coverFile);
      else if (form.cover_image) fd.append("cover_image", form.cover_image);

      if (editing) {
        fd.append("_method", "PUT");
        await api.post(`/admin/articles/${editing.slug}`, fd);
        toast.success("Artikel diperbarui.");
      } else {
        await api.post("/admin/articles", fd);
        toast.success("Artikel dibuat.");
      }
      setShowForm(false);
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menyimpan artikel."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (article) => {
    if (!window.confirm(`Hapus artikel "${article.title}"?`)) return;
    try {
      await api.delete(`/admin/articles/${article.slug}`);
      toast.success("Artikel dihapus.");
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus artikel."));
    }
  };

  const filtered = articles.filter((a) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (a.title || "").toLowerCase().includes(q) ||
      (a.region || "").toLowerCase().includes(q) ||
      (a.category?.name || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Artikel"
        description="Kelola artikel portal."
        actions={<Button onClick={openCreate}>+ Tambah Artikel</Button>}
      />

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul/daerah/kategori..."
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20 sm:w-72"
        />
      </div>

      {loading ? (
        <div className="grid place-items-center py-16">
          <Spinner />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : filtered.length === 0 ? (
        <EmptyState title="Belum ada artikel" description="Tambahkan artikel pertama Anda." />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="pb-2 pr-4">Judul</th>
                  <th className="pb-2 pr-4">Kategori</th>
                  <th className="pb-2 pr-4">Daerah</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2 pr-4">Views</th>
                  <th className="pb-2">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id} className="border-b border-gray-100">
                    <td className="py-3 pr-4 font-semibold text-gray-900">
                      <Link to={`/artikel/${a.slug}`} className="hover:text-brick" target="_blank">
                        {a.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-gray-500">{a.category?.name || "-"}</td>
                    <td className="py-3 pr-4 text-gray-500">{a.region || "-"}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          a.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-gray-500">{a.views}</td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(a)}
                          className="text-xs font-semibold text-brick hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(a)}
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

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Artikel" : "Tambah Artikel"} maxWidth="max-w-2xl">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-800">Judul</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-800">Ringkasan</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
              rows={2}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-800">Daerah/Region</label>
            <select
              value={form.region}
              onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
            >
              <option value="">- Tanpa daerah -</option>
              {cityNames.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-800">Isi</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              required
              rows={6}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-800">Kategori</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
              >
                <option value="">- Tanpa kategori -</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-800">Event Terkait</label>
              <select
                value={form.event_id}
                onChange={(e) => setForm((f) => ({ ...f, event_id: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
              >
                <option value="">- Tanpa event -</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-800">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-800">Tanggal Publish</label>
              <input
                type="datetime-local"
                value={form.published_at}
                onChange={(e) => setForm((f) => ({ ...f, published_at: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-800">Cover (URL atau upload)</label>
            <input
              value={form.cover_image}
              onChange={(e) => setForm((f) => ({ ...f, cover_image: e.target.value }))}
              placeholder="https://... (kosongkan jika upload)"
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setCoverFile(f || null);
                if (f) setCoverPreview(URL.createObjectURL(f));
              }}
              className="mt-2 block w-full text-sm text-gray-600"
            />
            {(coverPreview || form.cover_image) && (
              <img
                src={coverPreview || form.cover_image}
                alt="preview"
                className="mt-2 h-32 w-full rounded-lg object-cover"
              />
            )}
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