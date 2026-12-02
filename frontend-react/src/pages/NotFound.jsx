import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="text-center py-16">
      <div className="font-mono text-xs uppercase text-ink/50">ERROR 404</div>
      <h1 className="font-display text-6xl font-black mt-2">Halaman Tidak Sempat Dicetak</h1>
      <p className="font-serif text-ink/70 mt-3 max-w-md mx-auto">
        Halaman yang Anda cari tidak ditemukan — mungkin belum sempat masuk cetak, atau alamatnya salah tulis.
      </p>
      <Link to="/" className="inline-block mt-6 border border-ink px-4 py-2 font-mono text-sm uppercase hover:bg-ink hover:text-paper">
        Kembali ke Beranda
      </Link>
    </div>
  );
}