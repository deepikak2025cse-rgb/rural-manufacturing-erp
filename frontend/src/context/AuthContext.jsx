
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("ruralERPUser")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () => sessionStorage.getItem("ruralERPToken") || ""
  );

  const saveSession = (newToken, newUser) => {
    sessionStorage.setItem("ruralERPToken", newToken);
    sessionStorage.setItem("ruralERPUser", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  };

  const login = async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.token) {
      throw new Error(result.message || "Login failed.");
    }

    saveSession(result.token, result.user);

    return result.user;
  };

  const register = async (name, email, password) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.token) {
      throw new Error(result.message || "Registration failed.");
    }

    saveSession(result.token, result.user);

    return result.user;
  };

  const logout = () => {
    sessionStorage.removeItem("ruralERPToken");
    sessionStorage.removeItem("ruralERPUser");

    setToken("");
    setUser(null);
  };

  const authFetch = async (url, options = {}) => {
    const currentToken = sessionStorage.getItem("ruralERPToken");

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${currentToken}`,
      },
    });

    return response;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

