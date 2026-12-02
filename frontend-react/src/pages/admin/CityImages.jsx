import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";import { provinces, totalCities } from "../../data/cities";

export default function CityImages() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [city, setCity] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api
      .get("/admin/city-images", { signal: controller.signal })
      .then((r) => setImages(r.data.data))
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat foto kota.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const existing = images.find((item) => item.city === city);
  const refresh = () => setReloadKey((key) => key + 1);

  const pickCity = (value) => {
    setCity(value);
    setFormError("");
    const found = images.find((item) => item.city === value);
    setFile(null);
    setPreview(found?.image_url ?? "");
  };

  const pickFile = (e) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setPreview(selected ? URL.createObjectURL(selected) : existing?.image_url ?? "");
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!city) {
      setFormError("Pilih kota terlebih dahulu.");
      return;
    }

    if (!file && !existing) {
      setFormError("Pilih file foto kota.");
      return;
    }

    setSaving(true);

    const payload = new FormData();
    payload.append("city", city);
    if (file) payload.append("image", file);

    try {
      const res = existing
        ? await api.post(`/admin/city-images/${existing.id}`, payload)
        : await api.post("/admin/city-images", payload);

      toast.success(res.data.message || "Foto kota berhasil disimpan.");
      setCity("");
      setFile(null);
      setPreview("");
      refresh();
    } catch (err) {
      const message = errMsg(err, "Gagal menyimpan foto kota.");
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Hapus foto kota ${item.city}?`)) return;

    try {
      const res = await api.delete(`/admin/city-images/${item.id}`);
      toast.success(res.data.message || "Foto kota berhasil dihapus.");
      if (item.city === city) {
        setFile(null);
        setPreview("");
      }
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus foto kota."));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Foto Kota"
        description="Unggah foto ikonik tiap kota untuk kartu Jelajah regional di beranda."
        actions={
          <>
            <Button as={Link} to="/admin" variant="secondary" size="sm">
              <i className="fa-solid fa-chart-pie" /> Dashboard
            </Button>
            <Button as={Link} to="/admin/events" variant="secondary" size="sm">
              <i className="fa-solid fa-calendar-days" /> Kelola Event
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form
          onSubmit={submit}
          className="h-fit  border border-ink/20 bg-paper  p-5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-navy">
              {existing ? "Ganti foto kota" : "Unggah foto kota"}
            </h2>
            <span className=" bg-cream px-2.5 py-1 text-[11px] font-semibold text-brick">
              {images.length}/{totalCities} kota
            </span>
          </div>

          <label className="mt-4 block text-sm font-medium text-ink">
            Kota
            <select
              required
              value={city}
              onChange={(e) => pickCity(e.target.value)}
              className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
            >
              <option value="">Pilih kota…</option>
              {provinces.map((province) => (
                <optgroup key={province.name} label={province.name}>
                  {province.cities.map((name) => (
                    <option key={name} value={name}>
                      {name}
                      {images.some((item) => item.city === name) ? " ✓" : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <span className="mt-1 block text-xs font-normal text-ink/40">
              Tanda ✓ berarti kota sudah punya foto dan akan diganti.
            </span>
          </label>

          <label className="mt-4 block text-sm font-medium text-ink">
            File foto
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={pickFile}
              className="mt-1 w-full  border border-ink/30 px-3 py-2 text-sm file:mr-3 file: file:border-0 file:bg-cream file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brick focus:ring-2 focus:ring-primary focus:outline-none"
            />
            <span className="mt-1 block text-xs font-normal text-ink/40">
              JPG, PNG, atau WEBP, maksimal 4 MB. Rasio lanskap (4:3 atau 16:9) paling pas.
            </span>
          </label>

          <div className="mt-4 overflow-hidden  border border-dashed border-ink/30 bg-cream">
            {preview ? (
              <img src={preview} alt="Pratinjau foto kota" className="h-40 w-full object-cover" />
            ) : (
              <div className="grid h-40 place-items-center text-center text-xs text-ink/40">
                <span>
                  <i className="fa-regular fa-image mb-2 block text-2xl" />
                  Pratinjau foto
                </span>
              </div>
            )}
          </div>

          {formError && (
            <p className="mt-3  bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-4 w-full  bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-ink/90 disabled:opacity-60"
          >
            {saving ? (
              "Menyimpan…"
            ) : existing ? (
              <>
                <i className="fa-solid fa-rotate mr-2" />
                Ganti Foto
              </>
            ) : (
              <>
                <i className="fa-solid fa-cloud-arrow-up mr-2" />
                Simpan Foto
              </>
            )}
          </button>
        </form>

        <section>
          {loading ? (
            <Spinner label="Memuat foto kota…" />
          ) : error ? (
            <ErrorState message={error} onRetry={refresh} />
          ) : images.length === 0 ? (
            <div className=" border border-ink/20 bg-paper  p-10 text-center text-ink/60">
              <i className="fa-regular fa-images mb-3 text-3xl" />
              <p>Belum ada foto kota. Unggah foto pertama lewat form di samping.</p>
            </div>
          ) : (
            <>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-bold text-navy">Foto tersimpan</h2>
                <span className="text-xs text-ink/40">Klik ganti atau hapus pada kartu.</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {images.map((item) => (
                  <div
                    key={item.id}
                    className="group overflow-hidden  border border-ink/20 bg-paper  shadow-sm"
                  >
                    <div className="relative">
                      <img
                        src={item.image_url}
                        alt={`Foto ${item.city}`}
                        loading="lazy"
                        className="h-32 w-full object-cover"
                      />
                      <span className="absolute left-2 top-2  bg-navy/80 px-2.5 py-1 text-[10px] font-bold text-paper ">
                        {item.city}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <span className="text-xs text-ink/40">Foto beranda</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            pickCity(item.city);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className=" border border-ink/30 px-2.5 py-1 text-[11px] font-semibold text-ink/70 transition hover:border-primary hover:text-brick"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(item)}
                          className=" border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
