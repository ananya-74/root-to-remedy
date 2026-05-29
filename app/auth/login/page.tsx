"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Leaf, Mail, Lock, ChevronRight, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const fd = new URLSearchParams();
    fd.append('username', email); // FastAPI OAuth2 expects 'username' instead of 'email'
    fd.append('password', password);
    try {
      await login(fd);
    } catch (err: any) {
      if (err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED') {
        setError('Cannot connect to server. Make sure the backend is running on port 8000.');
      } else {
        const detail = err.response?.data?.detail;
        setError(detail || 'Invalid credentials. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Decoration */}
      <div className="hidden lg:flex flex-col w-1/2 p-12 bg-ayur-deep/80 relative overflow-hidden justify-center items-center">
        <div className="absolute inset-0 grayscale opacity-30 bg-[url('https://images.unsplash.com/photo-1615485290382-441e4d0c9cb5?auto=format&fit=crop&q=80')] bg-cover" />
        <div className="relative z-10 text-center">
          <div className="w-16 h-16 bg-ayur-light rounded-2xl mx-auto mb-8 flex items-center justify-center shadow-lg">
            <Leaf className="w-8 h-8 text-ayur-deep" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4 italic">Pure. Verified. Immutable.</h2>
          <p className="text-ayur-mint/60 text-lg">Reconnecting ancient wisdom with cutting-edge trust.</p>
        </div>
      </div>

      {/* Right Form */}
      <div className="w-full lg:w-1/2 p-8 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full glass p-10 rounded-[2rem] shadow-2xl border-white/10"
        >
          <div className="mb-10 text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-8">
              <Leaf className="text-ayur-light w-5 h-5" />
              <span className="font-bold text-xl tracking-tight">Root to Remedy</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
            <p className="text-muted-foreground">Access your traceability dashboard.</p>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-4 rounded-xl mb-6 flex items-center gap-3">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                 <Mail className="absolute left-4 top-4 w-5 h-5 text-muted-foreground group-focus-within:text-ayur-light transition-colors" />
                 <input 
                  type="email" 
                  placeholder="Email Address" 
                  className="w-full bg-background border px-12 py-4 rounded-xl focus:ring-2 focus:ring-ayur-light/30 outline-none transition-all"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative group">
                 <Lock className="absolute left-4 top-4 w-5 h-5 text-muted-foreground group-focus-within:text-ayur-light transition-colors" />
                 <input 
                  type="password" 
                  placeholder="Password" 
                  className="w-full bg-background border px-12 py-4 rounded-xl focus:ring-2 focus:ring-ayur-light/30 outline-none transition-all"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs px-1">
              <label className="flex items-center gap-2 cursor-pointer text-muted-foreground hover:text-foreground">
                <input type="checkbox" className="w-4 h-4 rounded border-white/10" />
                Remember me
              </label>
              <a href="#" className="text-ayur-light font-semibold hover:underline">Forgot Password?</a>
            </div>

            <button 
              type="submit" 
              className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-ayur-light hover:text-ayur-deep transition-all shadow-xl disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Sign In'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </form>

          <p className="mt-8 text-center text-muted-foreground text-sm">
            Don't have an account? <Link href="/auth/signup" className="text-ayur-light font-bold hover:underline">Create one</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
