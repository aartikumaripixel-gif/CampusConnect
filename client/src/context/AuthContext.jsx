import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, {
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  setOnUnauthorized,
} from '../api/axios';
import {
  getCurrentUserRequest,
  loginAdminRequest,
  loginUserRequest,
  registerStudentRequest,
  updateProfileRequest,
} from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    api.defaults.headers.common.Authorization = `Bearer ${nextToken}`;
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    delete api.defaults.headers.common.Authorization;
    setToken(null);
    setUser(null);
  }, []);

  // Register global 401 handler so expired/invalid tokens log the user out cleanly
  useEffect(() => {
    setOnUnauthorized(() => {
      logout();
    });
    return () => setOnUnauthorized(null);
  }, [logout]);

  // Verify persisted token with /api/auth/me on initial mount
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!storedToken) {
        if (isMounted) setLoading(false);
        return;
      }

      api.defaults.headers.common.Authorization = `Bearer ${storedToken}`;
      try {
        const data = await getCurrentUserRequest();
        if (isMounted && data?.user) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
          setUser(data.user);
          setToken(storedToken);
        }
      } catch {
        if (isMounted) {
          logout();
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [logout]);

  const registerStudent = async (formData) => {
    const data = await registerStudentRequest(formData);
    persistSession(data.token, data.user);
    return data.user;
  };

  const loginStudent = async (credentials) => {
    const data = await loginUserRequest(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const loginAdmin = async (credentials) => {
    const data = await loginAdminRequest(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const updateProfile = async (profileData) => {
    const data = await updateProfileRequest(profileData);
    if (data?.user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      setUser(data.user);
    }
    return data.user;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    registerStudent,
    loginStudent,
    loginAdmin,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
};
