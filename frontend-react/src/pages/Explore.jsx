import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../services/api";
import EventCard from "../components/EventCard";
import useDebounce from "../hooks/useDebounce";
import { EventGridSkeleton, ErrorState } from "../components/Feedback";
import { provinces } from "../data/cities";
import { categoryNames } from "../data/categories";
import { useAuth } from "../auth";

export default function Explore() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(() => params.get("search") || "");
  const search = useDebounce(searchInput, 400);
  const [category, setCategory] = useState(() => params.get("category") || "");
  const [city, setCity] = useState(() => params.get("city") || "");
  const [price, setPrice] = useState(() => params.get("price") || "");
  const [page, setPage] = useState(() => Number(params.get("page")) || 1);
  const [categories, setCategories] = useState([]);
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    api
      .get("/categories")
      .then((r) => setCategories(r.data.data))
      .catch((e) => toast.error(errMsg(e, "Gagal memuat kategori.")));
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlistIds([]);
      return;
    }
    let cancelled = false;
    api
      .get("/wishlist")
      .then((r) => {
        if (cancelled) return;
        const ids = (r.data.ids || r.data.data?.map((x) => x.id) || []).map(Number);
        setWishlistIds(ids);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    setPage(1);
  }, [search, category, city, price]);

  useEffect(() => {
    const next = {};
    if (search) next.search = search;
    if (category) next.category = category;
    if (city) next.city = city;
    if (price) next.price = price;
    if (page > 1) next.page = String(page);
    setParams(next, { replace: true });
  }, [search, category, city, price, page, setParams]);

  useEffect(() => {
    const controller = new AbortController();
    const query = { page, per_page: 12 };
    if (search) query.search = search;
    if (category) query.category = category;
    if (city) query.city = city;
    if (price === "gratis") query.max_price = 0;
    if (price === "berbayar") query.min_price = 1;

    setLoading(true);
    setError("");

    api
      .get("/events", { params: query, signal: controller.signal })
      .then((r) => {
        setEvents(r.data.data);
        setMeta(r.data.meta);
      })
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
  }, [search, category, city, price, page, reloadKey]);

  const toggleWishlist = async (event) => {
    if (!user) {
      toast.error("Masuk dulu untuk menyimpan event ke wishlist.");
      return;
    }
    try {
      const res = await api.post(`/wishlist/${event.slug}`);
      const wished = !!res.data.wishlisted;
      setWishlistIds((prev) => {
        const id = Number(event.id);
        if (wished) return prev.includes(id) ? prev : [...prev, id];
        return prev.filter((x) => x !== id);
      });
      toast.success(res.data.message || "Wishlist diperbarui.");
    } catch (e) {
      toast.error(errMsg(e, "Gagal memperbarui wishlist."));
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    setCategory("");
    setCity("");
    setPrice("");
    setPage(1);
  };

  const hasFilter = searchInput || category || city || price;

  const lowerNames = categoryNames.map((name) => name.toLowerCase());
  const categoryOptions = [
    ...categoryNames.map((name) => {
      const found = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
      return { name, total: found?.total ?? 0 };
    }),
    ...categories.filter((c) => !lowerNames.includes(c.name.toLowerCase())),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-navy mb-2">Jelajahi Event</h1>
      <p className="text-ink/60 mb-6">Temukan event sesuai kota, minat, kategori, dan budget kamu.</p>

      <div className="mb-5  border border-ink/20 bg-paper  p-4 shadow-sm lg:sticky lg:top-24 lg:z-30 lg:bg-paper/95 lg:">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_auto]">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari judul, lokasi, atau deskripsi…"
              className="w-full  border border-ink/30 pl-9 pr-9 py-2 text-sm transition focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
            />
            {searchInput !== search && (
              <i className="fa-solid fa-spinner fa-spin absolute right-3 top-1/2 -translate-y-1/2 text-xs text-brick" />
            )}
          </div>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className=" border border-ink/30 px-3 py-2 text-sm text-ink transition focus:ring-2 focus:ring-primary focus:outline-none"
          >
            <option value="">Semua Kota</option>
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
          <select
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className=" border border-ink/30 px-3 py-2 text-sm text-ink transition focus:ring-2 focus:ring-primary focus:outline-none"
          >
            <option value="">Semua Harga</option>
            <option value="gratis">Gratis</option>
            <option value="berbayar">Berbayar</option>
          </select>
          <button
            onClick={resetFilters}
            disabled={!hasFilter}
            className=" border border-ink/30 px-4 py-2 text-sm font-semibold text-ink/70 transition hover:border-primary hover:text-brick active:scale-95 disabled:opacity-40"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mb-6 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setCategory("")}
          aria-pressed={!category}
          className={`shrink-0  px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
            !category
              ? "bg-ink text-paper shadow-md shadow-orange-900/20"
              : "border border-ink/20 bg-paper text-ink/70 hover:border-orange-200 hover:text-brick"
          }`}
        >
          Semua{meta?.total ? ` · ${meta.total}` : ""}
        </button>
        {categoryOptions.map((option) => {
          const active = category.trim().toLowerCase() === option.name.toLowerCase();
          return (
            <button
              key={option.name}
              type="button"
              onClick={() => setCategory(active ? "" : option.name)}
              aria-pressed={active}
              className={`shrink-0  px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                active
                  ? "bg-ink text-paper shadow-md shadow-orange-900/20"
                  : "border border-ink/20 bg-paper text-ink/70 hover:border-orange-200 hover:text-brick"
              }`}
            >
              {option.name}
              {option.total > 0 && (
                <span className={`ml-1.5 text-[10px] ${active ? "text-paper/70" : "text-ink/40"}`}>{option.total}</span>
              )}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div>
          <p className="mb-4 flex items-center gap-2 text-sm text-ink/40">
            <i className="fa-solid fa-spinner fa-spin text-brick" /> Memuat event…
          </p>
          <EventGridSkeleton count={8} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-ink/60">
          <i className="fa-regular fa-face-frown text-4xl mb-3" />
          <p>Tidak ada event yang cocok dengan filter kamu.</p>
          {hasFilter && (
            <button onClick={resetFilters} className="mt-3 text-brick font-semibold text-sm hover:underline">
              Hapus filter
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="text-sm text-ink/60 mb-4">
            Menampilkan {meta?.from ?? 0}–{meta?.to ?? events.length} dari {meta?.total ?? events.length} event
          </p>
          <div
            key={`${search}|${category}|${city}|${price}|${page}`}
            className="kitzz-grid-in grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {events.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                highlight={search}
                wishlisted={wishlistIds.includes(Number(e.id))}
                onToggleWishlist={user ? toggleWishlist : undefined}
              />
            ))}
          </div>

          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="px-4 py-2  text-sm font-semibold bg-paper border border-ink/20 text-ink/70 hover:border-primary disabled:opacity-40"
              >
                <i className="fa-solid fa-chevron-left mr-1" /> Prev
              </button>
              <span className="text-sm text-ink/60">
                Halaman {meta.current_page} dari {meta.last_page}
              </span>
              <button
                disabled={page >= meta.last_page}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2  text-sm font-semibold bg-paper border border-ink/20 text-ink/70 hover:border-primary disabled:opacity-40"
              >
                Next <i className="fa-solid fa-chevron-right ml-1" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
