import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

export default function ServiceHealthBadge() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const check = useCallback(async () => {
    try {
      const res = await api.get("/health", { timeout: 5000 });
      setHealth(res.data);
    } catch {
      setHealth({ ok: false, services: { database: "down", java: "down" } });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    check();
    const id = window.setInterval(check, 30000);
    return () => window.clearInterval(id);
  }, [check]);

  const javaUp = health?.services?.java === "up";
  const dbUp = health?.services?.database === "up";
  const allUp = javaUp && dbUp;

  const label = loading ? "Cek layanan" : allUp ? "Layanan OK" : !dbUp ? "DB OFF" : "QR OFF";
  const tone = loading
    ? "border-ink/20 text-ink/40"
    : allUp
      ? "border-moss/30 text-moss"
      : "border-brick/30 text-brick";
  const dot = loading ? "bg-ink/30" : allUp ? "bg-moss" : "bg-brick";
  const title = loading
    ? "Memeriksa layanan..."
    : allUp
      ? "Java QR Service dan database aktif."
      : !dbUp
        ? "Database tidak dapat dihubungi."
        : "Java QR Service (port 8081) tidak aktif. Jalankan start-dev.bat atau install-java-autostart.ps1.";

  return (
    <button
      type="button"
      onClick={check}
      title={title}
      aria-live="polite"
      className={`hidden items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition hover:bg-cream sm:inline-flex ${tone}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </button>
  );
}
