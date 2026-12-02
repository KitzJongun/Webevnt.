import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

export default function EventDetail() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get(`/events/${slug}`)
      .then((res) => setEvent(res.data.data ?? res.data))
      .catch((e) => setErr(e?.response?.data?.message || "Event tidak ditemukan."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p className="font-serif italic text-ink/60">Memuat...</p>;
  if (err || !event) return <p className="font-serif text-brick">{err || "Event tidak ditemukan."}</p>;

  return (
    <article className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2">
        {event.image_url && (
          <img src={event.image_url} alt={event.title} className="w-full h-64 object-cover border border-ink/20 mb-4" />
        )}
        <div className="text-xs font-mono uppercase text-brick">{event.category}</div>
        <h1 className="font-display text-4xl font-black mt-1">{event.title}</h1>
        <p className="font-serif text-ink/80 mt-3 whitespace-pre-line">{event.description}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm font-serif">
          <div><span className="font-mono text-xs uppercase text-ink/50">Lokasi</span><div>{event.location_label}</div></div>
          <div><span className="font-mono text-xs uppercase text-ink/50">Waktu</span><div>{event.event_date_label}</div></div>
          <div><span className="font-mono text-xs uppercase text-ink/50">Penyelenggara</span><div>{event.organizer || "-"}</div></div>
          <div><span className="font-mono text-xs uppercase text-ink/50">Kuota</span><div>{event.remaining_seats} / {event.quota} tersisa</div></div>
        </div>
      </div>
      <aside className="border-2 border-ink p-5 h-fit">
        <div className="font-mono text-xs uppercase text-ink/50">Harga Tiket</div>
        <div className="font-display text-3xl font-black mt-1">{event.price_label}</div>
        <div className="text-xs font-mono text-ink/60 mt-2">{event.is_sold_out ? "SOLD OUT" : `${event.remaining_seats} kursi tersisa`}</div>
        {!event.is_sold_out && (
          <Link
            to={`/checkout/${event.slug}`}
            className="mt-4 block text-center bg-ink text-paper py-2 font-mono text-sm uppercase tracking-wider hover:bg-brick"
          >
            Pesan Tiket
          </Link>
        )}
      </aside>
    </article>
  );
}