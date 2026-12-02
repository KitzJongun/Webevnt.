// Daftar kota (kota administratif) di seluruh Indonesia, dikelompokkan per provinsi.
// Provinsi yang tidak memiliki kota (mis. Sulawesi Barat, Papua Barat) tidak disertakan.
export const provinces = [
  {
    name: "Aceh",
    cities: ["Banda Aceh", "Langsa", "Lhokseumawe", "Sabang", "Subulussalam"],
  },
  {
    name: "Sumatera Utara",
    cities: [
      "Binjai",
      "Gunungsitoli",
      "Medan",
      "Padangsidimpuan",
      "Pematangsiantar",
      "Sibolga",
      "Tanjungbalai",
      "Tebing Tinggi",
    ],
  },
  {
    name: "Sumatera Barat",
    cities: ["Bukittinggi", "Padang", "Padang Panjang", "Pariaman", "Payakumbuh", "Sawahlunto", "Solok"],
  },
  {
    name: "Riau",
    cities: ["Dumai", "Pekanbaru"],
  },
  {
    name: "Kepulauan Riau",
    cities: ["Batam", "Tanjungpinang"],
  },
  {
    name: "Jambi",
    cities: ["Jambi", "Sungai Penuh"],
  },
  {
    name: "Bengkulu",
    cities: ["Bengkulu"],
  },
  {
    name: "Sumatera Selatan",
    cities: ["Lubuklinggau", "Pagar Alam", "Palembang", "Prabumulih"],
  },
  {
    name: "Kepulauan Bangka Belitung",
    cities: ["Pangkalpinang"],
  },
  {
    name: "Lampung",
    cities: ["Bandar Lampung", "Metro"],
  },
  {
    name: "Banten",
    cities: ["Cilegon", "Serang", "Tangerang", "Tangerang Selatan"],
  },
  {
    name: "DKI Jakarta",
    cities: ["Jakarta"],
  },
  {
    name: "Jawa Barat",
    cities: ["Bandung", "Banjar", "Bekasi", "Bogor", "Cimahi", "Cirebon", "Depok", "Sukabumi", "Tasikmalaya"],
  },
  {
    name: "Jawa Tengah",
    cities: ["Magelang", "Pekalongan", "Salatiga", "Semarang", "Surakarta", "Tegal"],
  },
  {
    name: "DI Yogyakarta",
    cities: ["Yogyakarta"],
  },
  {
    name: "Jawa Timur",
    cities: ["Batu", "Blitar", "Kediri", "Madiun", "Malang", "Mojokerto", "Pasuruan", "Probolinggo", "Surabaya"],
  },
  {
    name: "Bali",
    cities: ["Denpasar"],
  },
  {
    name: "Nusa Tenggara Barat",
    cities: ["Bima", "Mataram"],
  },
  {
    name: "Nusa Tenggara Timur",
    cities: ["Kupang"],
  },
  {
    name: "Kalimantan Barat",
    cities: ["Pontianak", "Singkawang"],
  },
  {
    name: "Kalimantan Tengah",
    cities: ["Palangka Raya"],
  },
  {
    name: "Kalimantan Selatan",
    cities: ["Banjarbaru", "Banjarmasin"],
  },
  {
    name: "Kalimantan Timur",
    cities: ["Balikpapan", "Bontang", "Samarinda"],
  },
  {
    name: "Kalimantan Utara",
    cities: ["Tarakan"],
  },
  {
    name: "Sulawesi Utara",
    cities: ["Bitung", "Kotamobagu", "Manado", "Tomohon"],
  },
  {
    name: "Sulawesi Tengah",
    cities: ["Palu"],
  },
  {
    name: "Sulawesi Selatan",
    cities: ["Makassar", "Palopo", "Parepare"],
  },
  {
    name: "Sulawesi Tenggara",
    cities: ["Bau-Bau", "Kendari"],
  },
  {
    name: "Gorontalo",
    cities: ["Gorontalo"],
  },
  {
    name: "Maluku",
    cities: ["Ambon", "Tual"],
  },
  {
    name: "Maluku Utara",
    cities: ["Ternate", "Tidore Kepulauan"],
  },
  {
    name: "Papua",
    cities: ["Jayapura"],
  },
  {
    name: "Papua Barat Daya",
    cities: ["Sorong"],
  },
];

export const allCities = provinces.flatMap((province) =>
  province.cities.map((name) => ({ name, province: province.name }))
);

export const cityNames = allCities.map((city) => city.name);

export const totalCities = allCities.length;

export const isKnownCity = (name) => cityNames.includes(name);

export const cityProvince = (name) => allCities.find((city) => city.name === name)?.province ?? "";
