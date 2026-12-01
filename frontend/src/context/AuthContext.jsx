import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { clearStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getMe();
      const resolvedUser = res?.user || res;
      if (resolvedUser && (resolvedUser.username || resolvedUser.role || resolvedUser.id)) {
        setUser(resolvedUser);
      } else {
        setUser(null);
      }
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (credentials) => {
    const res = await api.login(credentials);
    const resolvedUser = res?.user || { username: credentials.username, role: 'editor' };
    setUser(resolvedUser);
    return resolvedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const syncUser = useCallback((nextUser) => {
    if (nextUser) {
      setUser((prev) => ({ ...(prev || {}), ...nextUser }));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        logout,
        syncUser,
        refreshAuth: checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải được dùng bên trong AuthProvider');
  }
  return ctx;
}

export default AuthContext;
