"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Leaf, User, Mail, Lock, ShieldCheck, ChevronRight, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const roles = [
  { id: 'farmer', name: 'Farmer', desc: 'Register herbs and cultivation', icon: Leaf },
  { id: 'laboratory', name: 'Laboratory', desc: 'Verify quality and test reports', icon: ShieldCheck },
  { id: 'manufacturer', name: 'Manufacturer', desc: 'Manage processing and batches', icon: ShieldCheck },
  { id: 'distributor', name: 'Distributor', desc: 'Handle logistics and delivery', icon: ShieldCheck },
  { id: 'consumer', name: 'Consumer', desc: 'Browse and track products', icon: User },
];

export default function Signup() {
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    password: '',
    role: 'consumer',
    license_number: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      await signup(formData);
      setSuccess(true);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        setError(detail.map((d: any) => d.msg).join(', '));
      } else {
        setError(detail || err.message || 'Signup failed. Please check your details and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Decoration */}
      <div className="hidden lg:flex flex-col w-1/2 p-12 bg-ayur-deep relative overflow-hidden justify-center items-center">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1543323336-bb7a09d0adbc?auto=format&fit=crop&q=80')] bg-cover opacity-20" />
        <div className="relative z-10 text-center">
          <div className="w-20 h-20 bg-ayur-light rounded-3xl mx-auto mb-8 flex items-center justify-center shadow-2xl animate-float">
            <Leaf className="w-10 h-10 text-ayur-deep" />
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Join the Ecosystem.</h2>
          <p className="text-ayur-mint/80 text-xl max-w-sm mx-auto">
            Secure your Ayurvedic supply chain with the power of modern technology.
          </p>
        </div>
      </div>

      {/* Right Form */}
      <div className="w-full lg:w-1/2 p-8 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="max-w-md w-full"
        >
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-3xl font-bold mb-2">Create an Account</h1>
            <p className="text-muted-foreground">Choose your role and start your journey.</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl mb-2 flex items-center gap-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="bg-ayur-light/10 border border-ayur-light/20 text-ayur-light text-sm p-4 rounded-xl mb-2 flex items-center gap-3">
              <CheckCircle className="w-4 h-4 shrink-0" />
              Account created! Redirecting to login...
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                 <User className="absolute left-4 top-4 w-5 h-5 text-muted-foreground group-focus-within:text-ayur-light transition-colors" />
                 <input 
                  type="text" 
                  placeholder="Full Name" 
                  className="w-full bg-card border-white/5 border px-12 py-4 rounded-xl focus:ring-2 focus:ring-ayur-light/30 outline-none transition-all shadow-sm"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                />
              </div>
              <div className="relative group">
                 <Mail className="absolute left-4 top-4 w-5 h-5 text-muted-foreground group-focus-within:text-ayur-light transition-colors" />
                 <input 
                  type="email" 
                  placeholder="Email Address" 
                  className="w-full bg-card border-white/5 border px-12 py-4 rounded-xl focus:ring-2 focus:ring-ayur-light/30 outline-none transition-all shadow-sm"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
              <div className="relative group">
                 <Lock className="absolute left-4 top-4 w-5 h-5 text-muted-foreground group-focus-within:text-ayur-light transition-colors" />
                 <input 
                  type="password" 
                  placeholder="Create Password" 
                  className="w-full bg-card border-white/5 border px-12 py-4 rounded-xl focus:ring-2 focus:ring-ayur-light/30 outline-none transition-all shadow-sm"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3 text-muted-foreground px-1">Select Your Role</label>
              <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto p-1 custom-scrollbar">
                {roles.map((r) => (
                  <div 
                    key={r.id}
                    onClick={() => setFormData({...formData, role: r.id})}
                    className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all border ${
                      formData.role === r.id ? 'bg-ayur-light p-5 border-ayur-light text-ayur-deep shadow-lg scale-[1.02]' : 'bg-card border-white/5 hover:border-ayur-light/50'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${formData.role === r.id ? 'bg-black/10' : 'bg-ayur-light/10 text-ayur-light'}`}>
                      <r.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold">{r.name}</p>
                      <p className={`text-xs ${formData.role === r.id ? 'text-ayur-deep/70' : 'text-muted-foreground'}`}>{r.desc}</p>
                    </div>
                    {formData.role === r.id && <ChevronRight className="ml-auto w-5 h-5" />}
                  </div>
                ))}
              </div>
            </div>

            {formData.role !== 'consumer' && formData.role !== 'farmer' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2 bg-ayur-honey/10 p-5 rounded-2xl border border-ayur-honey/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="w-4 h-4 text-ayur-honey" />
                  <label className="text-[10px] font-black uppercase tracking-widest text-ayur-honey">Institutional Verification</label>
                </div>
                <input 
                  type="text" 
                  placeholder="Official License Number (e.g. AYUR-LAB-88291)"
                  className="w-full bg-white/5 border border-ayur-honey/20 px-4 py-3 rounded-xl text-sm focus:ring-1 focus:ring-ayur-honey outline-none placeholder:text-ayur-honey/40"
                  required
                  value={formData.license_number}
                  onChange={(e) => setFormData({...formData, license_number: e.target.value})}
                />
                <p className="text-[9px] text-ayur-honey/60 leading-tight">
                  Your account will remain <span className="font-bold underline">Inactive</span> until an Admin verifies your physical certification.
                </p>
              </motion.div>
            )}

            <button 
              type="submit" 
              className="w-full bg-ayur-light text-ayur-deep py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.01] transition-all shadow-xl shadow-ayur-light/10 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-8 text-center text-muted-foreground">
            Already have an account? <Link href="/auth/login" className="text-ayur-light font-bold hover:underline">Login here</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
