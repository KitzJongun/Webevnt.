import { totalCities } from "./cities";

export const heroSlides = [
  {
    id: 1,
    eyebrow: "Platform tiket event #1",
    title: "GAK PAKE",
    accent: "RIBET!",
    description:
      "Cari, pesan, dan simpan tiket event favoritmu dalam satu tempat. Semua tiket digital, langsung masuk ke tanganmu.",
    badge: "12.000+ tiket terjual",
    eventLabel: "Java Jazz Festival 2026",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    eyebrow: "Check-in lebih cepat",
    title: "TIKET LANGSUNG",
    accent: "DI TANGAN!",
    description:
      "Setiap pembelian mendapat QR code unik. Tunjukkan di pintu masuk dan petugas bisa memvalidasi dalam hitungan detik.",
    badge: "QR check-in instan",
    eventLabel: "Jakarta Music Fest 2026",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    eyebrow: "Event terpercaya",
    title: "CHECK-IN TANPA",
    accent: "ANTRE!",
    description:
      "Ribuan event dari penyelenggara terverifikasi di seluruh Indonesia. Pilih event, pesan tiket, lalu datang dan nikmati.",
    badge: `${totalCities} kota di Indonesia`,
    eventLabel: "Jakarta Marathon 2026",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80",
  },
];

export const events = [
  {
    id: 1,
    slug: "java-jazz-festival-2026",
    title: "Java Jazz Festival 2026",
    category: "Musik",
    region: "Jabodetabek",
    date: "25 Juli 2026",
    dateISO: "2026-07-25",
    price: 150000,
    organizer: "Gelombang Maju Jaya",
    location: "Jakarta",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    slug: "pameran-seni-rupa-nusantara",
    title: "Pameran Seni Rupa Nusantara",
    category: "Pameran",
    region: "Jawa Barat",
    date: "2 Agustus 2026",
    dateISO: "2026-08-02",
    price: 75000,
    organizer: "DNA Creative",
    location: "Bandung",
    image:
      "https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    slug: "teater-laskar-pelangi",
    title: "Teater Laskar Pelangi",
    category: "Teater",
    region: "DIY-Jateng",
    date: "9 Agustus 2026",
    dateISO: "2026-08-09",
    price: 120000,
    organizer: "Bumi Teater",
    location: "Yogyakarta",
    image:
      "https://images.unsplash.com/photo-1507924538820-ede94a04019d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    slug: "jakarta-marathon-2026",
    title: "Jakarta Marathon 2026",
    category: "Olahraga",
    region: "Jabodetabek",
    date: "16 Agustus 2026",
    dateISO: "2026-08-16",
    price: 200000,
    organizer: "Sportify Indonesia",
    location: "Jakarta",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 5,
    slug: "wisata-bromo-sunrise",
    title: "Wisata Bromo Sunrise",
    category: "Wisata",
    region: "Jawa Timur",
    date: "23 Agustus 2026",
    dateISO: "2026-08-23",
    price: 350000,
    organizer: "Nusantara Trip",
    location: "Jawa Timur",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 6,
    slug: "talkshow-muda-berkarya",
    title: "Talkshow Muda Berkarya",
    category: "Talkshow",
    region: "Sumatera",
    date: "30 Agustus 2026",
    dateISO: "2026-08-30",
    price: 50000,
    organizer: "Karya Muda",
    location: "Medan",
    image:
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 7,
    slug: "workshop-fotografi-produk",
    title: "Workshop Fotografi Produk",
    category: "Workshop",
    region: "Kalimantan",
    date: "6 September 2026",
    dateISO: "2026-09-06",
    price: 90000,
    organizer: "Lensa Studio",
    location: "Balikpapan",
    image:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 8,
    slug: "kompetisi-startup-nasional",
    title: "Kompetisi Startup Nasional",
    category: "Kompetisi",
    region: "Sulawesi",
    date: "13 September 2026",
    dateISO: "2026-09-13",
    price: 100000,
    organizer: "Inovasi Bangsa",
    location: "Makassar",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
  },
];

export { categories } from "./categories";

export const cities = [
  {
    id: "sumatera",
    name: "Sumatera",
    icon: "fa-mountain-sun",
    image:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "jabodetabek",
    name: "Jabodetabek",
    icon: "fa-city",
    image:
      "https://images.unsplash.com/photo-1555899434-94d1368aa7af?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "jawa-barat",
    name: "Jawa Barat",
    icon: "fa-tree",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "diy-jateng",
    name: "DIY-Jateng",
    icon: "fa-landmark",
    image:
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "jawa-timur",
    name: "Jawa Timur",
    icon: "fa-volcano",
    image:
      "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "kalimantan",
    name: "Kalimantan",
    icon: "fa-leaf",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "sulawesi",
    name: "Sulawesi",
    icon: "fa-water",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
  },
];

export default events;
