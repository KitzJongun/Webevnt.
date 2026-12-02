import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../auth.jsx";

const TICKET_TYPES = [
  { value: "regular", label: "Regular", price: 1 },
  { value: "vip", label: "VIP", price: 1.5 },
  { value: "vvip", label: "VVIP", price: 2 },
];

const COUNTRIES = [
  { code: "ID", name: "Indonesia", dial: "+62", flag: "🇮🇩", min: 9, max: 13, regex: /^8[0-9]{8,12}$/ },
  { code: "MY", name: "Malaysia", dial: "+60", flag: "🇲🇾", min: 9, max: 10, regex: /^1[0-9]{8,9}$/ },
  { code: "SG", name: "Singapura", dial: "+65", flag: "🇸🇬", min: 8, max: 8, regex: /^[89][0-9]{7}$/ },
  { code: "TH", name: "Thailand", dial: "+66", flag: "🇹🇭", min: 9, max: 9, regex: /^[689][0-9]{8}$/ },
  { code: "PH", name: "Filipina", dial: "+63", flag: "🇵🇭", min: 10, max: 10, regex: /^9[0-9]{9}$/ },
  { code: "VN", name: "Vietnam", dial: "+84", flag: "🇻🇳", min: 9, max: 10, regex: /^[35789][0-9]{8,9}$/ },
  { code: "AU", name: "Australia", dial: "+61", flag: "🇦🇺", min: 9, max: 9, regex: /^4[0-9]{8}$/ },
  { code: "US", name: "Amerika Serikat", dial: "+1", flag: "🇺🇸", min: 10, max: 10, regex: /^[2-9][0-9]{9}$/ },
  { code: "GB", name: "Inggris", dial: "+44", flag: "🇬🇧", min: 10, max: 10, regex: /^7[0-9]{9}$/ },
  { code: "JP", name: "Jepang", dial: "+81", flag: "🇯🇵", min: 10, max: 10, regex: /^[789]0[0-9]{8}$/ },
];

export default function Checkout() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`, { replace: true });
    }
  }, [user, navigate]);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [country, setCountry] = useState("ID");
  const [phone, setPhone] = useState(user?.phone || "");
  const [ticketType, setTicketType] = useState("regular");
  const [quantity, setQuantity] = useState(1);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [kirimEmail, setKirimEmail] = useState(true);
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");

  useEffect(() => {
    api.get(`/events/${slug}`).then((res) => setEvent(res.data.data ?? res.data)).catch(() => setEvent(null));
    api.get("/payment-methods").then((res) => {
      const list = res.data.data || [];
      setPaymentMethods(list);
      if (list.length > 0 && !paymentMethod) setPaymentMethod(list[0].code);
    }).catch(() => {});
  }, [slug]);

  const selectedCountry = COUNTRIES.find((c) => c.code === country) || COUNTRIES[0];
  const selectedPayment = paymentMethods.find((p) => p.code === paymentMethod);

  const normalizePhone = () => {
    const digits = phone.replace(/\D/g, "");
    if (country === "ID") {
      // Indonesia: buang leading 0
      const local = digits.startsWith("0") ? digits.slice(1) : digits;
      return `${selectedCountry.dial}${local}`;
    }
    return `${selectedCountry.dial}${digits}`;
  };

  const validatePhone = () => {
    const digits = phone.replace(/\D/g, "");
    if (!selectedCountry.regex.test(digits)) {
      setPhoneError(`Nomor HP tidak valid untuk ${selectedCountry.name}. Format: ${selectedCountry.dial} ${digits || "..."}`);
      return false;
    }
    setPhoneError("");
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!event) return;
    if (!validatePhone()) return;
    setLoading(true);
    try {
      const res = await api.post("/checkout", {
        event_id: event.id,
        ticket_type: ticketType,
        quantity,
        payment_method: paymentMethod,
        name, email,
        phone: normalizePhone(),
        kirim_email: kirimEmail,
      });
      const data = res.data.data ?? res.data;
      toast.success(res.data.message || "Pemesanan berhasil.");
      if (data?.payment?.snap_token || data?.snap_token || data?.payment_order_id) {
        navigate(`/payment/${data.qr_content || ""}`, { replace: true });
      } else {
        navigate(`/profil?tab=transaksi`, { replace: true });
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal memesan tiket.");
    } finally {
      setLoading(false);
    }
  };

  if (!event) return <p className="font-serif italic text-ink/60">Memuat event...</p>;

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="font-display text-3xl font-black mb-4">Form Pemesanan Tiket</h1>
      <div className="border border-ink/20 p-4 mb-4 bg-cream">
        <div className="font-display text-xl font-bold">{event.title}</div>
        <div className="text-sm font-serif text-ink/70">{event.event_date_label} • {event.location_label}</div>
        <div className="text-sm font-mono mt-1">{event.price_label} / tiket</div>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Jenis Tiket</label>
          <select value={ticketType} onChange={(e) => setTicketType(e.target.value)} className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif">
            {TICKET_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Jumlah Tiket</label>
          <input type="number" min="1" max="10" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Metode Pembayaran</label>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif">
            {paymentMethods.length === 0 && <option value="">Memuat metode...</option>}
            {paymentMethods.map((pm) => (
              <option key={pm.id || pm.code} value={pm.code}>{pm.name}</option>
            ))}
          </select>
          {selectedPayment?.instructions && (
            <p className="mt-1 text-[11px] text-ink/60 whitespace-pre-line">{selectedPayment.instructions}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Nama Lengkap</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required disabled={!!user} className={`w-full border border-ink/30 px-3 py-2 font-serif ${user ? "bg-cream text-ink/60 cursor-not-allowed" : "bg-paper"}`} />
          {user && <p className="mt-1 text-[11px] text-ink/50">Menggunakan nama akun login.</p>}
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={!!user} className={`w-full border border-ink/30 px-3 py-2 font-serif ${user ? "bg-cream text-ink/60 cursor-not-allowed" : "bg-paper"}`} />
          {user && <p className="mt-1 text-[11px] text-ink/50">Menggunakan email akun login ({user.email}).</p>}
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Negara &amp; No. HP</label>
          <div className="flex gap-2">
            <select value={country} onChange={(e) => { setCountry(e.target.value); setPhoneError(""); }} className="w-40 border border-ink/30 bg-paper px-2 py-2 font-serif text-sm">
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>{c.flag} {c.dial} {c.name}</option>
              ))}
            </select>
            <input value={phone} onChange={(e) => { setPhone(e.target.value); setPhoneError(""); }} required placeholder={selectedCountry.dial + " ..."} className="flex-1 border border-ink/30 bg-paper px-3 py-2 font-serif" />
          </div>
          {phoneError && <p className="mt-1 text-[11px] text-red-600">{phoneError}</p>}
          {!phoneError && phone && (
            <p className="mt-1 text-[11px] text-ink/50">Akan dikirim sebagai: {normalizePhone()}</p>
          )}
        </div>
        <label className="flex items-start gap-2 text-sm font-serif text-ink/70">
          <input type="checkbox" checked={kirimEmail} onChange={(e) => setKirimEmail(e.target.checked)} className="mt-1" />
          <span>Kirim hasil transaksi (PDF + QR Code) ke Gmail saya.</span>
        </label>
        <button disabled={loading} className="w-full bg-ink text-paper py-2 font-mono text-sm uppercase tracking-wider hover:bg-brick disabled:opacity-50">
          {loading ? "Memproses..." : "Checkout"}
        </button>
        <Link to={`/event/${slug}`} className="block text-center text-sm font-serif text-ink/60 hover:text-brick">Kembali</Link>
      </form>
    </div>
  );
}