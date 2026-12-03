import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as authService from '../services/authService';
import { getToken, setToken, clearToken, onUnauthorized } from '../services/api';
import { ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [sessionError, setSessionError] = useState(null);

  const sessionRequest = useRef(0);
  const loadSession = useCallback(async () => {
    const request = ++sessionRequest.current;
    setInitializing(true);
    setSessionError(null);
    const token = getToken();
    if (!token) {
      setInitializing(false);
      return;
    }
    try {
      const res = await authService.me();
      if (request !== sessionRequest.current || getToken() !== token) return;
      if (res.data?.role !== ROLES.SUPER_ADMIN) { clearToken(); setUser(null); return; }
      setUser(res.data);
    } catch (err) {
      if (request !== sessionRequest.current) return;
      setUser(null);
      if (err.status === 401 || err.status === 403) clearToken();
      else if (getToken() === token) setSessionError(err.message || "Unable to restore session");
    } finally {
      if (request === sessionRequest.current) setInitializing(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
    return () => { sessionRequest.current++; };
  }, [loadSession]);

  useEffect(() => onUnauthorized(() => setUser(null)), []);

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    try {
      const res = await authService.login(email, password);
      if(res.data.user.role!==ROLES.SUPER_ADMIN) throw new Error('Administrator access required. Use the public website for business accounts.');
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setSessionError(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await authService.me();
    if(res.data.role!==ROLES.SUPER_ADMIN){clearToken();setUser(null);return;} setUser(res.data);
    return res.data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      initializing,
      authError,
      sessionError,
      retrySession: loadSession,
      isAuthenticated: Boolean(user),
      isSuperAdmin: user?.role === ROLES.SUPER_ADMIN,
      isBusinessAdmin: user?.role === ROLES.BUSINESS_ADMIN,
      login,
      logout,
      refreshUser,
    }),
    [user, initializing, authError, sessionError, loadSession, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
