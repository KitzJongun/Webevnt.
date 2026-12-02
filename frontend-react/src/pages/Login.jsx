import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../auth.jsx";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("signin"); // signin | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signin") {
        const u = await login(email, password);
        toast.success("Login berhasil.");
        if (u.role === "admin") navigate("/admin");
        else if (u.role === "petugas") navigate("/petugas");
        else navigate("/");
      } else {
        const u = await register({ name, email, password, password_confirmation: passwordConfirmation });
        toast.success("Pendaftaran berhasil.");
        navigate("/");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto">
      <div className="flex gap-2 mb-4 border-b border-ink/20">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`px-4 py-2 font-mono text-sm uppercase tracking-wider ${mode === "signin" ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"}`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`px-4 py-2 font-mono text-sm uppercase tracking-wider ${mode === "signup" ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"}`}
        >
          Daftar
        </button>
      </div>
      <h1 className="font-display text-3xl font-black mb-4">
        {mode === "signin" ? "Masuk" : "Daftar Akun"}
      </h1>
      <form onSubmit={submit} className="space-y-3">
        {mode === "signup" && (
          <div>
            <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Nama Lengkap</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" />
          </div>
        )}
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Password</label>
          <div className="relative">
            <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full border border-ink/30 bg-paper px-3 py-2 pr-10 font-serif" />
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-ink/60 hover:text-ink" aria-label="Tampilkan password">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {mode === "signup" && (
          <div>
            <label className="block text-xs font-mono uppercase text-ink/60 mb-1">Konfirmasi Password</label>
            <input type="password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} required className="w-full border border-ink/30 bg-paper px-3 py-2 font-serif" />
          </div>
        )}
        <button disabled={loading} className="w-full bg-ink text-paper py-2 font-mono text-sm uppercase tracking-wider hover:bg-brick disabled:opacity-50">
          {loading ? "Memproses..." : mode === "signin" ? "Masuk" : "Daftar"}
        </button>
      </form>
      <p className="text-xs font-mono text-ink/50 mt-4">
        Akun demo:<br />
        admin@eventku.test / admin123<br />
        petugas@eventku.test / petugas123
      </p>
    </div>
  );
}