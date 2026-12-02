import { useEffect, useState } from "react";
import api from "../../services/api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/dashboard").then((res) => setData(res.data.data ?? res.data)).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="font-serif italic text-ink/60">Memuat...</p>;
  if (!data) return <p className="font-serif text-brick">Gagal memuat dasbor.</p>;

  const s = data.stats || {};
  const cards = [
    { label: "Total Tamu", value: s.total_tamu },
    { label: "Hadir", value: s.hadir },
    { label: "Belum Hadir", value: s.belum_hadir },
    { label: "Email Terkirim", value: s.email_terkirim },
    { label: "Total Event", value: s.total_event },
    { label: "Check-in Hari Ini", value: s.checkin_hari_ini },
    { label: "Persentase Hadir", value: (s.persentase_hadir ?? 0) + "%" },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-black mb-4">Dasbor Statistik</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {cards.map((c) => (
          <div key={c.label} className="border border-ink/20 bg-cream p-4">
            <div className="text-xs font-mono uppercase text-ink/50">{c.label}</div>
            <div className="font-display text-2xl font-black mt-1">{c.value ?? 0}</div>
          </div>
        ))}
      </div>
      <h2 className="font-display text-xl font-bold mb-2">Tamu Terbaru</h2>
      <div className="border border-ink/20">
        <table className="w-full koran-table text-sm">
          <thead>
            <tr className="text-left">
              <th className="p-2 font-mono text-xs uppercase">Nama</th>
              <th className="p-2 font-mono text-xs uppercase">Event</th>
              <th className="p-2 font-mono text-xs uppercase">Status</th>
              <th className="p-2 font-mono text-xs uppercase">Kode</th>
            </tr>
          </thead>
          <tbody>
            {(data.recent_guests || []).map((t) => (
              <tr key={t.id}>
                <td className="p-2 font-serif">{t.name}</td>
                <td className="p-2 font-serif text-ink/70">{t.event?.title}</td>
                <td className="p-2 font-mono text-xs">{t.status_label}</td>
                <td className="p-2 font-mono text-xs">{t.ticket_code}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}