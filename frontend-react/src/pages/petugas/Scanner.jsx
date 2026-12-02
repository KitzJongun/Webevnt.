import { useCallback, useEffect, useRef, useState } from "react";
import { Scanner as QrScanner } from "@yudiel/react-qr-scanner";
import { toast } from "react-hot-toast";
import api from "../../services/api";

export default function Scanner() {
  const [stats, setStats] = useState(null);
  const [result, setResult] = useState(null);
  const [manual, setManual] = useState("");
  const [processing, setProcessing] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [cameraError, setCameraError] = useState("");
  const [secureContext] = useState(() => (typeof window !== "undefined" ? window.isSecureContext : true));
  const fileInputRef = useRef(null);
  const lastScanRef = useRef(0);

  const loadStats = async () => {
    try {
      const res = await api.get("/petugas/stats");
      setStats(res.data.data ?? res.data);
    } catch {}
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleToken = useCallback(async (token) => {
    if (processing) return;
    const now = Date.now();
    if (now - lastScanRef.current < 1500) return;
    lastScanRef.current = now;
    setProcessing(true);
    try {
      const res = await api.post("/petugas/checkin", { qr_token: token });
      const data = res.data.data ?? res.data;
      setResult({ ok: true, message: res.data.message || "Check-in berhasil.", data });
      toast.success(res.data.message || "Check-in berhasil.");
      loadStats();
    } catch (err) {
      const payload = err?.response?.data;
      let message = payload?.message || "Gagal check-in.";
      if (err?.response?.status === 401) {
        message = "Sesi petugas habis. Silakan login ulang.";
      }
      setResult({
        ok: false,
        message,
        data: payload?.data || null,
        code: payload?.code,
      });
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  }, [processing]);

  const onScan = useCallback((detected) => {
    if (!detected || detected.length === 0) return;
    const text = detected[0]?.rawValue;
    if (text) handleToken(text);
  }, [handleToken]);

  const onError = useCallback((err) => {
    const name = err?.name || "";
    let msg = "Kamera tidak dapat dibuka.";
    if (!secureContext) {
      msg = "Kamera membutuhkan koneksi aman (HTTPS/localhost). Gunakan input manual atau akses lewat HTTPS.";
    } else if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      msg = "Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser/perangkat.";
    } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      msg = "Tidak ada kamera yang terdeteksi pada perangkat.";
    } else if (name === "NotReadableError" || name === "TrackStartError") {
      msg = "Kamera sedang dipakai aplikasi lain. Tutup aplikasi lain lalu coba lagi.";
    } else if (name === "OverconstrainedError") {
      msg = "Kamera belakang tidak tersedia. Coba kamera lain.";
    }
    setCameraError(msg);
    setCameraOn(false);
  }, [secureContext]);

  const submitManual = (e) => {
    e.preventDefault();
    if (!manual.trim()) return;
    handleToken(manual.trim());
    setManual("");
  };

  const scanImage = async (file) => {
    if (!file || processing) return;
    setProcessing(true);
    setResult(null);
    try {
      // Kecilkan gambar di browser agar upload & decode lebih cepat/stabil.
      const base64 = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const MAX = 1600;
          let { width, height } = img;
          if (width > MAX || height > MAX) {
            if (width >= height) {
              height = Math.round((height * MAX) / width);
              width = MAX;
            } else {
              width = Math.round((width * MAX) / height);
              height = MAX;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas tidak tersedia."));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        img.onerror = () => reject(new Error("Gagal membaca gambar."));
        img.src = URL.createObjectURL(file);
      });

      const res = await api.post("/qr/decode", { image: base64 }, { timeout: 60000 });
      const content = res.data?.data?.content;
      if (content) {
        setProcessing(false);
        await handleToken(content);
      } else {
        toast.error("QR tidak terdeteksi pada gambar.");
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.error("Sesi petugas habis. Silakan login ulang.");
      } else {
        toast.error(err?.response?.data?.message || "Gagal membaca QR dari foto.");
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <h1 className="font-display text-2xl font-black mb-4 sm:text-3xl">Scanner Check-in</h1>

      {stats && (
        <div className="grid grid-cols-3 gap-2 mb-4 sm:gap-3">
          <div className="border border-ink/20 bg-cream p-2 sm:p-3">
            <div className="text-[10px] font-mono uppercase text-ink/50 sm:text-xs">Check-in Hari Ini</div>
            <div className="font-display text-xl font-black sm:text-2xl">{stats.checkin_hari_ini ?? 0}</div>
          </div>
          <div className="border border-ink/20 bg-cream p-2 sm:p-3">
            <div className="text-[10px] font-mono uppercase text-ink/50 sm:text-xs">Oleh Saya</div>
            <div className="font-display text-xl font-black sm:text-2xl">{stats.checkin_oleh_saya ?? 0}</div>
          </div>
          <div className="border border-ink/20 bg-cream p-2 sm:p-3">
            <div className="text-[10px] font-mono uppercase text-ink/50 sm:text-xs">Total Tamu</div>
            <div className="font-display text-xl font-black sm:text-2xl">{stats.total_tamu ?? 0}</div>
          </div>
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setCameraOn((v) => !v)}
          className="bg-ink text-paper px-4 py-2 font-mono text-sm uppercase hover:bg-brick"
        >
          {cameraOn ? "Tutup Kamera" : "Buka Kamera"}
        </button>
      </div>

      {cameraError && <p className="text-center text-sm text-brick mb-2">{cameraError}</p>}

      {!secureContext && (
        <div className="mb-3 p-3 border border-brick/40 bg-brick/10 text-sm text-brick rounded">
          Kamera membutuhkan koneksi aman (HTTPS/localhost). Pada akses LAN (HTTP) gunakan tombol
          "Scan dari Foto" atau input manual.
        </div>
      )}

      {cameraOn && secureContext && (
        <div className="w-full max-w-sm mx-auto border-2 border-ink bg-black/5 overflow-hidden rounded">
          <QrScanner
            onScan={onScan}
            onError={onError}
            constraints={{ facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }}
            styles={{ container: { width: "100%" }, video: { width: "100%" } }}
            scanDelay={500}
          />
        </div>
      )}

      <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="bg-paper border border-ink/30 text-ink px-4 py-2 font-mono text-sm uppercase hover:border-brick hover:text-brick"
        >
          Scan dari Foto
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) {
              toast.error("Tidak ada foto yang dipilih.");
            } else {
              scanImage(file);
            }
            e.target.value = "";
          }}
        />
      </div>

      {processing && (
        <p className="text-center text-sm font-mono text-ink/60 mt-2">Memproses scan…</p>
      )}

      {result && (
        <div className={`mt-4 p-4 border-2 pop-in ${result.ok ? "bg-moss text-paper border-moss" : "bg-brick text-paper border-brick"}`}>
          <div className="font-display text-xl font-black sm:text-2xl">{result.ok ? "HIJAU — Berhasil" : "MERAH — Gagal"}</div>
          <p className="font-serif mt-1 text-sm sm:text-base">{result.message}</p>
          {result.data && (
            <div className="mt-2 text-xs font-mono sm:text-sm">
              {result.data.name && <div>Nama: {result.data.name}</div>}
              {result.data.ticket_code && <div>Kode: {result.data.ticket_code}</div>}
              {result.data.event_name && <div>Event: {result.data.event_name}</div>}
              {result.data.checked_in_at_label && <div>Check-in: {result.data.checked_in_at_label}</div>}
              {result.data.checked_in_at && !result.data.checked_in_at_label && <div>Check-in: {result.data.checked_in_at}</div>}
            </div>
          )}
        </div>
      )}

      <form onSubmit={submitManual} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={manual}
          onChange={(e) => setManual(e.target.value)}
          placeholder="Token / kode tiket manual"
          className="flex-1 border border-ink/30 bg-paper px-3 py-2 font-mono text-sm"
        />
        <button type="submit" className="bg-ink text-paper px-4 py-2 font-mono text-sm uppercase hover:bg-brick">
          Check-in Manual
        </button>
      </form>
      <p className="text-xs font-mono text-ink/50 mt-2">
        Penyelamat saat kamera tidak tersedia: pakai "Scan dari Foto" atau ketik token/kode tiket di atas.
      </p>
    </div>
  );
}