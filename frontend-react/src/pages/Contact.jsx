import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  LifeBuoy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  Ticket,
} from "lucide-react";
import toast from "react-hot-toast";
import api, { errMsg } from "../services/api";

const CONTACT = {
  email: "hello@Texora.id",
  support: "support@Texora.id",
  whatsappLabel: "+62 812-0000-0000",
  whatsappUrl: "https://wa.me/6281200000000",
  hours: "Senin–Sabtu, 09.00–21.00 WIB",
  location: "Jakarta, Indonesia",
};

const TOPICS = [
  { value: "tiket", label: "Tiket & QR" },
  { value: "pembayaran", label: "Pembayaran" },
  { value: "refund", label: "Refund / Pembatalan" },
  { value: "penyelenggara", label: "Kerja Sama Penyelenggara" },
  { value: "lainnya", label: "Lainnya" },
];

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  topic: "tiket",
  ticket_code: "",
  message: "",
};

const FAQ = [
  {
    q: "QR code tiket saya tidak muncul, apa yang harus dilakukan?",
    a: "Muat ulang halaman tiket beberapa saat lagi. Jika tetap kosong, kirim pesan dengan topik “Tiket & QR” dan sertakan kode tiket agar tim kami dapat membuat ulang QR Anda.",
  },
  {
    q: "Tiket saya hilang atau lupa tautannya",
    a: "Buka menu Cek Tiket, lalu masukkan kode tiket dan email yang dipakai saat memesan. Tautan dan QR tiket akan ditampilkan kembali.",
  },
  {
    q: "Bagaimana cara mengajukan refund?",
    a: "Kebijakan refund mengikuti ketentuan penyelenggara event. Kirim pesan dengan topik “Refund / Pembatalan” beserta kode tiket, dan tim kami akan membantu prosesnya.",
  },
  {
    q: "Saya penyelenggara dan ingin memakai Texora",
    a: "Pilih topik “Kerja Sama Penyelenggara” pada form. Ceritakan jenis event, perkiraan jumlah peserta, dan tanggal acara agar tim kami bisa menyiapkan penawaran.",
  },
];

const inputClass =
  "mt-1 w-full  border border-ink/30 px-3 py-2.5 text-sm text-ink transition placeholder:text-ink/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

export default function Contact() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(null);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError("");

    try {
      const res = await api.post("/contact-messages", {
        ...form,
        phone: form.phone.trim() || null,
        ticket_code: form.ticket_code.trim() || null,
      });
      setSent(res.data);
      setForm(EMPTY_FORM);
      toast.success(res.data.message || "Pesan berhasil dikirim.");
    } catch (err) {
      const message = errMsg(err, "Pesan gagal dikirim. Coba lagi.");
      setError(message);
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FFFCF6]">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#5a3825] via-[#4a2f1f] to-[#3e2723] text-paper">
        <div className="pointer-events-none absolute -left-20 top-6 h-56 w-56  bg-paper/40" />
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64  border-[32px] border-paper/40" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:py-16">
          <span className="inline-flex items-center gap-2  border border-paper/60 bg-paper/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-paper">
            <LifeBuoy className="h-3.5 w-3.5" />
            Bantuan Texora
          </span>
          <h1 className="mt-4 max-w-2xl font-display text-3xl font-black tracking-tight text-paper sm:text-4xl">
            Ada yang bisa <span className="text-brick">kami bantu?</span>
          </h1>
          <p className="mt-3 max-w-xl font-serif text-sm leading-relaxed text-paper/85 sm:text-base">
            Pertanyaan soal tiket, QR check-in, pembayaran, atau kerja sama event — kirim pesan dan tim
            Texora akan membalas dalam 1×24 jam kerja.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/cek-tiket"
              className="inline-flex items-center gap-1.5  bg-paper/80 px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-paper"
            >
              <Ticket className="h-3.5 w-3.5 text-brick" />
              Cek Tiket
            </Link>
            <Link
              to="/tiket-gelang"
              className="inline-flex items-center gap-1.5  bg-paper/80 px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-paper"
            >
              <ArrowRight className="h-3.5 w-3.5 text-brick" />
              Tiket Gelang
            </Link>
            <a
              href="#faq"
              className="inline-flex items-center gap-1.5  bg-paper/80 px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-paper"
            >
              <MessageCircle className="h-3.5 w-3.5 text-brick" />
              FAQ
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div id="form-kontak" className="scroll-mt-24  border border-orange-100 bg-paper p-6  shadow-orange-900/5 sm:p-8">
            {sent ? (
              <div className="py-10 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center  bg-cream">
                  <CheckCircle2 className="h-8 w-8 text-ink/70" />
                </span>
                <h2 className="mt-4 text-2xl font-extrabold text-ink">Pesan terkirim!</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink/60">
                  {sent.message} Topik: <b className="text-ink">{sent.data?.topic_label}</b>.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSent(null)}
                    className=" bg-ink px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-ink/90"
                  >
                    Kirim pesan lain
                  </button>
                  <Link
                    to="/"
                    className=" border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink/70 transition hover:border-primary hover:text-brick"
                  >
                    Kembali ke beranda
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold text-ink">Kirim Pesan</h2>
                  <p className="mt-1 text-sm text-ink/60">
                    Isi data di bawah. Kolom bertanda <span className="text-brick">*</span> wajib diisi.
                  </p>
                </div>

                {error && (
                  <div className="mb-4  border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-ink">
                      Nama <span className="text-brick">*</span>
                      <input
                        required
                        maxLength={120}
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Nama lengkap"
                        className={inputClass}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-ink">
                      Email <span className="text-brick">*</span>
                      <input
                        required
                        type="email"
                        maxLength={150}
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="nama@email.com"
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-ink">
                      Nomor HP
                      <input
                        maxLength={30}
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="Opsional"
                        className={inputClass}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-ink">
                      Topik <span className="text-brick">*</span>
                      <select
                        required
                        value={form.topic}
                        onChange={(e) => update("topic", e.target.value)}
                        className={inputClass}
                      >
                        {TOPICS.map((topic) => (
                          <option key={topic.value} value={topic.value}>
                            {topic.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block text-sm font-semibold text-ink">
                    Kode tiket / ID pesanan
                    <input
                      maxLength={30}
                      value={form.ticket_code}
                      onChange={(e) => update("ticket_code", e.target.value)}
                      placeholder="Opsional, contoh: EVT-ABC123"
                      className={`${inputClass} font-mono uppercase`}
                    />
                  </label>

                  <label className="block text-sm font-semibold text-ink">
                    Pesan <span className="text-brick">*</span>
                    <textarea
                      required
                      rows={5}
                      minLength={10}
                      maxLength={2000}
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder="Ceritakan kendala atau pertanyaan Anda…"
                      className={`${inputClass} resize-y`}
                    />
                  </label>
                  <p className="-mt-2 text-right text-[11px] text-ink/40">{form.message.length}/2000</p>

                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex w-full items-center justify-center gap-2  bg-gradient-to-r from-primary to-[#F59E0B] py-3 text-sm font-bold text-paper  shadow-orange-900/15 transition hover:from-orange-700 hover:to-stone-500 disabled:opacity-60"
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {sending ? "Mengirim…" : "Kirim Pesan"}
                  </button>
                  <p className="text-center text-[11px] leading-relaxed text-ink/40">
                    Dengan mengirim pesan, Anda setuju data digunakan untuk menindaklanjuti pertanyaan ini.
                  </p>
                </form>
              </>
            )}
          </div>

          <div className="space-y-4">
            <div className=" border border-orange-100 bg-paper p-5 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink">Kontak Langsung</h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="group flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center  bg-orange-50 text-brick">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-xs text-ink/40">Email umum</span>
                      <span className="font-semibold text-ink group-hover:text-brick">{CONTACT.email}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${CONTACT.support}`} className="group flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center  bg-sky-50 text-sky-600">
                      <LifeBuoy className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-xs text-ink/40">Bantuan tiket</span>
                      <span className="font-semibold text-ink group-hover:text-brick">{CONTACT.support}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start gap-3"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center  bg-cream text-ink/70">
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-xs text-ink/40">WhatsApp</span>
                      <span className="font-semibold text-ink group-hover:text-brick">
                        {CONTACT.whatsappLabel}
                      </span>
                    </span>
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center  bg-cream text-ink/70">
                    <Clock3 className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-xs text-ink/40">Jam operasional</span>
                    <span className="font-semibold text-ink">{CONTACT.hours}</span>
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center  bg-cream text-ink/60">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-xs text-ink/40">Lokasi</span>
                    <span className="font-semibold text-ink">{CONTACT.location}</span>
                  </span>
                </li>
              </ul>
            </div>

            <div className=" bg-gradient-to-br from-[#1c1a16] to-[#1f3a5f] p-5 text-paper shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone-300">Butuh cepat?</p>
              <h3 className="mt-2 text-lg font-bold">Tiket hilang atau QR bermasalah?</h3>
              <p className="mt-1 text-sm leading-relaxed text-paper/70">
                Cek tiket dengan kode tiket dan email Anda — QR bisa ditampilkan ulang tanpa menunggu balasan.
              </p>
              <Link
                to="/cek-tiket"
                className="mt-4 inline-flex items-center gap-1.5  bg-paper px-3.5 py-2 text-xs font-bold text-ink transition hover:bg-cream"
              >
                Cek Tiket Sekarang
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div id="faq" className="mt-12 scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brick">FAQ</p>
              <h2 className="mt-1 text-2xl font-extrabold text-ink">Pertanyaan yang sering diajukan</h2>
            </div>
            <a href="#form-kontak" className="text-sm font-semibold text-brick hover:underline">
              Masih butuh bantuan? Kirim pesan di atas
            </a>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group  border border-orange-100 bg-paper px-5 py-4 shadow-sm open:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-ink [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="grid h-6 w-6 shrink-0 place-items-center  bg-orange-50 text-brick transition group-open:rotate-45">
                    <i className="fa-solid fa-plus text-[10px]" />
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink/60">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
