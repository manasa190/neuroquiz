import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const clearError = useCallback(() => setError(""), []);

  // Verify the token on mount and whenever authentication state changes.
  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        if (token) {
          const { data } = await api.get("/api/auth/me");
          if (active) setUser(data.user);
        } else {
          if (active) setUser(null);
        }
      } catch (err) {
        if (err?.response?.status === 401) {
          localStorage.removeItem("token");
          if (active) {
            setToken(null);
            setUser(null);
          }
        } else if (active) {
          setError("Could not verify your session. Check your connection and try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAuthResponse = useCallback(({ token: jwt, user }) => {
    localStorage.setItem("token", jwt);
    setToken(jwt);
    setUser(user);
    setError("");
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/api/auth/login", { email, password });
      handleAuthResponse(data);
    } catch (err) {
      const msg = err?.response?.data?.message || "Login failed";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [handleAuthResponse]);

  const register = useCallback(async ({ name, gender, email, password }) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/api/auth/register", { name, gender, email, password });
      handleAuthResponse(data);
    } catch (err) {
      const msg = err?.response?.data?.message || "Registration failed";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [handleAuthResponse]);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setError("");
  }, []);

  // NOTE: no global `loading` toggle here, otherwise ProtectedRoute would
  // unmount the page (and lose form state) while the profile is saving.
  const updateProfile = useCallback(async (fields) => {
    setError("");
    try {
      const { data } = await api.put("/api/user/profile", fields);
      setUser(data.user);
      return data.user;
    } catch (err) {
      const msg = err?.response?.data?.message || "Update failed";
      setError(msg);
      throw err;
    }
  }, []);

  const value = useMemo(() => ({
    token,
    user,
    loading,
    error,
    clearError,
    login,
    register,
    logout,
    updateProfile,
  }), [token, user, loading, error, clearError, login, register, logout, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
