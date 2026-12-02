import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";
import { isKnownCity, provinces } from "../../data/cities";
import { categoryNames } from "../../data/categories";
import {
  createEmptyEventForm,
  EVENT_LIMITS,
  eventToForm,
  validateEventForm,
} from "../../utils/eventForm";

const formatDate = (iso) =>
  new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const rupiah = (value) =>
  Number(value) > 0 ? `Rp ${Number(value).toLocaleString("id-ID")}` : "Gratis";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(createEmptyEventForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [usedCategories, setUsedCategories] = useState([]);

  useEffect(() => {
    api
      .get("/categories", { params: { upcoming: 0 } })
      .then((r) => setUsedCategories(r.data.data.map((c) => c.name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api
      .get("/admin/events", { signal: controller.signal })
      .then((r) => setEvents(r.data.data))
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat daftar event.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const openCreate = () => {
    setEditing(null);
    setForm(createEmptyEventForm());
    setFormError("");
    setImageFile(null);
    setImagePreview("");
    setShowForm(true);
  };

  const openEdit = (event) => {
    setEditing(event);
    setForm(eventToForm(event));
    setFormError("");
    setImageFile(null);
    setImagePreview(event.image_url || "");
    setShowForm(true);
  };

  const pickImage = (e) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : form.image_url);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationError = validateEventForm(form, imageFile);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      payload.append(key, typeof value === "boolean" ? (value ? "1" : "0") : value);
    });
    if (imageFile) payload.append("image", imageFile);
    if (editing) payload.append("_method", "PUT");

    try {
      const res = editing
        ? await api.post(`/admin/events/${editing.slug}`, payload)
        : await api.post("/admin/events", payload);
      toast.success(res.data.message || "Event berhasil disimpan.");
      setShowForm(false);
      refresh();
    } catch (err) {
      const message = errMsg(err, "Gagal menyimpan event.");
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (event) => {
    const label = event.sold_count > 0 ? "arsipkan" : "arsipkan/hapus";
    if (
      !window.confirm(
        `Arsipkan event "${event.title}"? Event tidak akan tampil di halaman publik${
          event.sold_count > 0 ? ", tetapi data tiket tetap tersimpan" : ""
        }.`
      )
    )
      return;
    try {
      const res = await api.delete(`/admin/events/${event.slug}`);
      toast.success(res.data.message || "Event berhasil diarsipkan.");
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal mengarsipkan event."));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Kelola Event"
        description="Buat, ubah, dan hapus event yang tampil di halaman pengunjung."
        actions={
          <>
            <Button as={Link} to="/admin" variant="secondary" size="sm">
              <i className="fa-solid fa-chart-pie" /> Dashboard
            </Button>
            <Button as={Link} to="/admin/city-images" variant="secondary" size="sm">
              <i className="fa-solid fa-image" /> Foto Kota
            </Button>
            <Button size="sm" onClick={openCreate}>
              <i className="fa-solid fa-plus" /> Buat Event
            </Button>
          </>
        }
      />

      {loading ? (
        <Spinner label="Memuat daftar event…" />
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : events.length === 0 ? (
        <EmptyState
          icon="fa-calendar"
          title="Belum ada event"
          description="Buat event pertama kamu untuk mulai menjual tiket."
          action={<Button size="sm" onClick={openCreate}><i className="fa-solid fa-plus" /> Buat Event</Button>}
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-cream text-ink/60 text-left">
              <tr>
                {["Event", "Tanggal", "Harga", "Kuota", "Status", "Aksi"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {events.map((event) => {
                const isPast = new Date(event.event_date) < new Date();
                const soldOut = event.remaining_seats <= 0;

                return (
                  <tr key={event.id} className="hover:bg-cream align-top">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-[240px]">
                        <img
                          src={event.image_url}
                          alt=""
                          className="w-12 h-12  object-cover bg-cream"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-ink truncate max-w-[260px]">{event.title}</p>
                          <p className="text-xs text-ink/40">
                            {event.category} · {event.organizer}
                          </p>
                          <p className="text-xs text-ink/40">
                            <i className="fa-solid fa-location-dot mr-1" />
                            {event.location_label}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink/70 whitespace-nowrap">{formatDate(event.event_date)}</td>
                    <td className="px-4 py-3 font-semibold text-navy whitespace-nowrap">{rupiah(event.price)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-ink">{event.sold_count}</span>
                      <span className="text-ink/40"> / {event.quota}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge tone={isPast ? "neutral" : soldOut ? "danger" : "success"}>
                        {isPast ? "Selesai" : soldOut ? "Tiket Habis" : "Aktif"}
                      </Badge>
                      {event.is_featured && (
                        <Badge tone="primary" className="ml-1">Unggulan</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        onClick={() => openEdit(event)}
                        title="Edit event"
                        className="text-brick hover:bg-cream w-8 h-8 "
                      >
                        <i className="fa-solid fa-pen-to-square" />
                      </button>
                      <button
                        onClick={() => remove(event)}
                        title={event.sold_count > 0 ? "Arsipkan event (data tiket tetap aman)" : "Arsipkan event"}
                        className="text-ink/70 hover:bg-cream w-8 h-8 "
                      >
                        <i className="fa-solid fa-box-archive" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Event" : "Buat Event Baru"} maxWidth="max-w-2xl">
        <p className="mb-4 text-sm text-ink/60">Data langsung tampil di halaman pengunjung.</p>

            {formError && (
              <div className="mb-4  bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">{formError}</div>
            )}

            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2 text-sm font-medium text-ink">
                Judul event
                <input
                  required
                  maxLength={EVENT_LIMITS.title}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="text-sm font-medium text-ink">
                Kategori
                <input
                  required
                  list="event-category-options"
                  maxLength={EVENT_LIMITS.category}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Musik, Olahraga, Seni…"
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
                <datalist id="event-category-options">
                  {[
                    ...categoryNames,
                    ...usedCategories.filter(
                      (name) => !categoryNames.some((n) => n.toLowerCase() === name.toLowerCase())
                    ),
                  ].map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                <span className="mt-1 block text-xs font-normal text-ink/40">
                  Pilih dari saran atau ketik kategori baru.
                </span>
              </label>

              <label className="text-sm font-medium text-ink">
                Penyelenggara
                <input
                  required
                  maxLength={EVENT_LIMITS.organizer}
                  value={form.organizer}
                  onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 text-sm font-medium text-ink">
                Kota penyelenggaraan
                <select
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm text-ink focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="">Pilih kota…</option>
                  {form.location && !isKnownCity(form.location) && (
                    <option value={form.location}>{form.location} (lokasi lama)</option>
                  )}
                  {provinces.map((province) => (
                    <optgroup key={province.name} label={province.name}>
                      {province.cities.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="mt-1 block text-xs font-normal text-ink/40">
                  Semua kota di Indonesia tersedia. Kota ini yang dipakai filter Jelajah.
                </span>
              </label>

              <label className="sm:col-span-2 text-sm font-medium text-ink">
                Lokasi detail (venue / alamat)
                <input
                  maxLength={EVENT_LIMITS.venue}
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="Contoh: Istora Senayan, Jl. Pintu Satu Senayan"
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
                <span className="mt-1 block text-xs font-normal text-ink/40">
                  Opsional. Nama gedung atau alamat lengkap di kota terpilih.
                </span>
              </label>

              <label className="text-sm font-medium text-ink">
                Tanggal & jam
                <input
                  required
                  type="datetime-local"
                  value={form.event_date}
                  onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="text-sm font-medium text-ink">
                Harga (Rp)
                <input
                  required
                  type="number"
                  min="0"
                  max={EVENT_LIMITS.price}
                  step="1000"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="text-sm font-medium text-ink">
                Kuota tiket
                <input
                  required
                  type="number"
                  min="1"
                  max={EVENT_LIMITS.quota}
                  value={form.quota}
                  onChange={(e) => setForm({ ...form, quota: e.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 text-sm font-medium text-ink">
                Gambar event
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={pickImage}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm file:mr-3 file: file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-paper file:text-xs file:font-semibold focus:ring-2 focus:ring-primary focus:outline-none"
                />
                <span className="mt-1 block text-xs font-normal text-ink/40">
                  JPG, PNG, atau WEBP. Maksimal 4 MB.{" "}
                  {editing
                    ? "Kosongkan jika tidak ingin mengganti gambar."
                    : "Pilih file atau isi URL gambar di bawah."}
                </span>
              </label>

              <label className="sm:col-span-2 text-sm font-medium text-ink">
                Atau URL gambar
                <input
                  maxLength={EVENT_LIMITS.image_url}
                  value={form.image_url}
                  onChange={(e) => {
                    setForm({ ...form, image_url: e.target.value });
                    if (!imageFile) setImagePreview(e.target.value);
                  }}
                  placeholder="https://…"
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>

              {imagePreview && (
                <div className="sm:col-span-2">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-32 w-full object-cover  border border-ink/20"
                    onError={() => setImagePreview("")}
                  />
                </div>
              )}

              <label className="sm:col-span-2 text-sm font-medium text-ink">
                Deskripsi
                <textarea
                  required
                  rows="4"
                  maxLength={EVENT_LIMITS.description}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2 flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="rounded border-ink/30 text-brick focus:ring-primary"
                />
                Tandai sebagai event unggulan
              </label>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5  text-sm font-semibold border border-ink/30 text-ink/70 hover:border-stone-400"
                >
                  Batal
                </button>
                <button
                  disabled={saving}
                  className="px-5 py-2.5  text-sm font-semibold bg-ink hover:bg-ink/90 text-paper disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin mr-2" />
                      Menyimpan…
                    </>
                  ) : (
                    "Simpan Event"
                  )}
                </button>
              </div>
            </form>
      </Modal>
    </div>
  );
}
