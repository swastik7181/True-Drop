import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loginUser, registerUser, fetchMe } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    const token = localStorage.getItem('truedrop_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetchMe();
      setUser(res.data.user);
      connectSocket(token);
    } catch (err) {
      localStorage.removeItem('truedrop_token');
      localStorage.removeItem('truedrop_user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
    return () => disconnectSocket();
  }, [bootstrap]);

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    localStorage.setItem('truedrop_token', res.data.token);
    localStorage.setItem('truedrop_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    connectSocket(res.data.token);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await registerUser(payload);
    localStorage.setItem('truedrop_token', res.data.token);
    localStorage.setItem('truedrop_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    connectSocket(res.data.token);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('truedrop_token');
    localStorage.removeItem('truedrop_user');
    disconnectSocket();
    setUser(null);
  };

  const updateLocalUser = (patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem('truedrop_user', JSON.stringify(next));
      return next;
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateLocalUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
