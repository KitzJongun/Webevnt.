// Daftar acuan kategori event. Form admin tetap boleh mengetik kategori baru;
// daftar ini dipakai sebagai saran dan untuk chip kategori di Home/Footer.
export const categories = [
  { id: "musik", name: "Musik", icon: "fa-guitar" },
  { id: "pameran", name: "Pameran", icon: "fa-palette" },
  { id: "teater", name: "Teater", icon: "fa-masks-theater" },
  { id: "olahraga", name: "Olahraga", icon: "fa-futbol" },
  { id: "wisata", name: "Wisata", icon: "fa-compass" },
  { id: "talkshow", name: "Talkshow", icon: "fa-microphone-lines" },
  { id: "workshop", name: "Workshop", icon: "fa-screwdriver-wrench" },
  { id: "kompetisi", name: "Kompetisi", icon: "fa-trophy" },
  { id: "seni", name: "Seni", icon: "fa-paintbrush" },
  { id: "budaya", name: "Budaya", icon: "fa-landmark" },
  { id: "teknologi", name: "Teknologi", icon: "fa-microchip" },
  { id: "bisnis", name: "Bisnis", icon: "fa-briefcase" },
  { id: "hiburan", name: "Hiburan", icon: "fa-star" },
];

export const categoryNames = categories.map((category) => category.name);
