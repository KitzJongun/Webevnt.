import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Lock, QrCode, X } from "lucide-react";
import toast from "react-hot-toast";
import api, { errMsg } from "../../services/api";
import { useAuth } from "../../auth";
import Confetti from "../Confetti";

const PRICE_PER_UNIT = 3000;
const rupiah = (value) => `Rp${Number(value || 0).toLocaleString("id-ID")}`;

const emptyForm = (quantity, name = "") => ({
  customer_name: name,
  quantity: quantity || 1,
  material: "kain",
  with_qr: true,
});

export default function OrderModal({ open, onClose, defaultQuantity }) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => emptyForm(defaultQuantity, user?.name));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!open) return;
    setForm(emptyForm(defaultQuantity, user?.name));
    setError("");
    setSuccess(null);
    setSaving(false);
  }, [open, defaultQuantity, user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const quantity = Number(form.quantity) || 0;
  const total = quantity > 0 ? quantity * PRICE_PER_UNIT : 0;

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await api.post("/bracelet-orders", {
        customer_name: form.customer_name.trim(),
        quantity,
        material: form.material,
        with_qr: form.with_qr,
      });
      setSuccess(res.data.data);
      toast.success(res.data.message || "Pesanan berhasil dibuat.");
    } catch (err) {
      const message = errMsg(err, "Pesanan gagal dibuat. Coba lagi.");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
      onClick={onClose}
      role="presentation"
    >
      {success && <Confetti pieces={42} duration={2400} />}

      <div
        className="kitzz-modal-in w-full max-w-md overflow-hidden  bg-paper "
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-ink/10 px-6 py-5">
          <div>
            <h2 id="order-modal-title" className="text-lg font-bold text-navy">
              {success ? "Pesanan Diterima" : "Pesan Gelang Texora"}
            </h2>
            <p className="mt-0.5 text-xs text-ink/60">
              {success ? "Simpan kode pesanan untuk pelacakan." : "Lengkapi data, tim kami akan menghubungi kamu."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center  text-ink/40 transition hover:bg-cream hover:text-ink/70"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {success ? (
          <div className="px-6 py-7 text-center">
            <span className="kitzz-stamp mx-auto grid h-14 w-14 place-items-center  bg-cream text-ink/70 ring-4 ring-stone-50">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <p className="mt-4 text-sm text-ink/60">Kode pesanan kamu</p>
            <p className="mt-1 font-mono text-xl font-black tracking-wider text-navy">{success.order_code}</p>

            <dl className="mt-5 space-y-2  bg-cream px-4 py-3 text-left text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink/60">Jumlah</dt>
                <dd className="font-semibold text-ink">{success.quantity.toLocaleString("id-ID")} pcs</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/60">Bahan</dt>
                <dd className="font-semibold text-ink">{success.material_label}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/60">QR Code</dt>
                <dd className="font-semibold text-ink">{success.qr_label}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-ink/20 pt-2">
                <dt className="text-ink/60">Total</dt>
                <dd className="font-bold text-brick">{rupiah(success.total_price)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full  bg-ink py-2.5 text-sm font-bold text-paper transition hover:bg-ink/90"
            >
              Selesai
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 px-6 py-5">
            {error && (
              <div
                key={error}
                role="alert"
                className="kitzz-shake  border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {error}
              </div>
            )}

            <div className="flex items-start gap-2  border border-ink/10 bg-cream px-3 py-2.5 text-xs text-ink">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Pesanan tercatat di akun <strong>{user?.name}</strong>
                {user?.email ? ` (${user.email})` : ""}. Tim Texora menghubungi lewat data akun ini.
              </span>
            </div>

            <label className="block text-sm font-medium text-ink">
              Nama pemesan
              <input
                required
                maxLength={120}
                value={form.customer_name}
                onChange={(event) => setForm({ ...form, customer_name: event.target.value })}
                placeholder="Nama lengkap / nama event"
                className="mt-1 w-full  border border-ink/30 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>

            <label className="block text-sm font-medium text-ink">
              Jumlah gelang (pcs)
              <input
                required
                type="number"
                min="1"
                max="10000"
                value={form.quantity}
                onChange={(event) => setForm({ ...form, quantity: event.target.value })}
                className="mt-1 w-full  border border-ink/30 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </label>

            <div>
              <p className="text-sm font-medium text-ink">Bahan</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { value: "kain", label: "Kain" },
                  { value: "kertas", label: "Kertas" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm({ ...form, material: option.value })}
                    aria-pressed={form.material === option.value}
                    className={` border px-3 py-2 text-sm font-semibold transition ${
                      form.material === option.value
                        ? "border-primary bg-cream text-brick"
                        : "border-ink/30 text-ink/70 hover:border-ink/30"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <QrCode className="h-4 w-4 text-brick" />
                QR Code
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { value: true, label: "Dengan QR" },
                  { value: false, label: "Tanpa QR" },
                ].map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setForm({ ...form, with_qr: option.value })}
                    aria-pressed={form.with_qr === option.value}
                    className={` border px-3 py-2 text-sm font-semibold transition ${
                      form.with_qr === option.value
                        ? "border-primary bg-cream text-brick"
                        : "border-ink/30 text-ink/70 hover:border-ink/30"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between  bg-cream px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink">Total harga</span>
              <span key={total} className="kitzz-price-pop text-lg font-black text-navy">
                {rupiah(total)}
              </span>
            </div>

            <button
              type="submit"
              disabled={saving || !form.customer_name.trim() || quantity < 1}
              className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden  bg-ink py-2.5 text-sm font-bold text-paper transition hover:bg-ink/90 hover: hover:shadow-primary/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="kitzz-shine" aria-hidden="true" />
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Mengirim pesanan…" : "Kirim Pesanan"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
