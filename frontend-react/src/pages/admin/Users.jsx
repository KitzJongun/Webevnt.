import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
const ROLES = [
  { value: "admin", label: "Administrator" },
  { value: "petugas", label: "Petugas Scanner" },
  { value: "user", label: "Pengunjung" },
];

export default function Users() {
  const [rows, setRows] = useState([]);
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [applied, setApplied] = useState({ search: "", role: "" });
  const [page, setPage] = useState(1);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    api.get("/admin/events?per_page=100").then((r) => setEvents(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = { page, per_page: 15 };
    if (applied.search) params.search = applied.search;
    if (applied.role) params.role = applied.role;
    api
      .get("/admin/users", { params, signal: controller.signal })
      .then((r) => {
        setRows(r.data.data || []);
        setMeta(r.data.meta || null);
      })
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat pengguna.");
        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [applied, page, reloadKey]);

  const apply = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied({ search: search.trim(), role });
  };

  const updateUser = async (user, patch) => {
    setSavingId(user.id);
    try {
      const res = await api.patch(`/admin/users/${user.id}`, patch);
      toast.success(res.data.message || "Pengguna diperbarui.");
      setRows((prev) => prev.map((r) => (r.id === user.id ? res.data.data : r)));
    } catch (err) {
      toast.error(errMsg(err, "Gagal memperbarui pengguna."));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="Manajemen Pengguna" description="Kelola peran pengguna dan penugasan event." />

      <form onSubmit={apply} className="mb-5 grid gap-3  border border-ink/20 bg-paper  p-4 shadow-sm sm:grid-cols-[1.4fr_1fr_auto_auto]">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, email, no. HP…" className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        <select value={role} onChange={(e) => setRole(e.target.value)} className=" border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="">Semua Peran</option>
          {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <button type="submit" className=" bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/90">Terapkan</button>
        <button type="button" onClick={() => { setSearch(""); setRole(""); setApplied({ search: "", role: "" }); setPage(1); }} className=" border border-ink/30 px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary hover:text-brick">Reset</button>
      </form>

      {loading ? (
        <Spinner label="Memuat pengguna…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <div className="overflow-x-auto  border border-ink/20 bg-paper  shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-cream text-left text-xs font-bold uppercase tracking-wide text-ink/60">
              <tr>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Password</th>
                <th className="px-4 py-3">Peran</th>
                <th className="px-4 py-3">Event Ditugaskan (Petugas)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-ink/60">Tidak ada pengguna.</td></tr>
              ) : rows.map((u) => {
                const busy = savingId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{u.name}</p>
                      <p className="text-xs text-ink/60">{u.email}</p>
                      {u.phone && <p className="text-xs text-ink/40">{u.phone}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-ink">{u.password || "-"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={busy}
                        onChange={(e) => updateUser(u, { role: e.target.value })}
                        className=" border border-ink/30 px-2 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                      >
                        {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      {u.role === "petugas" ? (
                        <select
                          value={u.assigned_event_id || ""}
                          disabled={busy}
                          onChange={(e) => updateUser(u, { assigned_event_id: e.target.value ? Number(e.target.value) : null })}
                          className="min-w-[220px]  border border-ink/30 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                        >
                          <option value="">Semua event (tidak dibatasi)</option>
                          {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
                        </select>
                      ) : (
                        <span className="text-xs text-ink/40">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-3 border-t border-ink/10 p-4">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 disabled:opacity-40">Prev</button>
              <span className="text-sm text-ink/60">Halaman {meta.current_page} dari {meta.last_page}</span>
              <button disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className=" border border-ink/20 bg-paper px-4 py-2 text-sm font-semibold text-ink/70 disabled:opacity-40">Next</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
