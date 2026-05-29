"use client";

import React, { useState, useEffect } from 'react';
import { batchAPI, authAPI } from '@/lib/api';
import { Plus, Leaf, MapPin, Calendar, Clock, ChevronRight, Upload, ShieldCheck, AlertCircle, ScanQrCode, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackingAPI } from '@/lib/api';
import SharedBlockchainVisibility from '@/components/dashboards/SharedBlockchainVisibility';

export default function FarmerDashboard({ user }: any) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBatch, setNewBatch] = useState({
    batch_number: '',
    herb_name: '',
    herb_location: '',
    herb_image_url: '',
    soil_ph: '',
    water_source: '',
    weather_conditions: '',
    gps_coordinates: '',
  });
  const [uploading, setUploading] = useState(false);
  const [showQr, setShowQr] = useState<string | null>(null);

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await batchAPI.list();
      setBatches(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewQr = async (batchNumber: string) => {
    try {
      const res = await trackingAPI.track(batchNumber);
      setShowQr(res.data.qr_code);
    } catch (err) {
      alert('Could not generate QR code.');
    }
  };

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await batchAPI.create({
        ...newBatch,
        batch_number: newBatch.batch_number.trim(),
        herb_name: newBatch.herb_name.trim(),
        herb_location: newBatch.herb_location.trim(),
        soil_ph: newBatch.soil_ph.trim(),
        water_source: newBatch.water_source.trim(),
        weather_conditions: newBatch.weather_conditions.trim(),
        gps_coordinates: newBatch.gps_coordinates.trim(),
        herb_image_url: newBatch.herb_image_url || null
      });
      setShowAddModal(false);
      setNewBatch({ batch_number: '', herb_name: '', herb_location: '', herb_image_url: '', soil_ph: '', water_source: '', weather_conditions: '', gps_coordinates: '' });
      fetchBatches();
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') {
        alert(detail);
      } else {
        alert('Failed to create batch. Please check your inputs and try again.');
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await authAPI.upload(file);
      setNewBatch({ ...newBatch, herb_image_url: res.data.url });
    } catch (err) {
      alert('Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Batches', value: batches.length, icon: Leaf, color: 'text-ayur-light' },
          { label: 'Pending Quality Check', value: batches.filter((b: any) => b.current_stage === 'cultivation').length, icon: ShieldCheck, color: 'text-ayur-honey' },
          { label: 'Successfully Shipped', value: batches.filter((b: any) => b.current_stage === 'delivered').length, icon: Calendar, color: 'text-white' }
        ].map((stat, i) => (
          <div key={i} className="glass p-6 rounded-3xl border-white/5 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform">
               <stat.icon className="w-24 h-24" />
            </div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium mb-1">{stat.label}</p>
                <h3 className="text-3xl font-extrabold">{stat.value}</h3>
              </div>
              <div className={`p-4 rounded-2xl bg-white/5 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Batch List Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Your Cultivation Batches</h2>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-ayur-light text-ayur-deep px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:scale-[1.02] transition-all shadow-xl active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Register New Batch
        </button>
      </div>

      {/* Batch List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <p className="text-center py-10 text-muted-foreground">Loading blockchain data...</p>
        ) : batches.length === 0 ? (
          <div className="glass p-12 rounded-3xl text-center border-dashed border-2 border-white/10">
            <Leaf className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No active batches. Start your first cultivation record!</p>
          </div>
        ) : (
          batches.map((batch: any) => (
            <motion.div 
              key={batch.id} 
              className="glass p-5 rounded-3xl border-white/5 hover:border-ayur-light/30 transition-all cursor-pointer group flex items-center gap-6"
            >
              <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center overflow-hidden border border-white/5 group-hover:bg-ayur-light/10 transition-all">
                {batch.herb_image_url ? (
                  <img src={`http://localhost:8000${batch.herb_image_url}`} alt="Herb" className="w-full h-full object-cover" />
                ) : (
                  <Leaf className="text-ayur-light/30 w-8 h-8" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h4 className="font-bold text-lg">{batch.herb_name}</h4>
                  <span className="text-[10px] bg-ayur-light/10 text-ayur-light px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{batch.batch_number}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium">
                  <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {batch.herb_location}</div>
                  <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(batch.created_at).toLocaleDateString()}</div>
                  <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Stage: <span className="text-ayur-honey uppercase">{batch.current_stage}</span></div>
                </div>
              </div>
              <div className="flex items-center gap-4 pr-2">
                 <button 
                   onClick={() => handleViewQr(batch.batch_number)}
                   className="p-3 bg-white/5 rounded-xl hover:bg-ayur-light hover:text-ayur-deep transition-all border border-white/10"
                   title="Generate Product QR"
                 >
                   <ScanQrCode className="w-5 h-5" />
                 </button>
                 <div className="flex flex-col items-end gap-1">
                    <div className={`px-4 py-1.5 rounded-full text-[11px] font-bold ${
                      batch.status === 'In Progress' ? 'bg-blue-500/10 text-blue-400' : 'bg-ayur-light/10 text-ayur-light'
                    }`}>
                      {batch.status}
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-ayur-light transition-transform" />
                 </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Batch Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/70 p-4 backdrop-blur-sm sm:p-6">
            <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0" 
               onClick={() => setShowAddModal(false)}
            />
            <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="relative flex h-[calc(100vh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[2.5rem] border border-white/10 bg-background shadow-2xl sm:h-[calc(100vh-3rem)]"
            >
               <div className="border-b border-white/10 px-6 py-5 sm:px-8 sm:py-6">
                 <h2 className="text-2xl font-extrabold sm:text-3xl">New Cultivation</h2>
                 <p className="mt-2 text-sm text-muted-foreground">Register herb data to the blockchain.</p>
               </div>

               <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
               <form onSubmit={handleAddBatch} className="space-y-6 px-6 py-5 sm:px-8 sm:py-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Batch Identifier</label>
                    <input 
                      type="text" required placeholder="Ex: ASH-2024-001"
                      className="w-full bg-background/50 border border-white/10 p-4 rounded-2xl focus:ring-2 focus:ring-ayur-light/30 outline-none"
                      value={newBatch.batch_number}
                      onChange={(e) => setNewBatch({...newBatch, batch_number: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Herb Common Name</label>
                    <input 
                      type="text" required placeholder="Ex: Ashwagandha (Withania somnifera)"
                      className="w-full bg-background/50 border border-white/10 p-4 rounded-2xl focus:ring-2 focus:ring-ayur-light/30 outline-none"
                      value={newBatch.herb_name}
                      onChange={(e) => setNewBatch({...newBatch, herb_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Farm Location</label>
                    <input 
                      type="text" required placeholder="Ex: Munnar, Kerala, India"
                      className="w-full bg-background/50 border border-white/10 p-4 rounded-2xl focus:ring-2 focus:ring-ayur-light/30 outline-none"
                      value={newBatch.herb_location}
                      onChange={(e) => setNewBatch({...newBatch, herb_location: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Soil pH</label>
                      <input 
                        type="text" required placeholder="Ex: 6.5"
                        className="w-full bg-background/50 border border-white/10 p-4 rounded-2xl focus:ring-2 focus:ring-ayur-light/30 outline-none"
                        value={newBatch.soil_ph}
                        onChange={(e) => setNewBatch({...newBatch, soil_ph: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Water Source</label>
                      <input 
                        type="text" required placeholder="Ex: Rainwater Harvesting"
                        className="w-full bg-background/50 border border-white/10 p-4 rounded-2xl focus:ring-2 focus:ring-ayur-light/30 outline-none"
                        value={newBatch.water_source}
                        onChange={(e) => setNewBatch({...newBatch, water_source: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Weather Conditions</label>
                      <input 
                        type="text" required placeholder="Ex: Monsoon, Humid"
                        className="w-full bg-background/50 border border-white/10 p-4 rounded-2xl focus:ring-2 focus:ring-ayur-light/30 outline-none"
                        value={newBatch.weather_conditions}
                        onChange={(e) => setNewBatch({...newBatch, weather_conditions: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">GPS Coordinates</label>
                      <input 
                        type="text" required placeholder="Ex: 10.0889° N, 77.0595° E"
                        className="w-full bg-background/50 border border-white/10 p-4 rounded-2xl focus:ring-2 focus:ring-ayur-light/30 outline-none"
                        value={newBatch.gps_coordinates}
                        onChange={(e) => setNewBatch({...newBatch, gps_coordinates: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest pl-1">Herb Documentation (Image)</label>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                      <div className="w-24 h-24 bg-background border border-dashed border-white/10 rounded-2xl flex items-center justify-center overflow-hidden">
                        {newBatch.herb_image_url ? (
                          <img src={`http://localhost:8000${newBatch.herb_image_url}`} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <Leaf className="w-8 h-8 text-muted-foreground/30" />
                        )}
                      </div>
                      <div className="flex-1">
                        <input 
                          type="file" 
                          id="herb-image" 
                          className="hidden" 
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                        <label 
                          htmlFor="herb-image" 
                          className="bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer hover:bg-white/10 transition-all inline-block"
                        >
                          {uploading ? 'Uploading...' : 'Choose Herb Image'}
                        </label>
                        <p className="text-[10px] text-muted-foreground mt-2 italic">Cultivation proof helps labs verify authenticity.</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-ayur-honey/10 border border-ayur-honey/20 flex items-start gap-4">
                    <AlertCircle className="w-5 h-5 text-ayur-honey shrink-0 mt-1" />
                    <p className="text-xs text-ayur-honey leading-relaxed font-medium">
                      Data submitted to the blockchain is immutable. Please ensure all details are verified according to GAP (Good Agricultural Practices).
                    </p>
                  </div>

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="rounded-2xl px-4 py-3 text-sm font-bold text-muted-foreground transition-colors hover:text-white"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ayur-light py-4 font-bold text-ayur-deep transition-all shadow-xl shadow-ayur-light/10 hover:scale-[1.01] sm:w-auto sm:px-8">
                      <ShieldCheck className="w-5 h-5" />
                      Commit to Blockchain
                    </button>
                  </div>
               </form>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* QR Modal */}
      <AnimatePresence>
        {showQr && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm" onClick={() => setShowQr(null)}>
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
               className="glass max-w-sm w-full p-10 rounded-[3rem] border-white/20 shadow-2xl text-center bg-white"
               onClick={e => e.stopPropagation()}
             >
                <button onClick={() => setShowQr(null)} className="absolute top-6 right-6 p-2 bg-black/5 rounded-full text-black"><X className="w-5 h-5" /></button>
                <h3 className="text-2xl font-extrabold text-black mb-6">Product QR Label</h3>
                <div className="bg-white p-4 rounded-3xl border-2 border-black/5 inline-block mb-6 shadow-inner">
                   <img src={showQr} alt="QR Code" className="w-48 h-48" />
                </div>
                <p className="text-black/60 text-xs font-bold leading-relaxed px-4">
                  Print this label and attach to the physical batch container. Consumers can scan this to see the full blockchain history.
                </p>
                <button 
                  onClick={() => window.print()}
                  className="w-full bg-black text-white py-4 rounded-2xl font-bold mt-8 shadow-xl active:scale-95 transition-all"
                >
                  Print Label
                </button>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SharedBlockchainVisibility
        title="Farmer Network Visibility"
        subtitle="Track how cultivation records move into the wider herbal trust network and how your batches contribute to the shared ledger."
      />
    </div>
  );
}
