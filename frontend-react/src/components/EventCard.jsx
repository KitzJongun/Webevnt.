import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

const fallbackImage = (title) =>
  `https://placehold.co/800x450/0B1B50/ffffff?text=${encodeURIComponent(title.slice(0, 20))}`;

const formatRupiah = (value) => `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const BURST_ANGLES = [0, 60, 120, 180, 240, 300];

function Highlight({ text, query }) {
  const term = String(query || "").trim();
  if (!term) return text;

  const index = String(text).toLowerCase().indexOf(term.toLowerCase());
  if (index < 0) return text;

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-stone-200/80 px-0.5 text-navy">{text.slice(index, index + term.length)}</mark>
      {text.slice(index + term.length)}
    </>
  );
}

export default function EventCard({ event, wishlisted = false, onToggleWishlist, highlight = "" }) {
  const organizer = event.organizer || "Penyelenggara";
  const initial = organizer.charAt(0).toUpperCase();
  const image = event.image_url || event.image || fallbackImage(event.title);
  const date = event.date_only_label || event.date || event.event_date_label;
  const price = event.price_label || formatRupiah(event.price);

  const [burst, setBurst] = useState(false);
  const burstTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(burstTimer.current), []);

  const remaining = Number(event.remaining_seats ?? NaN);
  const quota = Number(event.quota ?? 0);
  const soldOut = Boolean(event.is_sold_out) || remaining === 0;
  const almostGone =
    !soldOut && Number.isFinite(remaining) && remaining <= Math.max(5, Math.round(quota * 0.15));

  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!burst) {
      setBurst(true);
      window.clearTimeout(burstTimer.current);
      burstTimer.current = window.setTimeout(() => setBurst(false), 520);
    }
    onToggleWishlist(event);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden  border border-ink/10 bg-paper shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-orange-100 hover:">
      {typeof onToggleWishlist === "function" && (
        <button
          type="button"
          aria-label={wishlisted ? "Hapus dari wishlist" : "Tambah ke wishlist"}
          aria-pressed={wishlisted}
          title={wishlisted ? "Hapus dari wishlist" : "Simpan ke wishlist"}
          onClick={toggle}
          className={`absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center  shadow-sm  transition active:scale-90 ${
            wishlisted
              ? "bg-rose-500 text-paper hover:bg-rose-600"
              : "bg-paper/90 text-ink/60 hover:bg-paper hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 transition-transform ${wishlisted ? "fill-current" : ""} ${burst ? "kitzz-heart-pop" : ""}`} />
          {burst &&
            BURST_ANGLES.map((angle) => (
              <span
                key={angle}
                aria-hidden="true"
                className="pointer-events-none absolute h-1.5 w-1.5  bg-rose-400"
                style={{
                  "--bx": `${Math.cos((angle * Math.PI) / 180) * 22}px`,
                  "--by": `${Math.sin((angle * Math.PI) / 180) * 22}px`,
                  animation: "kitzz-burst 0.5s ease-out forwards",
                }}
              />
            ))}
        </button>
      )}

      {soldOut && (
        <span className="absolute left-3 top-3 z-20  bg-stone-900/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-paper ">
          Tiket habis
        </span>
      )}
      {almostGone && (
        <span className="absolute left-3 top-3 z-20 flex items-center gap-1.5  bg-stone-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-stone-950 shadow-sm">
          <span className="h-1.5 w-1.5 animate-ping  bg-stone-900/70" />
          Sisa {remaining}
        </span>
      )}

      <Link to={`/event/${event.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-video overflow-hidden bg-cream">
          <img
            src={image}
            alt={event.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = fallbackImage(event.title);
            }}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.07]"
          />
          <span className="kitzz-shine" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/25 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-navy transition-colors duration-200 group-hover:text-brick">
            <Highlight text={event.title} query={highlight} />
          </h3>

          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-brick">
            <i className="fa-regular fa-calendar-days text-xs" aria-hidden="true" />
            {date}
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/60">
            <i className="fa-solid fa-location-dot text-[11px]" aria-hidden="true" />
            <span className="truncate">
              <Highlight text={event.location_label || event.location} query={highlight} />
            </span>
          </p>

          <p className="mt-1 text-lg font-extrabold text-navy">{price}</p>

          <div className="mt-auto pt-4">
            <div className="flex items-center gap-2 border-t border-dashed border-ink/30 pt-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center  bg-ink/10 text-xs font-bold text-brick">
                {initial}
              </span>
              <span className="truncate text-xs text-ink/60">{organizer}</span>
              <i className="fa-solid fa-arrow-right ml-auto text-[11px] text-stone-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-brick" />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
