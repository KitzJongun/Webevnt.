import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import useDebounce from "../../hooks/useDebounce";
import { ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
export default function PetugasTamu() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, from: 0, to: 0 });
  const [events, setEvents] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 400);
  const [filters, setFilters] = useState({ status: "", event_id: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    api
      .get("/events")
      .then((r) => setEvents(r.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setFilters((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api
      .get("/petugas/tamu", {
        params: {
          search: search || undefined,
          status: filters.status || undefined,
          event_id: filters.event_id || undefined,
          page: filters.page,
          per_page: 10,
        },
        signal: controller.signal,
      })
      .then((r) => {
        setRows(r.data.data);
        setMeta(r.data.meta);
      })
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat data tamu.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, filters, reloadKey]);

  const updateFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  const refresh = () => setReloadKey((key) => key + 1);

  const setStatus = async (tamu, status) => {
    setUpdatingId(tamu.id);
    try {
      const res = await api.patch(`/petugas/tamu/${tamu.id}/status`, { status });
      toast.success(res.data.message || "Status tamu diperbarui.");
      setRows((prev) => prev.map((row) => (row.id === tamu.id ? { ...row, ...res.data.data } : row)));
    } catch (e) {
      toast.error(errMsg(e, "Gagal memperbarui status tamu."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <PageHeader
        title="Daftar Tamu"
        description="Pantau dan perbarui status kehadiran pengunjung."
        actions={
          <>
            <Button as={Link} to="/petugas" variant="secondary" size="sm">
              <i className="fa-solid fa-qrcode" /> Scanner
            </Button>
            <Button variant="secondary" size="sm" onClick={refresh}>
              <i className="fa-solid fa-rotate" /> Muat Ulang
            </Button>
          </>
        }
      />

      <Card className="mb-4" padding="p-4">
        <div className="grid gap-3 md:grid-cols-3">
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama / email / kode tiket / HP…"
            className="w-full  border border-ink/30 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => updateFilter("status", e.target.value)}
          className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Semua Status</option>
          <option value="belum_hadir">Belum Hadir</option>
          <option value="hadir">Hadir</option>
        </select>
        <select
          value={filters.event_id}
          onChange={(e) => updateFilter("event_id", e.target.value)}
          className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Semua Event</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>
        </div>
      </Card>

      {error && <ErrorState message={error} onRetry={refresh} className="mb-4 text-left" />}

      <Card padding="p-0" className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-cream text-left text-ink/60">
            <tr>
              {["Tamu", "Event", "Kode Tiket", "Status", "Check-in", "Aksi"].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-ink/40">
                  <i className="fa-solid fa-spinner fa-spin mr-2" />
                  Memuat data tamu…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-ink/40">
                  Tidak ada data tamu yang cocok.
                </td>
              </tr>
            ) : (
              rows.map((t) => {
                const busy = updatingId === t.id;
                return (
                  <tr key={t.id} className="hover:bg-cream">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{t.name}</p>
                      <p className="text-xs text-ink/40">{t.email}</p>
                      <p className="text-xs text-ink/40">{t.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-ink/70">{t.event?.title || "-"}</td>
                    <td className="px-4 py-3 font-mono text-xs">{t.ticket_code}</td>
                    <td className="px-4 py-3">
                      <Badge tone={t.status === "hadir" ? "success" : "warning"}>{t.status_label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink/60">{t.checked_in_at_label || "-"}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {t.status === "hadir" ? (
                        <button
                          disabled={busy}
                          onClick={() => setStatus(t, "belum_hadir")}
                          className=" border border-ink/30 bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:bg-cream disabled:opacity-50"
                        >
                          {busy ? <i className="fa-solid fa-spinner fa-spin" /> : <><i className="fa-solid fa-rotate-left mr-1" />Batalkan Hadir</>}
                        </button>
                      ) : (
                        <button
                          disabled={busy}
                          onClick={() => setStatus(t, "hadir")}
                          className=" bg-stone-600 px-3 py-1.5 text-xs font-semibold text-paper hover:bg-stone-700 disabled:opacity-50"
                        >
                          {busy ? <i className="fa-solid fa-spinner fa-spin" /> : <><i className="fa-solid fa-circle-check mr-1" />Tandai Hadir</>}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </Card>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink/60">
          {meta.total > 0 ? `Menampilkan ${meta.from}–${meta.to} dari ${meta.total} tamu` : "Tidak ada data"}
        </p>
        {meta.last_page > 1 && (
          <div className="flex items-center gap-3">
            <button
              disabled={meta.current_page <= 1}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
              className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary disabled:opacity-40"
            >
              <i className="fa-solid fa-chevron-left mr-1" /> Prev
            </button>
            <span className="text-sm text-ink/60">
              Halaman {meta.current_page} dari {meta.last_page}
            </span>
            <button
              disabled={meta.current_page >= meta.last_page}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
              className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary disabled:opacity-40"
            >
              Next <i className="fa-solid fa-chevron-right ml-1" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
