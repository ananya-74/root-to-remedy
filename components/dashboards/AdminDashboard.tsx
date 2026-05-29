"use client";

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Users, ShieldCheck, Database, Zap, Activity, BarChart3, AlertTriangle, CheckCircle } from 'lucide-react';
import SharedBlockchainVisibility from '@/components/dashboards/SharedBlockchainVisibility';

export default function AdminDashboard({ user }: any) {
  const [stats, setStats] = useState<any>(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [statsRes, pendingRes, anomaliesRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users/pending'),
        api.get('/admin/anomalies')
      ]);
      setStats(statsRes.data);
      setPendingUsers(pendingRes.data);
      setAnomalies(anomaliesRes.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleVerifyUser = async (userId: number) => {
    try {
      await api.post(`/admin/users/${userId}/verify`);
      fetchData();
    } catch (err) { alert('Verification failed.'); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Users', value: stats?.users || 0, icon: Users, color: 'text-blue-400' },
          { label: 'Pending Certification', value: stats?.pending_verifications || 0, icon: ShieldCheck, color: 'text-ayur-honey' },
          { label: 'Batches Created', value: stats?.batches || 0, icon: Database, color: 'text-ayur-light' },
          { label: 'Blockchain TXNS', value: stats?.transactions || 0, icon: Zap, color: 'text-white' }
        ].map((stat, i) => (
          <div key={i} className="glass p-6 rounded-3xl border-white/5 flex flex-col justify-between h-40 group hover:border-white/20 transition-all">
            <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}><stat.icon className="w-5 h-5" /></div>
            <div>
               <p className="text-muted-foreground text-[10px] font-bold uppercase mb-1 tracking-widest">{stat.label}</p>
               <h3 className="text-3xl font-extrabold">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-card/20 rounded-[2.5rem] p-8 border border-white/5 h-fit">
             <h3 className="text-xl font-extrabold mb-8 flex items-center gap-3"><ShieldCheck className="text-ayur-honey" /> Institutional Governance</h3>
             <div className="space-y-4">
                {pendingUsers.length === 0 ? (
                  <div className="p-8 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                    <CheckCircle className="text-ayur-light w-10 h-10 mx-auto mb-4 opacity-30" />
                    <p className="text-sm text-muted-foreground">All role certifications are up to date.</p>
                  </div>
                ) : (
                  pendingUsers.map((u: any) => (
                    <div key={u.id} className="p-5 flex items-center justify-between bg-white/5 rounded-[2rem] border border-white/5">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-ayur-honey/10 text-ayur-honey rounded-2xl flex items-center justify-center font-bold">
                             {u.full_name[0]}
                          </div>
                          <div>
                             <h4 className="font-bold text-sm">{u.full_name}</h4>
                             <p className="text-[10px] text-muted-foreground uppercase">{u.role} • License: {u.license_number || 'Pending'}</p>
                          </div>
                       </div>
                       <button 
                         onClick={() => handleVerifyUser(u.id)}
                         className="px-4 py-2 bg-ayur-honey text-ayur-deep text-xs font-black rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg"
                       >
                         Certify Role
                       </button>
                    </div>
                  ))
                )}
             </div>
          </div>

          <div className="bg-card/20 rounded-[2.5rem] p-8 border border-white/5">
             <h3 className="text-xl font-bold mb-6 flex items-center gap-3"><BarChart3 className="text-blue-400" /> Blockchain Security Pulse</h3>
             
             <div className="mb-8 p-6 bg-blue-500/5 rounded-3xl border border-blue-500/10 flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-blue-400 uppercase mb-1">Network Integrity</p>
                   <p className="text-2xl font-black">99.9% SECURE</p>
                </div>
                <div className="relative">
                   <div className="w-12 h-12 bg-blue-500/20 rounded-full animate-ping absolute inset-0" />
                   <div className="w-12 h-12 bg-blue-500/40 rounded-full flex items-center justify-center relative"><Zap className="text-blue-400 w-6 h-6" /></div>
                </div>
             </div>

             <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4 pl-1">Recent Anomalies & Consumer Flags</h4>
             <div className="space-y-3">
                {anomalies.length === 0 ? (
                   <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3">
                      <ShieldCheck className="text-green-400 w-4 h-4" />
                      <span className="text-xs font-bold">No protocol deviations detected.</span>
                   </div>
                ) : (
                  anomalies.map((a: any) => (
                    <div key={a.id} className="p-4 bg-destructive/5 rounded-2xl border border-destructive/10 flex items-start gap-4">
                       <AlertTriangle className="text-destructive w-4 h-4 shrink-0 mt-0.5" />
                       <div>
                          <p className="text-xs font-bold">{a.message}</p>
                          <p className="text-[9px] text-muted-foreground font-mono mt-1 uppercase">{a.type} • {new Date(a.timestamp).toLocaleTimeString()}</p>
                       </div>
                    </div>
                  ))
                )}
             </div>
          </div>
      </div>

      <SharedBlockchainVisibility
        title="Admin Visibility"
        subtitle="Unified chain telemetry, recent ledger logs, and trust signals across every role and batch."
      />
    </div>
  );
}
