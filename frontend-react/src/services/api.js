import axios from "axios";

// Default ke host yang sama dengan frontend agar bisa diakses dari perangkat lain
// di jaringan lokal (LAN) maupun lewat port forwarding/dev tunnel.
// Override dengan VITE_API_URL bila backend berada di host/port lain.
function resolveDefaultApiUrl() {
  const { protocol, hostname } = window.location;

  // VS Code dev tunnels: host berbentuk "<id>-<port>.<region>.devtunnels.ms"
  const tunnelMatch = hostname.match(/^(.+)-(\d+)\.(.+devtunnels\.ms)$/);
  if (tunnelMatch) {
    const prefix = tunnelMatch[1];
    const domain = tunnelMatch[3];
    return `${protocol}//${prefix}-8000.${domain}/api`;
  }

  return `${protocol}//${hostname}:8000/api`;
}

const baseURL = (import.meta.env.VITE_API_URL || resolveDefaultApiUrl()).replace(/\/+$/, "");

const api = axios.create({
  baseURL,
  headers: { Accept: "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const token = localStorage.getItem("token");
    const sentToken = err.config?.headers?.Authorization;

    // Jangan hapus sesi baru karena respons 401 dari request yang memakai token lama.
    if (err.response?.status === 401 && token && sentToken === `Bearer ${token}`) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!location.pathname.startsWith("/admin") && !location.pathname.startsWith("/petugas")) {
        window.location.href = "/";
      }
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e, fallback = "Terjadi kesalahan. Coba lagi.") => {
  if (e?.response?.data?.message) return e.response.data.message;
  if (e?.code === "ERR_NETWORK" || !e?.response) {
    return "Tidak dapat terhubung ke server. Pastikan backend Laravel berjalan.";
  }
  return fallback;
};

export default api;
