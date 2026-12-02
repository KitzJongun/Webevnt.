import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errMsg } from "../services/api";
import { useAuth } from "../auth";

const digitsOf = (value) => String(value || "").replace(/\D/g, "");

const formatPhone = (value) =>
  digitsOf(value)
    .slice(0, 15)
    .replace(/(\d{4})(?=\d)/g, "$1 ")
    .trim();

const STEPS = [
  { id: 1, label: "Data" },
  { id: 2, label: "Konfirmasi" },
];

function StepDots({ step }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Langkah ${step} dari ${STEPS.length}`}>
      {STEPS.map((item, index) => {
        const state = step === item.id ? "active" : step > item.id ? "done" : "idle";
        return (
          <div key={item.id} className="flex items-center gap-2">
            <span
              className={`grid h-6 w-6 place-items-center  text-[11px] font-bold transition-all duration-300 ${
                state === "active"
                  ? "scale-110 bg-ink text-paper shadow-md shadow-orange-900/20"
                  : state === "done"
                    ? "bg-cream0 text-paper"
                    : "bg-cream text-ink/40"
              }`}
            >
              {state === "done" ? <i className="fa-solid fa-check text-[10px]" /> : item.id}
            </span>
            <span
              className={`text-[11px] font-semibold transition-colors duration-300 ${
                state === "idle" ? "text-ink/40" : "text-ink"
              }`}
            >
              {item.label}
            </span>
            {index < STEPS.length - 1 && (
              <span className="relative mx-1 block h-0.5 w-8 overflow-hidden  bg-stone-200">
                <span
                  className={`absolute inset-y-0 left-0  bg-ink transition-all duration-500 ${
                    step > item.id ? "w-full" : "w-0"
                  }`}
                />
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function CheckoutModal({ event, onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ phone: user?.phone || "" });
  const [agreed, setAgreed] = useState(false);
  const [kirimEmail, setKirimEmail] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [closing, setClosing] = useState(false);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState(null);

  const phoneRef = useRef(null);
  const timers = useRef([]);

  const requestClose = useCallback(() => {
    if (loading) return;
    setClosing(true);
    timers.current.push(window.setTimeout(onClose, 180));
  }, [loading, onClose]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") requestClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => phoneRef.current?.focus({ preventScroll: true }), 260);
    timers.current.push(focusTimer);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, [requestClose]);

  const phoneDigits = digitsOf(form.phone);
  const phoneValid = phoneDigits.length >= 9 && phoneDigits.length <= 15;

  const goReview = (e) => {
    e.preventDefault();
    if (!phoneValid) {
      setError("Nomor HP belum valid. Pakai 9–15 digit angka, mis. 081234567890.");
      phoneRef.current?.focus();
      return;
    }
    setError("");
    setStep(2);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Silakan masuk akun dulu untuk memesan tiket.");
      navigate(`/login?redirect=${encodeURIComponent(`/event/${event.slug}?checkout=1`)}`);
      onClose();
      return;
    }
    if (!agreed) {
      setError("Centang persetujuan pemesanan dulu untuk melanjutkan.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.post("/checkout", { event_id: event.id, phone: digitsOf(form.phone), kirim_email: kirimEmail });
      const data = res.data.data ?? res.data;
      setResult(data);
      setDone(true);
      toast.success(res.data.message || "Tiket berhasil dibuat!");
      timers.current.push(
        window.setTimeout(() => {
          navigate(`/profil?tab=transaksi`, { replace: true });
          onClose();
        }, 900),
      );
    } catch (err) {
      const message =
        err.response?.status === 401
          ? "Sesi login berakhir. Silakan masuk kembali untuk memesan tiket."
          : errMsg(err, "Checkout gagal. Periksa data Anda.");
      setError(message);
      toast.error(message);
      setLoading(false);
    }
  };

  const dateLabel = event.event_date_label || event.date_only_label || "";

  return (
    <div
      className={`fixed inset-0 z-50 grid place-items-end bg-navy/60  sm:place-items-center sm:p-4 ${
        closing ? "kitzz-fade-out" : "kitzz-fade-in"
      }`}
      onClick={requestClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full overflow-hidden bg-paper  sm:max-w-lg sm: rounded-t-3xl ${
          closing ? "kitzz-modal-out" : "kitzz-modal-in"
        }`}
      >
        {/* Grip untuk sheet mobile */}
        <div className="mx-auto mt-2.5 h-1 w-10  bg-stone-300 sm:hidden" />

        <div className="max-h-[calc(100vh-2rem)] overflow-y-auto p-5 pb-7 sm:max-h-[85vh] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="checkout-title" className="text-lg font-extrabold text-navy sm:text-xl">
                {done ? "Tiket Berhasil Dibuat" : step === 1 ? "Form Pemesanan" : "Konfirmasi Pesanan"}
              </h2>
              <p className="mt-0.5 truncate text-sm text-ink/60">{event.title}</p>
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Tutup form pemesanan"
              className="grid h-9 w-9 shrink-0 place-items-center  text-ink/40 transition hover:bg-cream hover:text-ink active:scale-90"
            >
              <i className="fa-solid fa-xmark text-lg" />
            </button>
          </div>

          {done ? (
            <div className="kitzz-fade-in mt-8 flex flex-col items-center pb-6 text-center">
              <span className="kitzz-stamp grid h-20 w-20 place-items-center  bg-cream text-4xl text-ink/60">
                <i className="fa-solid fa-circle-check" />
              </span>
              <p className="mt-4 text-base font-bold text-navy">Pemesanan berhasil!</p>
              <p className="mt-1 max-w-xs text-sm text-ink/60">
                {result?.qr_available === false
                  ? "Tiket berhasil dibuat. QR akan dibuat otomatis saat layanan QR aktif."
                  : "Sedang membuka tiket digital dan QR code Anda…"}
              </p>
              <span className="mt-4 h-1 w-40 overflow-hidden  bg-cream">
                <span className="block h-full w-1/2 animate-pulse  bg-ink" />
              </span>
            </div>
          ) : (
            <>
              <div className="mt-4 flex items-center justify-between gap-3">
                <StepDots step={step} />
                <span className="shrink-0  bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-brick">
                  {event.price_label}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2  bg-cream px-3 py-2 text-xs text-ink">
                <i className="fa-solid fa-shield-halved text-ink/70" />
                <span className="font-semibold">Sisa {event.remaining_seats} kursi</span>
                <span className="mx-1 h-3 w-px bg-stone-200" />
                <span className="truncate">{dateLabel}</span>
              </div>

              {error && (
                <div
                  className="kitzz-fade-in mt-3 flex items-start gap-2  border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                  role="alert"
                >
                  <i className="fa-solid fa-circle-exclamation mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {step === 1 ? (
                <form onSubmit={goReview} className="kitzz-reveal mt-4 space-y-3">
                  <div>
                    <label className="text-sm font-medium text-ink">Nama Lengkap</label>
                    <div className="relative mt-1">
                      <input
                        readOnly
                        value={user?.name || ""}
                        className="w-full cursor-not-allowed  border border-ink/20 bg-cream py-2.5 pl-3 pr-9 text-sm text-ink/60"
                      />
                      <i className="fa-solid fa-lock absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink/40" />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-ink">Email Akun</label>
                    <div className="relative mt-1">
                      <input
                        readOnly
                        type="email"
                        value={user?.email || ""}
                        className="w-full cursor-not-allowed  border border-ink/20 bg-cream py-2.5 pl-3 pr-9 text-sm text-ink/60"
                      />
                      <i className="fa-solid fa-lock absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink/40" />
                    </div>
                    <p className="mt-1 text-xs text-ink/40">
                      Tiket dikirim ke email ini dan otomatis tersimpan di halaman Profil.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="text-sm font-medium text-ink">
                      No. HP
                    </label>
                    <div
                      className={`mt-1 flex overflow-hidden  border bg-paper transition focus-within:ring-2 ${
                        form.phone
                          ? phoneValid
                            ? "border-ink/30 focus-within:border-stone-400 focus-within:ring-stone-100"
                            : "border-red-300 focus-within:border-red-400 focus-within:ring-red-100"
                          : "border-ink/30 focus-within:border-primary focus-within:ring-primary/20"
                      }`}
                    >
                      <span className="flex items-center border-r border-ink/20 bg-cream px-3 text-ink/40">
                        <i className="fa-solid fa-phone text-[11px]" />
                      </span>
                      <input
                        id="checkout-phone"
                        ref={phoneRef}
                        required
                        inputMode="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => {
                          setForm({ phone: formatPhone(e.target.value) });
                          if (error) setError("");
                        }}
                        placeholder="812 3456 7890"
                        className="w-full px-3 py-2.5 text-sm outline-none placeholder:text-ink/40"
                      />
                      {phoneValid && (
                        <i className="fa-solid fa-circle-check mr-3 self-center text-sm text-ink/60" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-ink/40">
                      Dipakai petugas untuk mencocokkan tiket saat check-in.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="group mt-1 flex w-full items-center justify-center gap-2  bg-ink py-3 font-semibold text-paper  shadow-orange-900/15 transition hover:bg-orange-700 active:scale-[0.985] disabled:opacity-50"
                  >
                    Lanjut ke Konfirmasi
                    <i className="fa-solid fa-arrow-right text-xs transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </form>
              ) : (
                <form onSubmit={submit} className="kitzz-reveal mt-4 space-y-3">
                  <div className="overflow-hidden  border border-ink/20">
                    <div className="flex items-center gap-3 bg-cream px-3 py-2.5">
                      <img
                        src={event.image_url}
                        alt=""
                        className="h-11 w-11 shrink-0  object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-navy">{event.title}</p>
                        <p className="truncate text-xs text-ink/60">
                          {dateLabel} · {event.location_label || event.location}
                        </p>
                      </div>
                    </div>
                    <dl className="divide-y divide-stone-100 text-sm">
                      <div className="flex items-start justify-between gap-4 px-3 py-2">
                        <dt className="text-ink/60">Nama</dt>
                        <dd className="text-right font-semibold text-ink">{user?.name}</dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 px-3 py-2">
                        <dt className="text-ink/60">Email</dt>
                        <dd className="text-right font-medium text-ink">{user?.email}</dd>
                      </div>
                      <div className="flex items-start justify-between gap-4 px-3 py-2">
                        <dt className="text-ink/60">No. HP</dt>
                        <dd className="text-right font-medium text-ink">{form.phone}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 bg-orange-50/60 px-3 py-2.5">
                        <dt className="font-semibold text-ink">Total bayar</dt>
                        <dd className="text-base font-extrabold text-brick">{event.price_label}</dd>
                      </div>
                    </dl>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5  border border-ink/20 p-3 text-xs text-ink/70 transition hover:border-primary/40 hover:bg-orange-50/40">
                    <input
                      type="checkbox"
                      checked={kirimEmail}
                      onChange={(e) => setKirimEmail(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-ink/30 text-brick focus:ring-primary"
                    />
                    <span>Kirim hasil transaksi (PDF + QR Code) ke Gmail saya.</span>
                  </label>

                  <label className="flex cursor-pointer items-start gap-2.5  border border-ink/20 p-3 text-xs text-ink/70 transition hover:border-primary/40 hover:bg-orange-50/40">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => {
                        setAgreed(e.target.checked);
                        if (error) setError("");
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-ink/30 text-brick focus:ring-primary"
                    />
                    <span>
                      Saya memastikan data sudah benar dan menyetujui tiket hanya berlaku untuk satu
                      orang sesuai ketentuan penyelenggara.
                    </span>
                  </label>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setError("");
                      }}
                      className="flex items-center justify-center gap-1.5  border border-ink/30 px-4 py-3 text-sm font-semibold text-ink/70 transition hover:border-primary hover:text-brick active:scale-[0.985]"
                    >
                      <i className="fa-solid fa-arrow-left text-xs" />
                      Ubah
                    </button>
                    <button
                      disabled={loading || !agreed}
                      className="flex flex-1 items-center justify-center gap-2  bg-ink py-3 font-semibold text-paper  shadow-orange-900/15 transition hover:bg-orange-700 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <i className="fa-solid fa-spinner fa-spin" />
                          Memproses…
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-ticket" />
                          Pesan Tiket
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
