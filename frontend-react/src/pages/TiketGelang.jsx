import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import HeroSection from "../components/kitzz/HeroSection";
import FeaturesAndPricing from "../components/kitzz/FeaturesAndPricing";
import ProductDetail from "../components/kitzz/ProductDetail";
import OrderModal from "../components/kitzz/OrderModal";
import Reveal from "../components/Reveal";
import api from "../services/api";
import { useAuth } from "../auth";

const MARQUEE = [
  "Gelang custom",
  "QR check-in",
  "Produksi 4–6 hari",
  "Mulai Rp3.000/pcs",
  "Bahan kain & kertas",
  "Cetak full color",
];

export default function TiketGelang() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [quantity, setQuantity] = useState(100);
  const [showOrder, setShowOrder] = useState(false);
  const [page, setPage] = useState({ image_url: null, descriptions: [] });

  useEffect(() => {
    let cancelled = false;
    api
      .get("/bracelet-page")
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data || {};
        setPage({
          image_url: data.image_url || null,
          descriptions: Array.isArray(data.descriptions) ? data.descriptions : [],
        });
      })
      .catch(() => {
        // fallback ke konten default komponen
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Kembali dari halaman login: langsung buka form pesanan gelang.
  useEffect(() => {
    if (!user || params.get("order") !== "1") return;

    setShowOrder(true);
    const next = new URLSearchParams(params);
    next.delete("order");
    setParams(next, { replace: true });
  }, [user, params, setParams]);

  const startOrder = () => {
    if (!user) {
      toast.error("Masuk atau daftar akun dulu untuk memesan gelang.");
      navigate(`/login?redirect=${encodeURIComponent("/tiket-gelang?order=1")}`);
      return;
    }

    setShowOrder(true);
  };

  return (
    <div className="bg-paper">
      <HeroSection imageUrl={page.image_url} />
      <FeaturesAndPricing quantity={quantity} onQuantityChange={setQuantity} onOrder={startOrder} />

      <div className="overflow-hidden border-y border-paper/20 bg-ink py-3.5 text-paper">
        <div className="kitzz-marquee flex w-max items-center gap-8 text-[11px] font-bold uppercase tracking-[0.2em] text-paper/75">
          {[0, 1].map((set) => (
            <div key={set} className="flex items-center gap-8" aria-hidden={set === 1}>
              {MARQUEE.map((item) => (
                <span key={`${set}-${item}`} className="flex items-center gap-8 whitespace-nowrap">
                  <span className="text-base leading-none text-[#a63d2f]">✦</span>
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <ProductDetail descriptions={page.descriptions} />

      <section className="bg-paper px-4 pb-16">
        <Reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5  bg-gradient-to-r from-ink to-navy px-6 py-8 text-paper sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-paper/70">
              <Sparkles className="h-3.5 w-3.5" />
              Siap produksi
            </p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Bikin gelang eventmu makin berkesan.</h2>
            <p className="mt-1.5 text-sm text-paper/60">Pesan sekarang, tim Texora bantu proses desain sampai pengiriman.</p>
          </div>
          <button
            type="button"
            onClick={startOrder}
            className="group relative inline-flex shrink-0 items-center gap-2 overflow-hidden  bg-paper px-5 py-3 text-sm font-bold text-[#1c1a16] transition hover:-translate-y-0.5 hover:bg-brick active:translate-y-0 active:scale-[0.98]"
          >
            <span className="kitzz-shine" aria-hidden="true" />
            {user ? "Pesan Sekarang" : "Masuk untuk Pesan"}
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </Reveal>
      </section>

      <OrderModal open={showOrder} onClose={() => setShowOrder(false)} defaultQuantity={quantity} />
    </div>
  );
}
