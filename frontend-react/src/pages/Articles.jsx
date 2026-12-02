import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../services/api";
import { Spinner, ErrorState } from "../components/Feedback";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import { cityNames } from "../data/cities";

const PER_PAGE = 9;

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });

  useEffect(() => {
    api
      .get("/articles/categories")
      .then((r) => setCategories(r.data.data || []))
      .catch(() => {});
    api
      .get("/articles", { params: { per_page: 5 } })
      .then((r) => setRecent(r.data.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = { per_page: PER_PAGE, page };
    if (search) params.search = search;
    if (category) params.category = category;
    if (region) params.region = region;

    api
      .get("/articles", { params, signal: controller.signal })
      .then((r) => {
        setArticles(r.data.data || []);
        setMeta(r.data.meta || { current_page: 1, last_page: 1, total: 0 });
      })
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        const message = errMsg(e, "Gagal memuat artikel.");
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, category, region, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Portal Artikel"
        description="Kumpulan artikel, tips, dan berita seputar event dan tiket."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari artikel..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20 sm:w-60"
          />
          <select
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20 sm:w-44"
          >
            <option value="">Semua Daerah</option>
            {cityNames.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-brick px-4 py-2 text-sm font-semibold text-white transition hover:bg-brick/90"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              category === ""
                ? "bg-brick text-white"
                : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
            }`}
          >
            Semua
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCategory(c.slug);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === c.slug
                  ? "bg-brick text-white"
                  : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid place-items-center py-16">
              <Spinner />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={() => setPage((p) => p)} />
          ) : articles.length === 0 ? (
            <EmptyState
              title="Belum ada artikel"
              description="Artikel akan muncul di sini setelah dipublikasikan."
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <Link
                    key={article.id}
                    to={`/artikel/${article.slug}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-gray-100">
                      {article.cover_image ? (
                        <img
                          src={article.cover_image}
                          alt={article.title}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                          <i className="fa-regular fa-newspaper text-3xl" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-2 flex flex-wrap gap-1.5">
                        {article.category && (
                          <span className="inline-block w-fit rounded-full bg-brick/10 px-2.5 py-0.5 text-[11px] font-semibold text-brick">
                            {article.category.name}
                          </span>
                        )}
                        {article.region && (
                          <span className="inline-block w-fit rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-600">
                            <i className="fa-solid fa-location-dot mr-1" />
                            {article.region}
                          </span>
                        )}
                      </div>
                      <h3 className="line-clamp-2 font-semibold text-gray-900 group-hover:text-brick">
                        {article.title}
                      </h3>
                      {article.excerpt && (
                        <p className="mt-1.5 line-clamp-3 text-sm text-gray-600">{article.excerpt}</p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-3 text-xs text-gray-400">
                        <span>{article.published_at_label}</span>
                        <span>{article.views} views</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {meta.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-sm text-gray-500">
                    Halaman {meta.current_page} dari {meta.last_page}
                  </span>
                  <button
                    type="button"
                    disabled={page >= meta.last_page}
                    onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Berikutnya
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <aside className="space-y-5 lg:col-span-1">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900">Kategori</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCategory("");
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  category === ""
                    ? "bg-brick text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Semua
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCategory(c.slug);
                    setPage(1);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    category === c.slug
                      ? "bg-brick text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900">Artikel Terbaru</h3>
            <ul className="mt-3 space-y-3">
              {recent.map((a) => (
                <li key={a.id}>
                  <Link
                    to={`/artikel/${a.slug}`}
                    className="block text-sm font-semibold text-gray-800 transition hover:text-brick"
                  >
                    <span className="line-clamp-2">{a.title}</span>
                    <span className="mt-0.5 block text-xs text-gray-400">{a.published_at_label}</span>
                  </Link>
                </li>
              ))}
              {recent.length === 0 && (
                <li className="text-xs text-gray-400">Belum ada artikel.</li>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}