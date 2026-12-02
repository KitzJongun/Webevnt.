import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "./services/api";

const AuthContext = createContext(null);

function saveSession(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (!localStorage.getItem("token")) return null;

    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const logout = useCallback(() => {
    // Bersihkan sesi segera agar UI tidak "nyangkut" menunggu request.
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    // Panggil endpoint logout di background (fire-and-forget).
    api.post("/auth/logout").catch(() => {});
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let cancelled = false;

    api
      .get("/auth/me")
      .then((res) => {
        if (cancelled || localStorage.getItem("token") !== token) return;
        const currentUser = res.data.data.user;
        setUser(currentUser);
        localStorage.setItem("user", JSON.stringify(currentUser));
      })
      .catch(() => {
        if (cancelled || localStorage.getItem("token") !== token) return;
        logout();
      });

    return () => {
      cancelled = true;
    };
  }, [logout]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    saveSession(res.data.data);
    setUser(res.data.data.user);
    return res.data.data.user;
  };

  const register = async ({ name, email, password, password_confirmation }) => {
    const res = await api.post("/auth/register", { name, email, password, password_confirmation });
    saveSession(res.data.data);
    setUser(res.data.data.user);
    return res.data.data.user;
  };

  const updateUser = useCallback((nextUser) => {
    setUser((current) => {
      if (!current) return current;
      const merged = { ...current, ...nextUser };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
