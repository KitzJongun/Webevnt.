import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../services/api";
import { Spinner, ErrorState } from "../components/Feedback";

export default function ArticleDetail() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [categories, setCategories] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    api
      .get(`/articles/${slug}`, { signal: controller.signal })
      .then((r) => setArticle(r.data.data))
      .catch((e) => {
        if (e.code === "ERR_CANCELED") return;
        setError(errMsg(e, "Artikel tidak ditemukan."));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }

  if (error || !article) {
    return <ErrorState message={error || "Artikel tidak ditemukan."} />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      <div className="lg:col-span-3">
        <Link to="/artikel" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brick hover:underline">
          <i className="fa-solid fa-arrow-left" /> Kembali ke Portal Artikel
        </Link>

        {article.cover_image && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
            <img src={article.cover_image} alt={article.title} className="h-full w-full object-cover" />
          </div>
        )}

        <article className="mt-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
            {article.category && (
              <span className="rounded-full bg-brick/10 px-2.5 py-0.5 font-semibold text-brick">
                {article.category.name}
              </span>
            )}
            {article.region && (
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-semibold text-gray-600">
                <i className="fa-solid fa-location-dot mr-1" />
                {article.region}
              </span>
            )}
            <span>{article.published_at_label}</span>
            <span>•</span>
            <span>{article.views} views</span>
          </div>

          <h1 className="mt-3 text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-3 text-base leading-relaxed text-gray-600">{article.excerpt}</p>
          )}

          <div className="mt-6 whitespace-pre-wrap text-base leading-relaxed text-gray-800">
            {article.content}
          </div>

          {article.event && (
            <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Terkait Event
              </p>
              <Link
                to={`/event/${article.event.slug}`}
                className="mt-1 inline-flex items-center gap-1.5 font-semibold text-brick hover:underline"
              >
                {article.event.title}
                <i className="fa-solid fa-arrow-right" />
              </Link>
            </div>
          )}
        </article>
      </div>

      <aside className="space-y-5 lg:col-span-1">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900">Kategori</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/artikel?category=${c.slug}`}
                className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 transition hover:bg-brick/10 hover:text-brick"
              >
                {c.name}
              </Link>
            ))}
            {categories.length === 0 && (
              <span className="text-xs text-gray-400">Belum ada kategori.</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900">Artikel Terbaru</h3>
          <ul className="mt-3 space-y-3">
            {recent
              .filter((a) => a.slug !== slug)
              .map((a) => (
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
            {recent.filter((a) => a.slug !== slug).length === 0 && (
              <li className="text-xs text-gray-400">Belum ada artikel lain.</li>
            )}
          </ul>
        </div>
      </aside>
    </div>
  );
}