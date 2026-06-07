import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { api } from "../../lib/api.js";

const TOKEN_KEY = "teachmateph_token";
const TEACHER_KEY = "teachmateph_teacher";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [teacher, setTeacher] = useState(() => {
    const savedTeacher = localStorage.getItem(TEACHER_KEY);
    return savedTeacher ? JSON.parse(savedTeacher) : null;
  });

  const saveSession = useCallback(({ teacher: nextTeacher, token: nextToken }) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(TEACHER_KEY, JSON.stringify(nextTeacher));
    setToken(nextToken);
    setTeacher(nextTeacher);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TEACHER_KEY);
    setToken(null);
    setTeacher(null);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const response = await api.post("/auth/login", credentials);
      saveSession(response.data.data);
      return response.data.data;
    },
    [saveSession]
  );

  const register = useCallback(
    async (details) => {
      const response = await api.post("/auth/register", details);
      saveSession(response.data.data);
      return response.data.data;
    },
    [saveSession]
  );

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem(TOKEN_KEY)) {
        await api.post("/auth/logout");
      }
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({ isAuthenticated: Boolean(token), teacher, login, register, logout }),
    [login, logout, register, teacher, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
