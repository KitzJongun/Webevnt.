import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { Spinner, ErrorState } from "../../components/Feedback";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
export default function AuditLogs() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [action, setAction] = useState("");
  const [applied, setApplied] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = { page, per_page: 20 };
    if (applied) params.action = applied;
    api
      .get("/admin/audit-logs", { params, signal: controller.signal })
      .then((r) => {
        setRows(r.data.data || []);
        setMeta(r.data.meta || null);
      })
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat audit log.");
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
    setApplied(action.trim());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader title="Audit Log" description="Jejak perubahan penting yang dilakukan di panel." />

      <form onSubmit={apply} className="mb-5 flex flex-wrap gap-3  border border-ink/20 bg-paper  p-4 shadow-sm">
        <input value={action} onChange={(e) => setAction(e.target.value)} placeholder="Filter aksi (mis. payment, user, archived)…" className="min-w-[240px] flex-1  border border-ink/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        <button type="submit" className=" bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/90">Terapkan</button>
        <button type="button" onClick={() => { setAction(""); setApplied(""); setPage(1); }} className=" border border-ink/30 px-4 py-2 text-sm font-semibold text-ink/70 hover:border-primary hover:text-brick">Reset</button>
      </form>

      {loading ? (
        <Spinner label="Memuat audit log…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <div className="overflow-x-auto  border border-ink/20 bg-paper  shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-cream text-left text-xs font-bold uppercase tracking-wide text-ink/60">
              <tr>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3">Objek</th>
                <th className="px-4 py-3">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-ink/60">Belum ada audit log.</td></tr>
              ) : rows.map((log) => (
                <tr key={log.id} className="align-top hover:bg-cream/60">
                  <td className="whitespace-nowrap px-4 py-3 text-ink/70">{log.created_at_label || log.created_at || "-"}</td>
                  <td className="px-4 py-3">
                    {log.user ? (
                      <>
                        <p className="font-semibold text-ink">{log.user.name}</p>
                        <p className="text-xs text-ink/60">{log.user.email}</p>
                      </>
                    ) : <span className="text-ink/40">-</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">{log.action}</td>
                  <td className="px-4 py-3 text-ink">{log.auditable_type ? `${log.auditable_type} #${log.auditable_id}` : "-"}</td>
                  <td className="max-w-md px-4 py-3 text-xs text-ink/70">
                    <pre className="whitespace-pre-wrap break-words font-sans">{log.meta ? JSON.stringify(log.meta, null, 2) : "-"}</pre>
                  </td>
                </tr>
              ))}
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
