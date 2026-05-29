"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from './api';

interface AuthContextType {
  user: any;
  loading: boolean;
  login: (formData: URLSearchParams) => Promise<void>;
  logout: () => void;
  signup: (userData: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data);
        } catch (err) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (formData: URLSearchParams) => {
    try {
      const res = await authAPI.login(formData);
      const { access_token } = res.data;
      localStorage.setItem('token', access_token);
      
      const userRes = await authAPI.getMe();
      if (userRes.data) {
        setUser(userRes.data);
        router.push('/dashboard');
      } else {
        throw new Error("Failed to fetch user data after login");
      }
    } catch (err) {
      localStorage.removeItem('token');
      throw err;
    }
  };

  const signup = async (userData: any) => {
    await authAPI.signup(userData);
    router.push('/auth/login');
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
