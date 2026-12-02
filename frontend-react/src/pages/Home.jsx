import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import api from "../services/api";

const SORTS = [
  { value: "date_asc", label: "Tanggal (terdekat)" },
  { value: "date_desc", label: "Tanggal (terjauh)" },
  { value: "price_asc", label: "Harga (termurah)" },
  { value: "price_desc", label: "Harga (termahal)" },
  { value: "latest", label: "Terbaru" },
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("date_asc");
  const [page, setPage] = useState(1);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const params = { sort, page, per_page: 12 };
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await api.get("/events", { params });
      const data = res.data.data ?? res.data;
      setEvents(Array.isArray(data) ? data : data?.data ?? []);
      setMeta(res.data.meta ?? null);
    } catch (e) {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get("/categories").then((res) => {
      const d = res.data.data ?? res.data;
      setCategories(Array.isArray(d) ? d : []);
    }).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line
  }, [search, category, sort, page]);

  return (
    <div>
      <div className="border-b-2 border-ink pb-4 mb-6">
        <h1 className="font-display text-4xl font-black">Katalog Event</h1>
        <p className="font-serif text-ink/70 mt-1">Pilih acara, pesan tiket, simpan karcisnya.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Cari event, lokasi..."
          className="md:col-span-2 border border-ink/30 bg-paper px-3 py-2 font-serif"
        />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="border border-ink/30 bg-paper px-3 py-2 font-serif">
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c.name} value={c.name}>{c.name} ({c.total})</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="border border-ink/30 bg-paper px-3 py-2 font-serif">
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="font-serif italic text-ink/60">Memuat...</p>
      ) : events.length === 0 ? (
        <p className="font-serif italic text-ink/60">Tidak ada event.</p>
      ) : (
        <Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((ev) => (
              <Link key={ev.id} to={`/event/${ev.slug}`} className="group border border-ink/20 bg-paper hover:border-ink transition lift">
                {ev.image_url && (
                  <img src={ev.image_url} alt={ev.title} className="w-full h-40 object-cover border-b border-ink/20" />
                )}
                <div className="p-4">
                  <div className="text-xs font-mono uppercase text-brick">{ev.category}</div>
                  <h3 className="font-display text-xl font-bold mt-1 group-hover:text-brick">{ev.title}</h3>
                  <p className="text-sm font-serif text-ink/70 mt-1">{ev.location_label}</p>
                  <div className="flex items-center justify-between mt-3 text-xs font-mono">
                    <span>{ev.event_date_label}</span>
                    <span className="font-bold">{ev.price_label}</span>
                  </div>
                  <div className="mt-2 text-xs font-mono text-ink/50">
                    {ev.remaining_seats} kursi tersisa
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      )}

      {meta && meta.last_page > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="border border-ink px-3 py-1 text-sm disabled:opacity-40">Prev</button>
          <span className="font-mono text-sm self-center">{page} / {meta.last_page}</span>
          <button disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)} className="border border-ink px-3 py-1 text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}