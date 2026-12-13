import axios from "axios";
import type { AxiosInstance } from "axios";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// Create an interface for the user object
interface User {
  _id: string;
  name: string;
  email: string;
  plan: string;
  analysisCount?: number;
}

// Create an interface for the app context
interface AppContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  api: AxiosInstance;
  login: (
    email: string,
    password: string,
  ) => Promise<{
    success: boolean;
    message?: string;
  }>;
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<{
    success: boolean;
    message?: string;
  }>;
  logout: () => void;
  updateName: (name: string) => Promise<{ success: boolean; message?: string }>;
}

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001";

// Create the app context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Create the app provider
export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token"),
  );
  const [loading, setLoading] = useState(true);

  // Create an axios instance with the baseURL set to the BACKEND_URL
  const api = axios.create({
    baseURL: BACKEND_URL,
  });

  // Add a request interceptor that automatically attaches the JWT token to every API request.
  api.interceptors.request.use((config) => {
    // Checks if a saved JWT token exists in the browser's localStorage
    const token = localStorage.getItem("token");

    // If a token exists, it prepends the "Bearer" string to it
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Finally, it returns the modified configuration object
    return config;
  });

  // ----------------------------------------------
  //   LOAD USER
  // ----------------------------------------------
  // This function attempts to load the user's profile data from the backend.
  const loadUser = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/api/auth/user");
      if (data.success) {
        setUser(data.user);
      }
    } catch {
      localStorage.removeItem("token");
      setToken(null);
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----------------------------------------------
  //   LOGIN
  // ----------------------------------------------
  // This function handles the user login process by sending credentials to the backend.
  const login = async (email: string, password: string) => {
    try {
      const res = await axios.post(`${BACKEND_URL}/api/auth/login`, {
        email,
        password,
      });
      if (res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem("token", res.data.token);
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      setLoading(false);
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      return {
        success: false,
        message: message || "Login failed",
      };
    }
  };

  // ----------------------------------------------
  //   REGISTER
  // ----------------------------------------------
  // This function handles the user registration process by sending the user's details to the backend.
  const register = async (name: string, email: string, password: string) => {
    try {
      const res = await axios.post(`${BACKEND_URL}/api/auth/register`, {
        name,
        email,
        password,
      });
      if (res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem("token", res.data.token);
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      setLoading(false);
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      return {
        success: false,
        message: message || "Registration failed",
      };
    }
  };

  // ----------------------------------------------
  //   LOGOUT
  // ----------------------------------------------
  // This function handles the user logout process by removing the token from the localStorage.
  const logout = async () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
  };

  const updateName = async (name: string) => {
    try {
      const res = await api.put("/api/auth/profile", { name });
      if (res.data.success) {
        setUser(res.data.user);
        return { success: true };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      return {
        success: false,
        message: message || "Failed to update name",
      };
    }
  };

  const value = { user, token, loading, api, login, register, logout, updateName };

  return <AppContext.Provider value={value}> {children} </AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
