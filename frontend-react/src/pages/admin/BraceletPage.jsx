import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowUp, ImagePlus, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
export default function BraceletPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [setting, setSetting] = useState({ image_url: null });
  const [descriptions, setDescriptions] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [savingImage, setSavingImage] = useState(false);

  const [descText, setDescText] = useState("");
  const [descOrder, setDescOrder] = useState("");
  const [editing, setEditing] = useState(null);
  const [savingDesc, setSavingDesc] = useState(false);

  const load = async (signal) => {
    const res = await api.get("/admin/bracelet-page", { signal });
    setSetting(res.data.data.setting || { image_url: null });
    setDescriptions(res.data.data.descriptions || []);
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    load(controller.signal)
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat konten gelang.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const refresh = async () => {
    try {
      await load();
    } catch (e) {
      toast.error(errMsg(e, "Gagal memuat ulang data."));
    }
  };

  const pickFile = (e) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    setPreview(selected ? URL.createObjectURL(selected) : "");
  };

  const uploadImage = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Pilih file foto gelang terlebih dahulu.");
      return;
    }
    setSavingImage(true);
    try {
      const payload = new FormData();
      payload.append("image", file);
      const res = await api.post("/admin/bracelet-page/image", payload);
      setSetting(res.data.data.setting || { image_url: null });
      setFile(null);
      setPreview("");
      toast.success(res.data.message || "Foto gelang diperbarui.");
    } catch (err) {
      toast.error(errMsg(err, "Gagal mengunggah foto gelang."));
    } finally {
      setSavingImage(false);
    }
  };

  const removeImage = async () => {
    if (!setting.image_url) return;
    if (!window.confirm("Hapus foto gelang dari halaman publik?")) return;
    try {
      const res = await api.delete("/admin/bracelet-page/image");
      setSetting(res.data.data.setting || { image_url: null });
      toast.success(res.data.message || "Foto gelang dihapus.");
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus foto gelang."));
    }
  };

  const resetDescForm = () => {
    setDescText("");
    setDescOrder("");
    setEditing(null);
  };

  const submitDescription = async (e) => {
    e.preventDefault();
    if (!descText.trim()) {
      toast.error("Deskripsi wajib diisi.");
      return;
    }
    setSavingDesc(true);
    try {
      const payload = {
        description: descText.trim(),
        ...(descOrder !== "" ? { sort_order: Number(descOrder) } : {}),
      };
      if (editing) {
        await api.put(`/admin/bracelet-page/descriptions/${editing.id}`, payload);
        toast.success("Deskripsi diperbarui.");
      } else {
        await api.post("/admin/bracelet-page/descriptions", payload);
        toast.success("Deskripsi ditambahkan.");
      }
      resetDescForm();
      await refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menyimpan deskripsi."));
    } finally {
      setSavingDesc(false);
    }
  };

  const startEdit = (item) => {
    setEditing(item);
    setDescText(item.description || "");
    setDescOrder(item.sort_order ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeDescription = async (item) => {
    if (!window.confirm("Hapus deskripsi ini?")) return;
    try {
      await api.delete(`/admin/bracelet-page/descriptions/${item.id}`);
      if (editing?.id === item.id) resetDescForm();
      toast.success("Deskripsi dihapus.");
      await refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus deskripsi."));
    }
  };

  if (loading) return <Spinner label="Memuat konten gelang…" />;
  if (error) return <div className="mx-auto max-w-xl px-4 py-16"><ErrorState message={error} onRetry={() => window.location.reload()} /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Konten Gelang QRIS"
        description="Atur foto dan deskripsi yang tampil di halaman Tiket Gelang publik."
        actions={
          <>
            <Button as={Link} to="/admin" variant="secondary" size="sm">Dashboard</Button>
            <Button as="a" href="/tiket-gelang" target="_blank" rel="noreferrer" variant="secondary" size="sm">Lihat Halaman Publik</Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <form onSubmit={uploadImage} className=" border border-ink/20 bg-paper  p-5 shadow-sm">
            <h2 className="font-bold text-navy">Foto Gelang</h2>
            <p className="mt-1 text-xs text-ink/60">JPG, PNG, atau WEBP, maksimal 4 MB. Foto ini ditampilkan di halaman Tiket Gelang.</p>

            <div className="mt-4 overflow-hidden  border border-dashed border-ink/30 bg-cream">
              {preview || setting.image_url ? (
                <img src={preview || setting.image_url} alt="Foto gelang" className="h-44 w-full object-cover" />
              ) : (
                <div className="grid h-44 place-items-center text-center text-xs text-ink/40">
                  <span>
                    <ImagePlus className="mx-auto mb-2 h-7 w-7" />
                    Belum ada foto gelang
                  </span>
                </div>
              )}
            </div>

            <label className="mt-4 block text-sm font-medium text-ink">
              Pilih foto
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={pickFile}
                className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm file:mr-3 file: file:border-0 file:bg-cream file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brick focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>

            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                disabled={savingImage || !file}
                className="flex-1  bg-ink px-4 py-2.5 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-50"
              >
                {savingImage ? "Mengunggah…" : setting.image_url ? "Ganti Foto" : "Simpan Foto"}
              </button>
              {setting.image_url && (
                <button
                  type="button"
                  onClick={removeImage}
                  className=" border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
                  title="Hapus foto"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>

          <form onSubmit={submitDescription} className=" border border-ink/20 bg-paper  p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-navy">{editing ? "Edit Deskripsi" : "Tambah Deskripsi"}</h2>
              {editing && (
                <button type="button" onClick={resetDescForm} className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 hover:text-ink">
                  <X className="h-3.5 w-3.5" /> Batal
                </button>
              )}
            </div>

            <label className="mt-4 block text-sm font-medium text-ink">
              Deskripsi
              <textarea
                required
                rows={4}
                value={descText}
                onChange={(e) => setDescText(e.target.value)}
                placeholder="Tulis deskripsi/keunggulan gelang…"
                className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
            <label className="mt-3 block text-sm font-medium text-ink">
              Urutan (opsional)
              <input
                type="number"
                min="0"
                value={descOrder}
                onChange={(e) => setDescOrder(e.target.value)}
                placeholder="0, 1, 2…"
                className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>

            <button
              type="submit"
              disabled={savingDesc}
              className="mt-4 w-full inline-flex items-center justify-center gap-2  bg-ink px-4 py-2.5 text-sm font-semibold text-paper hover:bg-ink/90 disabled:opacity-50"
            >
              {savingDesc ? "Menyimpan…" : editing ? <><Save className="h-4 w-4" /> Simpan Perubahan</> : <><Plus className="h-4 w-4" /> Tambah Deskripsi</>}
            </button>
          </form>
        </div>

        <section className=" border border-ink/20 bg-paper  p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-bold text-navy">Daftar Deskripsi</h2>
            <span className="text-xs text-ink/40">{descriptions.length} item</span>
          </div>

          {descriptions.length === 0 ? (
            <div className=" border border-dashed border-ink/20 p-8 text-center text-sm text-ink/60">
              Belum ada deskripsi. Tambahkan poin deskripsi/keunggulan gelang di form samping.
            </div>
          ) : (
            <ul className="space-y-3">
              {descriptions.map((item) => (
                <li key={item.id} className="flex items-start gap-3  border border-ink/20 p-4">
                  <span className="mt-0.5 inline-flex items-center gap-1  bg-cream px-2 py-1 text-[11px] font-semibold text-ink/70">
                    <ArrowUp className="h-3 w-3 rotate-180" /> {item.sort_order}
                  </span>
                  <p className="min-w-0 flex-1 whitespace-pre-line text-sm text-ink">{item.description}</p>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => startEdit(item)} className="grid h-8 w-8 place-items-center  text-ink/60 hover:bg-cream hover:text-brick" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => removeDescription(item)} className="grid h-8 w-8 place-items-center  text-ink/60 hover:bg-red-50 hover:text-red-600" title="Hapus">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
