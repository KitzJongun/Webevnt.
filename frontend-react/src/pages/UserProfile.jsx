import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeftRight,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  Coins,
  CreditCard,
  ExternalLink,
  Heart,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Save,
  Ticket,
  User,
} from "lucide-react";
import { useAuth } from "../auth";
import api, { errMsg } from "../services/api";

const TABS = [
  { id: "profil", label: "Profil", icon: User },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "tiket", label: "Tiket Event", icon: Ticket },
  { id: "transaksi", label: "Transaksi", icon: CreditCard },
  { id: "undangan", label: "Undangan", icon: Mail },
  { id: "transfer", label: "Transfer Tiket", icon: ArrowLeftRight },
];

const TAB_PLACEHOLDERS = {
  undangan: {
    title: "Undangan",
    description: "Undangan event dari penyelenggara akan muncul di halaman ini.",
  },
  transfer: {
    title: "Transfer Tiket",
    description: "Fitur transfer tiket ke pengguna lain belum tersedia.",
  },
};

function initialsOf(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "K";
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("62")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 13);
}

function Avatar({ name, src, size = "lg" }) {
  const sizeClass =
    size === "lg"
      ? "h-24 w-24 text-3xl"
      : size === "md"
      ? "h-20 w-20 text-2xl"
      : "h-16 w-16 text-xl";

  if (src) {
    return (
      <img
        src={src}
        alt={`Foto profil ${name}`}
        className={`${sizeClass} rounded-full bg-stone-200 object-cover ring-4 ring-white`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} grid place-items-center rounded-full bg-brick/10 font-bold uppercase text-brick ring-4 ring-white`}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </div>
  );
}

function StatusBadge({ status }) {
  const hadir = status === "hadir";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        hadir ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
      }`}
    >
      {hadir ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
      {hadir ? "Sudah Check-in" : "Belum Check-in"}
    </span>
  );
}

export default function UserProfile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileRef = useRef(null);
  const nameRef = useRef(null);

  const [activeTab, setActiveTab] = useState("profil");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && ["profil", "wishlist", "tiket", "transaksi"].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(normalizePhone(user?.phone));
  const [showPassword, setShowPassword] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/profile")
      .then((res) => {
        if (cancelled) return;
        const profile = res.data.data.user;
        updateUser(profile);
        setName(profile.name || "");
        setPhone(normalizePhone(profile.phone));
      })
      .catch((err) => {
        if (!cancelled) setError(errMsg(err, "Gagal memuat profil. Coba lagi."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [updateUser]);

  useEffect(() => {
    if (activeTab !== "wishlist") return;
    let cancelled = false;
    setWishlistLoading(true);
    api
      .get("/wishlist")
      .then((res) => {
        if (!cancelled) setWishlist(res.data.data || []);
      })
      .catch((err) => {
        if (!cancelled) toast.error(errMsg(err, "Gagal memuat wishlist."));
      })
      .finally(() => {
        if (!cancelled) setWishlistLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "tiket" && activeTab !== "transaksi") return;
    let cancelled = false;
    setTicketsLoading(true);
    api
      .get("/profile/tickets")
      .then((res) => {
        if (!cancelled) setTickets(res.data.data || []);
      })
      .catch((err) => {
        if (!cancelled) toast.error(errMsg(err, "Gagal memuat tiket/transaksi."));
      })
      .finally(() => {
        if (!cancelled) setTicketsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const summary = useMemo(() => {
    const eventIds = new Set(tickets.map((t) => t.event_id).filter(Boolean));
    const successCount = tickets.length;
    return [
      { label: "Event", icon: CalendarDays, value: eventIds.size },
      { label: "Transaksi Berhasil", icon: Coins, value: successCount },
      { label: "Tiket Event", icon: Ticket, value: tickets.length },
    ];
  }, [tickets]);

  const pickAvatar = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Foto profil harus berformat JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran foto profil maksimal 2 MB.");
      return;
    }

    setError("");
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (name.trim().length < 3) {
      setError("Nama lengkap minimal 3 karakter.");
      return;
    }

    setSaving(true);

    try {
      const payload = new FormData();
      payload.append("name", name.trim());
      payload.append("phone", phone ? `+62${phone}` : "");
      if (avatarFile) payload.append("avatar", avatarFile);

      const res = await api.post("/profile", payload);
      const updated = res.data.data.user;

      updateUser(updated);
      setName(updated.name || "");
      setPhone(normalizePhone(updated.phone));
      setAvatarFile(null);
      setAvatarPreview("");
      toast.success("Profil berhasil diperbarui!");
    } catch (err) {
      setError(errMsg(err, "Profil gagal disimpan. Coba lagi."));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Kamu telah keluar.");
    navigate("/", { replace: true });
  };

  const focusName = () => {
    setActiveTab("profil");
    window.setTimeout(() => {
      nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      nameRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  const removeFromWishlist = async (eventItem) => {
    try {
      await api.post(`/wishlist/${eventItem.slug}`);
      setWishlist((prev) => prev.filter((e) => e.id !== eventItem.id));
      toast.success("Dihapus dari wishlist.");
    } catch (err) {
      toast.error(errMsg(err, "Gagal menghapus dari wishlist."));
    }
  };

  const loadTicketsForSummary = () => {
    if (tickets.length > 0 || ticketsLoading) return;
    setTicketsLoading(true);
    api
      .get("/profile/tickets")
      .then((res) => setTickets(res.data.data || []))
      .catch(() => {})
      .finally(() => setTicketsLoading(false));
  };

  useEffect(() => {
    loadTicketsForSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const placeholder = TAB_PLACEHOLDERS[activeTab];

  const renderTicketCard = (t, mode) => {
    const event = t.event || {};
    return (
      <div
        key={t.id}
        className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center"
      >
        <img
          src={event.image_url || "https://placehold.co/160x100?text=Event"}
          alt={event.title || "Event"}
          className="h-24 w-full shrink-0 rounded-lg bg-gray-100 object-cover sm:w-32"
        />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 font-semibold text-gray-900">{event.title || "Event"}</p>
          <p className="mt-1 line-clamp-1 text-xs text-gray-500">
            {event.location_label || event.location || "-"}
          </p>
          <p className="mt-1 text-xs text-gray-500">{event.event_date_label || "-"}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-gray-100 px-2 py-1 font-mono text-[11px] font-semibold text-gray-800">
              {t.ticket_code}
            </span>
            <StatusBadge status={t.status} />
            {t.payment_status && (
              <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                {t.payment_status_label || t.payment_status}
              </span>
            )}
          </div>
          {mode === "transaksi" && (
            <p className="mt-2 text-xs text-gray-500">
              Dipesan: <span className="font-medium text-gray-800">{t.created_at_label || "-"}</span> •{" "}
              {event.price_label || "-"}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
          {t.payment_status === "paid" ? (
            <Link
              to={`/ticket/${t.qr_token}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brick px-3 py-2 text-xs font-semibold text-white transition hover:bg-brick/90"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Lihat Tiket
            </Link>
          ) : (
            <Link
              to={`/ticket/${t.qr_token}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
            >
              Upload Bukti Bayar
            </Link>
          )}
          {event.slug && (
            <Link
              to={`/event/${event.slug}`}
              className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-800 transition hover:bg-gray-50"
            >
              Detail Event
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Profil Pengguna
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola informasi akun dan lihat ringkasan aktivitasmu.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <aside className="space-y-5 lg:col-span-1">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
              <div className="flex justify-center">
                <Avatar name={name || user?.name} src={avatarPreview || user?.avatar_url} />
              </div>
              <h2 className="mt-4 break-words text-lg font-bold text-gray-900">
                {name || user?.name}
              </h2>
              <p className="mt-1 break-all text-sm text-gray-500">{user?.email}</p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={focusName}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-brick px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brick/90"
                >
                  <Pencil className="h-4 w-4 shrink-0" />
                  Edit Profil
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  Keluar
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-bold text-gray-900">Ringkasan Akun</h3>
              <div className="mt-4 space-y-3">
                {summary.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-3"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brick/10 text-brick">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1 text-sm text-gray-600">{item.label}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {ticketsLoading && tickets.length === 0 ? "…" : item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-gray-400">
                Ringkasan berdasarkan tiket yang terdaftar pada email akun ini.
              </p>
            </div>
          </aside>

          <section className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap gap-2 border-b border-gray-100 pb-5">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                        active
                          ? "bg-brick text-white shadow-sm"
                          : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeTab === "profil" ? (
                <form onSubmit={submit} className="pt-6">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Profil</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Perbarui data diri yang digunakan di akun Texora kamu.
                    </p>
                  </div>

                  {error && (
                    <div
                      className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  {loading ? (
                    <div className="grid place-items-center py-16 text-sm text-gray-500">
                      <Loader2 className="mb-2 h-6 w-6 animate-spin text-brick" />
                      Memuat profil.
                    </div>
                  ) : (
                    <>
                      <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                        <Avatar name={name || user?.name} src={avatarPreview || user?.avatar_url} size="md" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900">Foto Profil</p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            JPG, PNG, atau WEBP. Maksimal 2 MB.
                          </p>
                          <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="mt-2 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 transition hover:bg-gray-50"
                          >
                            <Camera className="h-4 w-4" />
                            Ganti Foto
                          </button>
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={pickAvatar}
                            className="hidden"
                          />
                        </div>
                      </div>

                      <div className="mt-6 grid gap-5">
                        <div>
                          <label htmlFor="profile-name" className="text-sm font-medium text-gray-800">
                            Nama Lengkap
                          </label>
                          <input
                            ref={nameRef}
                            id="profile-name"
                            type="text"
                            required
                            minLength={3}
                            maxLength={100}
                            autoComplete="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 transition focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20"
                          />
                        </div>

                        <div>
                          <label htmlFor="profile-email" className="text-sm font-medium text-gray-800">
                            Email
                          </label>
                          <input
                            id="profile-email"
                            type="email"
                            value={user?.email || ""}
                            disabled
                            readOnly
                            className="mt-1.5 w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-3.5 py-2.5 text-sm text-gray-500"
                          />
                          <p className="mt-1.5 text-xs text-gray-400">Email tidak dapat diubah.</p>
                        </div>

                        <div>
                          <label htmlFor="profile-password" className="text-sm font-medium text-gray-800">
                            Password
                          </label>
                          <div className="mt-1.5 flex overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                            <input
                              id="profile-password"
                              type={showPassword ? "text" : "password"}
                              value={user?.password || ""}
                              readOnly
                              className="min-w-0 flex-1 cursor-not-allowed bg-transparent px-3.5 py-2.5 text-sm text-gray-500 outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((s) => !s)}
                              className="flex shrink-0 items-center border-l border-gray-200 bg-white px-3 text-xs font-semibold text-gray-600 hover:text-gray-900"
                            >
                              {showPassword ? "Sembunyikan" : "Tampilkan"}
                            </button>
                          </div>
                          <p className="mt-1.5 text-xs text-gray-400">Password akun kamu.</p>
                        </div>

                        <div>
                          <label htmlFor="profile-phone" className="text-sm font-medium text-gray-800">
                            Nomor Telepon
                          </label>
                          <div className="mt-1.5 flex overflow-hidden rounded-lg border border-gray-300 bg-white transition focus-within:border-brick focus-within:ring-2 focus-within:ring-brick/20">
                            <span className="flex shrink-0 items-center gap-2 border-r border-gray-200 bg-gray-50 px-3 text-sm font-semibold text-gray-800">
                              +62
                            </span>
                            <input
                              id="profile-phone"
                              type="tel"
                              inputMode="numeric"
                              autoComplete="tel-national"
                              value={phone}
                              onChange={(event) => setPhone(normalizePhone(event.target.value))}
                              placeholder="81234567890"
                              className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-gray-900 outline-none"
                            />
                          </div>
                          <p className="mt-1.5 text-xs text-gray-400">
                            Masukkan nomor tanpa awalan 0 atau +62.
                          </p>
                        </div>
                      </div>

                      <div className="mt-7 flex justify-end">
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-lg bg-brick px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brick/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                          {saving ? "Menyimpan…" : "Simpan Perubahan"}
                        </button>
                      </div>
                    </>
                  )}
                </form>
              ) : activeTab === "wishlist" ? (
                <div className="pt-6">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Wishlist</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Event yang kamu simpan untuk dilihat nanti.
                    </p>
                  </div>
                  {wishlistLoading ? (
                    <div className="grid place-items-center py-16 text-sm text-gray-500">
                      <Loader2 className="mb-2 h-6 w-6 animate-spin text-brick" />
                      Memuat wishlist.
                    </div>
                  ) : wishlist.length === 0 ? (
                    <div className="grid place-items-center px-4 py-16 text-center">
                      <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-50 text-rose-500">
                        <Heart className="h-7 w-7" />
                      </span>
                      <h3 className="mt-4 text-lg font-bold text-gray-900">Belum ada wishlist</h3>
                      <p className="mt-1 max-w-sm text-sm leading-relaxed text-gray-500">
                        Simpan event favoritmu dari halaman Jelajah atau detail event.
                      </p>
                      <Link
                        to="/explore"
                        className="mt-4 inline-flex items-center rounded-lg bg-brick px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brick/90"
                      >
                        Jelajahi Event
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-4">
                      {wishlist.map((eventItem) => (
                        <div
                          key={eventItem.id}
                          className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4"
                        >
                          <img
                            src={eventItem.image_url || "https://placehold.co/160x100?text=Event"}
                            alt={eventItem.title}
                            className="h-20 w-28 shrink-0 rounded-lg bg-gray-100 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <Link
                              to={`/event/${eventItem.slug}`}
                              className="font-semibold text-gray-900 hover:text-brick line-clamp-1"
                            >
                              {eventItem.title}
                            </Link>
                            <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                              {eventItem.location_label || eventItem.location}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {eventItem.date_only_label || eventItem.event_date_label}
                            </p>
                            <p className="mt-1 text-sm font-bold text-gray-900">
                              {eventItem.price_label}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-col gap-2">
                            <Link
                              to={`/event/${eventItem.slug}`}
                              className="rounded-lg border border-gray-200 px-3 py-2 text-center text-xs font-semibold text-gray-800 transition hover:bg-gray-50"
                            >
                              Lihat
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromWishlist(eventItem)}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : activeTab === "tiket" ? (
                <div className="pt-6">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Tiket Event</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Tiket yang terdaftar pada email akun ini. Buka untuk melihat QR check-in.
                    </p>
                  </div>
                  {ticketsLoading ? (
                    <div className="grid place-items-center py-16 text-sm text-gray-500">
                      <Loader2 className="mb-2 h-6 w-6 animate-spin text-brick" />
                      Memuat tiket.
                    </div>
                  ) : tickets.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                      <div className="relative mb-4">
                        <div className="grid h-24 w-24 place-items-center rounded-full bg-brick/5">
                          <svg
                            viewBox="0 0 120 120"
                            className="h-16 w-16 text-brick"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                          >
                            <rect x="18" y="34" width="84" height="52" rx="10" stroke="currentColor" strokeWidth="2.5" />
                            <path d="M18 52h84" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                            <circle cx="34" cy="43" r="4" fill="currentColor" />
                            <circle cx="86" cy="43" r="4" fill="currentColor" />
                            <path d="M46 70h28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            <path d="M46 60h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">Belum ada tiket</h3>
                      <p className="mt-1 max-w-sm text-sm leading-relaxed text-gray-500">
                        Tiket yang kamu pesan dengan email ini akan muncul di sini.
                      </p>
                      <Link
                        to="/explore"
                        className="mt-5 inline-flex items-center rounded-lg bg-brick px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brick/90"
                      >
                        Jelajahi Event Sekarang
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-4">{tickets.map((t) => renderTicketCard(t, "tiket"))}</div>
                  )}
                </div>
              ) : activeTab === "transaksi" ? (
                <div className="pt-6">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Transaksi</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Riwayat pemesanan tiket (berdasarkan tiket yang terdaftar pada email akun).
                    </p>
                  </div>
                  {ticketsLoading ? (
                    <div className="grid place-items-center py-16 text-sm text-gray-500">
                      <Loader2 className="mb-2 h-6 w-6 animate-spin text-brick" />
                      Memuat transaksi.
                    </div>
                  ) : tickets.length === 0 ? (
                    <div className="grid place-items-center px-4 py-16 text-center">
                      <span className="grid h-14 w-14 place-items-center rounded-full bg-gray-100 text-gray-500">
                        <CreditCard className="h-7 w-7" />
                      </span>
                      <h3 className="mt-4 text-lg font-bold text-gray-900">Belum ada transaksi</h3>
                      <p className="mt-1 max-w-sm text-sm leading-relaxed text-gray-500">
                        Riwayat pemesanan akan tampil setelah kamu memesan tiket dengan email ini.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 grid gap-4">{tickets.map((t) => renderTicketCard(t, "transaksi"))}</div>
                  )}
                </div>
              ) : (
                <div className="grid place-items-center px-4 py-16 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-gray-100 text-gray-500">
                    {(() => {
                      const ActiveIcon = TABS.find((tab) => tab.id === activeTab)?.icon || Ticket;
                      return <ActiveIcon className="h-7 w-7" />;
                    })()}
                  </span>
                  <h2 className="mt-4 text-lg font-bold text-gray-900">{placeholder?.title}</h2>
                  <p className="mt-1 max-w-sm text-sm leading-relaxed text-gray-500">
                    {placeholder?.description}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}