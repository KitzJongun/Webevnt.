import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "V_lang";

const translations = {
  id: {
    "top.ourJourney": "Our Journey",
    "top.pricing": "Biaya",
    "top.wristband": "Tiket Gelang",
    "top.faq": "FAQ",
    "top.lostTicket": "Tiket hilang? Cek di sini",
    "nav.home": "Beranda",
    "nav.explore": "Jelajah",
    "nav.articles": "Artikel",
    "nav.about": "Tentang",
    "nav.contact": "Hubungi Kami",
    "nav.login": "Masuk",
    "nav.adminPanel": "Dasbor",
    "nav.scanner": "Scanner",
    "nav.logout": "Keluar",
    "nav.menuOpen": "Buka menu",
    "nav.menuClose": "Tutup menu",
    "nav.main": "Navigasi utama",
    "nav.info": "Menu informasi",
    "nav.mobile": "Navigasi seluler",
    "nav.language": "Pilih bahasa",
    "footer.aboutHeading": "Tentang Kami",
    "footer.about": "Tentang Kami",
    "footer.journey": "Our Journey",
    "footer.contact": "Hubungi Kami",
    "footer.pricing": "Biaya",
    "footer.infoHeading": "Informasi",
    "footer.terms": "Syarat & Ketentuan",
    "footer.privacy": "Kebijakan Privasi",
    "footer.faq": "FAQ",
    "footer.wristband": "Tiket Gelang",
    "footer.validate": "Validasi Tiket",
    "footer.categoryHeading": "Kategori Event",
    "footer.music": "Musik",
    "footer.exhibition": "Pameran",
    "footer.sports": "Olahraga",
    "footer.travel": "Wisata",
    "footer.allCategories": "Semua Kategori",
    "footer.description":
      "Menghubungkan pengunjung dan penyelenggara event di seluruh Indonesia dalam satu ekosistem tiket digital.",
    "footer.adminLogin": "Masuk",
    "footer.staffLogin": "Masuk",
    "journey.hero.badge": "Our Journey",
    "journey.hero.subtitle": "Perjalanan kami membangun ekosistem tiket digital yang ceria, aman, dan mudah — dari ide kecil hingga menjadi partner event di berbagai kota Indonesia.",
    "journey.mascot": "Halo! Aku Kiko, maskot Texora. Aku siap nemenin perjalanan event kamu jadi lebih seru!",
    "journey.btn.explore": "Jelajahi Event",
    "journey.btn.contact": "Hubungi Kami",
    "journey.stats.heading": "Dampak Kami",
    "journey.stats.title": "Angka yang tumbuh bersama komunitas",
    "journey.features.heading": "Kenapa Texora",
    "journey.features.title": "Fitur yang menemani setiap langkah",
    "journey.features.desc": "Dari penjualan hingga check-in, kami merancang pengalaman yang sederhana untuk pengunjung dan powerful untuk penyelenggara.",
    "journey.payments.heading": "Metode Pembayaran",
    "journey.payments.title": "Didukung payment gateway terpercaya",
    "journey.payments.desc": "Beragam pilihan pembayaran agar transaksi tiket lebih fleksibel dan nyaman.",
    "journey.payments.note": "Logo ditampilkan sebagai representasi metode pembayaran yang didukung.",
    "journey.promo.badge": "Promo Spesial",
    "journey.promo.title": "Tiket Gelang Texora — mulai Rp3.000/pcs",
    "journey.promo.desc": "Bikin event makin praktis dengan gelang tiket custom: pilihan bahan kain/kertas, opsi QR Code, dan desain siap pakai untuk check-in cepat di gate.",
    "journey.promo.f1": "Bahan tahan lama",
    "journey.promo.f2": "QR Code opsional",
    "journey.promo.f3": "Proses cepat",
    "journey.promo.btn1": "Pesan Gelang Sekarang",
    "journey.promo.btn2": "Konsultasi Event",
    "journey.stat.tickets": "Tiket Terjual",
    "journey.stat.events": "Event Terselenggara",
    "journey.stat.cities": "Kota di Indonesia",
    "journey.stat.rating": "Rating Pengguna",
    "journey.feature.checkin": "Check-in Kilat",
    "journey.feature.checkin.desc": "Scan QR dalam hitungan detik, antrian lebih lancar dan gate tetap terkendali.",
    "journey.feature.safe": "Tiket Aman",
    "journey.feature.safe.desc": "Kode unik dan validasi real-time mencegah duplikasi serta penyalahgunaan tiket.",
    "journey.feature.dashboard": "Dashboard Real-time",
    "journey.feature.dashboard.desc": "Pantau penjualan, kehadiran, dan performa event langsung dari satu panel.",
    "journey.feature.setup": "Setup Mudah",
    "journey.feature.setup.desc": "Buat event, atur kuota, dan mulai jual tiket tanpa proses teknis yang rumit.",
    "journey.feature.support": "Dukungan Responsif",
    "journey.feature.support.desc": "Tim kami siap membantu sebelum, saat, dan setelah event berlangsung.",
    "journey.feature.mobile": "Ramah Mobile",
    "journey.feature.mobile.desc": "Pengalaman pembelian dan e-ticket yang nyaman di semua perangkat.",
  },
  en: {
    "top.ourJourney": "Our Journey",
    "top.pricing": "Pricing",
    "top.wristband": "Wristband Tickets",
    "top.faq": "FAQ",
    "top.lostTicket": "Lost your ticket? Check here",
    "nav.home": "Home",
    "nav.explore": "Explore",
    "nav.articles": "Articles",
    "nav.about": "About",
    "nav.contact": "Contact Us",
    "nav.login": "Sign In",
    "nav.adminPanel": "Dashboard",
    "nav.scanner": "Scanner",
    "nav.logout": "Log out",
    "nav.menuOpen": "Open menu",
    "nav.menuClose": "Close menu",
    "nav.main": "Main navigation",
    "nav.info": "Information menu",
    "nav.mobile": "Mobile navigation",
    "nav.language": "Choose language",
    "footer.aboutHeading": "About Us",
    "footer.about": "About Us",
    "footer.journey": "Our Journey",
    "footer.contact": "Contact Us",
    "footer.pricing": "Pricing",
    "footer.infoHeading": "Information",
    "footer.terms": "Terms & Conditions",
    "footer.privacy": "Privacy Policy",
    "footer.faq": "FAQ",
    "footer.wristband": "Wristband Tickets",
    "footer.validate": "Ticket Validation",
    "footer.categoryHeading": "Event Categories",
    "footer.music": "Music",
    "footer.exhibition": "Exhibition",
    "footer.sports": "Sports",
    "footer.travel": "Travel",
    "footer.allCategories": "All Categories",
    "footer.description":
      "Connecting event-goers and organizers across Indonesia in one digital ticketing ecosystem.",
    "footer.adminLogin": "Sign In",
    "footer.staffLogin": "Sign In",
    "journey.hero.badge": "Our Journey",
    "journey.hero.subtitle": "Our journey building a cheerful, secure, and easy digital ticketing ecosystem — from a small idea to an event partner in various Indonesian cities.",
    "journey.mascot": "Hi! I'm Kiko, Texora's mascot. I'm ready to make your event journey more fun!",
    "journey.btn.explore": "Explore Events",
    "journey.btn.contact": "Contact Us",
    "journey.stats.heading": "Our Impact",
    "journey.stats.title": "Numbers growing with the community",
    "journey.features.heading": "Why Texora",
    "journey.features.title": "Features accompanying every step",
    "journey.features.desc": "From sales to check-in, we design a simple experience for visitors and powerful for organizers.",
    "journey.payments.heading": "Payment Methods",
    "journey.payments.title": "Supported by trusted payment gateways",
    "journey.payments.desc": "Various payment options so ticket transactions are more flexible and convenient.",
    "journey.payments.note": "Logos shown as a representation of supported payment methods.",
    "journey.promo.badge": "Special Promo",
    "journey.promo.title": "Texora Wristband Tickets — from Rp3,000/pcs",
    "journey.promo.desc": "Make events more practical with custom wristband tickets: fabric/paper material, optional QR Code, and ready-to-use designs for fast gate check-in.",
    "journey.promo.f1": "Durable materials",
    "journey.promo.f2": "Optional QR Code",
    "journey.promo.f3": "Fast process",
    "journey.promo.btn1": "Order Wristbands Now",
    "journey.promo.btn2": "Event Consultation",
    "journey.stat.tickets": "Tickets Sold",
    "journey.stat.events": "Events Held",
    "journey.stat.cities": "Cities in Indonesia",
    "journey.stat.rating": "User Rating",
    "journey.feature.checkin": "Fast Check-in",
    "journey.feature.checkin.desc": "Scan QR in seconds, smoother queues and controlled gates.",
    "journey.feature.safe": "Secure Tickets",
    "journey.feature.safe.desc": "Unique codes and real-time validation prevent duplication and misuse.",
    "journey.feature.dashboard": "Real-time Dashboard",
    "journey.feature.dashboard.desc": "Monitor sales, attendance, and event performance from one panel.",
    "journey.feature.setup": "Easy Setup",
    "journey.feature.setup.desc": "Create events, set quotas, and start selling tickets without complex technical steps.",
    "journey.feature.support": "Responsive Support",
    "journey.feature.support.desc": "Our team is ready to help before, during, and after the event.",
    "journey.feature.mobile": "Mobile Friendly",
    "journey.feature.mobile.desc": "A comfortable purchase and e-ticket experience on all devices.",
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "en" || saved === "id" ? saved : "id";
    } catch {
      return "id";
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Penyimpanan browser bisa diblokir; pilihan tetap berlaku selama sesi.
    }
  }, [lang]);

  const value = useMemo(() => {
    const setLang = (next) => {
      if (next === "id" || next === "en") setLangState(next);
    };

    const t = (key) => translations[lang]?.[key] ?? translations.id[key] ?? key;

    return { lang, setLang, t };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage harus dipakai di dalam LanguageProvider.");
  return context;
}
