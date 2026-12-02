import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import useDebounce from "../../hooks/useDebounce";
import { ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import EmptyState from "../../components/ui/EmptyState";
const STATUS_STYLE = {
  baru: "bg-cream text-ink",
  selesai: "bg-cream text-ink",
};

export default function ContactMessages() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, from: 0, to: 0 });
  const [stats, setStats] = useState({ total: 0, baru: 0, selesai: 0 });
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 400);
  const [filters, setFilters] = useState({ status: "", page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    setFilters((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api
      .get("/admin/contact-messages", {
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
        const message = errMsg(e, "Gagal memuat pesan masuk.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, filters, reloadKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const setStatus = async (message, status) => {
    setUpdating(true);
    try {
      const res = await api.patch(`/admin/contact-messages/${message.id}`, { status });
      toast.success(res.data.message || "Status pesan diperbarui.");
      setSelected((prev) =>
        prev && prev.id === message.id ? { ...prev, status, status_label: status === "selesai" ? "Selesai" : "Baru" } : prev,
      );
      refresh();
    } catch (err) {
      toast.error(errMsg(err, "Gagal memperbarui status pesan."));
    } finally {
      setUpdating(false);
    }
  };

  const cards = [
    { label: "Total Pesan", value: stats.total, icon: Inbox, color: "text-brick bg-ink/10" },
    { label: "Belum Dibalas", value: stats.baru, icon: Clock3, color: "text-ink/70 bg-cream" },
    { label: "Selesai", value: stats.selesai, icon: CheckCircle2, color: "text-ink/70 bg-cream" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="Pesan Masuk" description="Pesan dari halaman Hubungi Kami. Balas lewat email pengirim." />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {cards.map(({ label, value, icon, color }, index) => (
          <StatCard key={label} label={label} value={value} icon={icon} color={color} index={index} />
        ))}
      </div>

      <div className="mb-4 grid gap-3  border border-ink/20 bg-paper  p-4 shadow-sm md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama, email, kode tiket, atau isi pesan…"
            className="w-full  border border-ink/30 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>

      {error && <ErrorState message={error} onRetry={refresh} className="mb-4 text-left" />}

      <div className="overflow-x-auto  border border-ink/20 bg-paper  shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-cream text-left text-ink/60">
            <tr>
              {["Pengirim", "Topik", "Pesan", "Diterima", "Status", "Aksi"].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-4 py-10 text-center text-ink/40">
                  <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                  Memuat pesan…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-10 text-center text-ink/40">
                  <MessageSquare className="mx-auto mb-2 h-8 w-8 text-stone-300" />
                  Belum ada pesan yang cocok.
                </td>
              </tr>
            ) : (
              rows.map((message) => (
                <tr key={message.id} className={`hover:bg-cream ${message.status === "baru" ? "bg-cream/30" : ""}`}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{message.name}</p>
                    <p className="text-xs text-ink/40">{message.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className=" bg-cream px-2.5 py-1 text-xs font-semibold text-ink">
                      {message.topic_label}
                    </span>
                  </td>
                  <td className="max-w-xs px-4 py-3 text-ink/70">
                    <p className="line-clamp-2">{message.message}</p>
                    {message.ticket_code && (
                      <span className="mt-1 inline-block font-mono text-[11px] text-ink/40">{message.ticket_code}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-ink/60">{message.created_at_label}</td>
                  <td className="px-4 py-3">
                    <span className={` px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[message.status] || STATUS_STYLE.baru}`}>
                      {message.status_label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelected(message)}
                      className="grid h-8 w-8 place-items-center  text-brick transition hover:bg-cream"
                      title="Baca pesan"
                      aria-label={`Baca pesan dari ${message.name}`}
                    >
                      <Eye className="h-4 w-4" />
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
          {meta.total > 0 ? `Menampilkan ${meta.from}–${meta.to} dari ${meta.total} pesan` : "Tidak ada data"}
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

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={() => setSelected(null)}>
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto  bg-paper p-6"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-message-title"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <span className={` px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[selected.status] || STATUS_STYLE.baru}`}>
                  {selected.status_label}
                </span>
                <h2 id="contact-message-title" className="mt-2 text-xl font-bold text-navy">
                  {selected.name}
                </h2>
                <p className="text-xs text-ink/40">{selected.created_at_label}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="grid h-8 w-8 place-items-center  text-ink/40 hover:bg-cream hover:text-ink/70"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="grid gap-3  bg-cream p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink/40">Email</dt>
                <dd className="mt-0.5 break-all font-semibold text-ink">{selected.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/40">Nomor HP</dt>
                <dd className="mt-0.5 font-semibold text-ink">{selected.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/40">Topik</dt>
                <dd className="mt-0.5 font-semibold text-ink">{selected.topic_label}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/40">Kode tiket / pesanan</dt>
                <dd className="mt-0.5 font-mono font-semibold text-ink">{selected.ticket_code || "—"}</dd>
              </div>
            </dl>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink/40">Pesan</p>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">{selected.message}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: " + selected.topic_label + " — Texora")}`}
                className="inline-flex items-center gap-2  bg-ink px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-ink/90"
              >
                <Mail className="h-4 w-4" />
                Balas via Email
              </a>
              {selected.status === "selesai" ? (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => setStatus(selected, "baru")}
                  className="inline-flex items-center gap-2  border border-ink/20 bg-cream px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream disabled:opacity-50"
                >
                  {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
                  Tandai Baru
                </button>
              ) : (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => setStatus(selected, "selesai")}
                  className="inline-flex items-center gap-2  border border-ink/20 bg-cream px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream disabled:opacity-50"
                >
                  {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Tandai Selesai
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
