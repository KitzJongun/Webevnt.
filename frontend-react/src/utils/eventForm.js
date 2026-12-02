// Satu sumber aturan untuk form Buat Event dan Edit Event admin.
export const EVENT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const EVENT_IMAGE_MAX_BYTES = 4 * 1024 * 1024;

export const EVENT_LIMITS = {
  title: 150,
  description: 5000,
  category: 50,
  location: 180,
  venue: 180,
  organizer: 120,
  image_url: 2048,
  price: 999999999,
  quota: 100000,
};

export const createEmptyEventForm = () => ({
  title: "",
  category: "",
  location: "",
  venue: "",
  organizer: "",
  event_date: "",
  price: "",
  quota: 100,
  image_url: "",
  description: "",
  is_featured: false,
});

const toLocalInput = (iso) => {
  const date = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const eventToForm = (event) => ({
  title: event.title ?? "",
  category: event.category ?? "",
  location: event.location ?? "",
  venue: event.venue ?? "",
  organizer: event.organizer ?? "",
  event_date: event.event_date ? toLocalInput(event.event_date) : "",
  price: event.price ?? "",
  quota: event.quota ?? 100,
  image_url: event.image_url ?? "",
  description: event.description ?? "",
  is_featured: Boolean(event.is_featured),
});

export const validateEventForm = (form, imageFile) => {
  const title = String(form.title).trim();
  const description = String(form.description).trim();
  const category = String(form.category).trim();
  const location = String(form.location).trim();
  const venue = String(form.venue ?? "").trim();
  const organizer = String(form.organizer).trim();
  const eventDate = String(form.event_date).trim();
  const imageUrl = String(form.image_url).trim();

  if (!title) return "Judul event wajib diisi.";
  if (title.length > EVENT_LIMITS.title) return `Judul event maksimal ${EVENT_LIMITS.title} karakter.`;

  if (!category) return "Kategori wajib diisi.";
  if (category.length > EVENT_LIMITS.category) return `Kategori maksimal ${EVENT_LIMITS.category} karakter.`;

  if (!organizer) return "Penyelenggara wajib diisi.";
  if (organizer.length > EVENT_LIMITS.organizer) return `Penyelenggara maksimal ${EVENT_LIMITS.organizer} karakter.`;

  if (!location) return "Kota penyelenggaraan wajib dipilih.";
  if (location.length > EVENT_LIMITS.location) return `Nama kota maksimal ${EVENT_LIMITS.location} karakter.`;
  if (venue.length > EVENT_LIMITS.venue) return `Lokasi detail maksimal ${EVENT_LIMITS.venue} karakter.`;

  if (!eventDate) return "Tanggal event wajib diisi.";
  if (Number.isNaN(new Date(eventDate).getTime())) return "Format tanggal event tidak valid.";

  const price = Number(form.price);
  if (String(form.price).trim() === "") return "Harga tiket wajib diisi.";
  if (Number.isNaN(price)) return "Harga tiket harus berupa angka.";
  if (price < 0) return "Harga tiket tidak boleh negatif.";
  if (price > EVENT_LIMITS.price) return "Harga tiket terlalu besar.";

  const quota = Number(form.quota);
  if (String(form.quota).trim() === "") return "Kuota wajib diisi.";
  if (!Number.isInteger(quota)) return "Kuota tiket harus berupa bilangan bulat.";
  if (quota < 1) return "Kuota minimal 1 tiket.";
  if (quota > EVENT_LIMITS.quota) return `Kuota maksimal ${EVENT_LIMITS.quota} tiket.`;

  if (!description) return "Deskripsi event wajib diisi.";
  if (description.length > EVENT_LIMITS.description) {
    return `Deskripsi maksimal ${EVENT_LIMITS.description} karakter.`;
  }

  if (imageFile) {
    if (!EVENT_IMAGE_TYPES.includes(imageFile.type)) {
      return "Format gambar harus JPG, JPEG, PNG, atau WEBP.";
    }
    if (imageFile.size > EVENT_IMAGE_MAX_BYTES) {
      return "Ukuran gambar maksimal 4 MB.";
    }
  } else if (!imageUrl) {
    return "Upload file gambar atau isi URL gambar event.";
  } else if (imageUrl.length > EVENT_LIMITS.image_url) {
    return "URL gambar terlalu panjang.";
  }

  return "";
};
