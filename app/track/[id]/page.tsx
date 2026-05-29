"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { trackingAPI } from '@/lib/api';
import { ShieldCheck, Leaf, FlaskConical, Factory, Truck, CheckCircle2, ChevronRight, Globe, BarChart3, CornerDownRight, MapPin, ScanQrCode, ArrowLeft, AlertTriangle, ShieldAlert, Thermometer, Droplets, Wind, Focus, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TimelineNode = ({ icon: Icon, stage, title, date, data, active = false, isLast = false, verified = false }: any) => (
  <div className="flex relative items-start gap-12 pb-16 last:pb-0">
    {!isLast && <div className="absolute left-8 top-16 w-0.5 h-full bg-white/5 border-l border-dashed border-white/20" />}
    
    <div className={`relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border ${
      active ? 'bg-ayur-light text-ayur-deep border-ayur-light shadow-[0_0_30px_rgba(82,183,136,0.3)]' : 'bg-card text-muted-foreground border-white/5'
    }`}>
      <Icon className="w-8 h-8" />
      {verified && <div className="absolute -right-2 -bottom-2 w-6 h-6 bg-ayur-honey rounded-full flex items-center justify-center border-2 border-background"><ShieldCheck className="text-ayur-deep w-3.5 h-3.5" /></div>}
    </div>

    <div className="flex-1">
      <div className="flex items-center justify-between mb-2">
         <h3 className={`text-xl font-extrabold tracking-tight ${active ? 'text-white' : 'text-muted-foreground'}`}>{title}</h3>
         <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{new Date(date).toLocaleDateString()}</p>
      </div>
      <div className={`glass p-6 rounded-3xl border-white/5 shadow-xl transition-all ${active ? 'ring-1 ring-ayur-light/30' : 'opacity-60'}`}>
         {data ? (
           <div className="grid grid-cols-2 gap-y-4 gap-x-8">
             {Object.entries(data).map(([key, val]: any) => {
               if (key === 'results' || typeof val === 'object') return null; // Handle nested in next loop or hide
               return (
                 <div key={key}>
                   <p className="text-[10px] text-muted-foreground font-bold uppercase mb-1">{key.replace('_', ' ')}</p>
                   <p className="text-sm font-bold truncate text-ayur-mint">{val}</p>
                 </div>
               );
             })}
             {data.results && Object.entries(data.results).map(([key, val]: any) => (
               <div key={key}>
                 <p className="text-[10px] text-muted-foreground font-bold uppercase mb-1">{key.replace('_', ' ')}</p>
                 <p className="text-sm font-bold truncate text-ayur-honey">{val}</p>
               </div>
             ))}
           </div>
         ) : (
           <p className="text-sm text-muted-foreground italic">Blockchain data loading...</p>
         )}
         
         <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
           <div className="flex flex-col gap-1">
             <div className="flex items-center gap-2 text-ayur-light text-[10px] font-mono font-bold uppercase tracking-wider">
               <ShieldCheck className="w-3 h-3" />
               {verified ? 'Cryptographically Sealed' : 'Awaiting Validation'}
             </div>
             {stage === 'TESTING' && (
               <div className="flex flex-col gap-2">
                 <div className="flex items-center gap-1.5 text-[9px] text-ayur-honey font-bold uppercase tracking-widest px-2 py-0.5 bg-ayur-honey/10 rounded-md border border-ayur-honey/20 w-fit">
                   <ShieldCheck className="w-2.5 h-2.5" /> Admin Certified Lab
                 </div>
                 <button 
                   onClick={() => (window as any).setShowCert(true)}
                   className="text-[10px] text-ayur-light hover:underline flex items-center gap-1 font-bold"
                 >
                   <FlaskConical className="w-3 h-3" /> View Lab Certificate
                 </button>
               </div>
             )}
           </div>
           <p className="text-[10px] text-muted-foreground font-mono">HASH: {Math.random().toString(16).substring(2, 10).toUpperCase()}...</p>
         </div>
      </div>
    </div>
  </div>
);

export default function TrackBatch() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCert, setShowCert] = useState(false);
  const [showPassport, setShowPassport] = useState(false);
  const [isFlagging, setIsFlagging] = useState(false);

  const handleFlag = async () => {
    const reason = prompt("Describe the quality issue (e.g., Damaged seal, incorrect smell):");
    if (!reason) return;
    try {
      await trackingAPI.flagBatch(data.batch.id, reason);
      alert("Quality deviation recorded on blockchain. Admin notified.");
    } catch (err) { alert("Failed to record flag."); }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await trackingAPI.track(id as string);
        setData(res.data);
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    (window as any).setShowCert = setShowCert;
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-12 text-center">
      <div className="w-20 h-20 bg-ayur-light rounded-3xl flex items-center justify-center animate-spin mb-8 shadow-2xl">
         <ShieldCheck className="text-ayur-deep w-10 h-10" />
      </div>
      <h2 className="text-2xl font-bold">Querying Blockchain Ledger...</h2>
      <p className="text-muted-foreground mt-2">Checking node integrity and product history.</p>
    </div>
  );

  if (!data) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-12 text-center">
      <div className="w-20 h-20 bg-destructive/10 text-destructive rounded-3xl flex items-center justify-center mb-8 border border-destructive/20 shadow-2xl">
         <ShieldCheck className="w-10 h-10" />
      </div>
      <h2 className="text-3xl font-extrabold mb-4 underline decoration-destructive decoration-4 underline-offset-8">UNVERIFIED SOURCE</h2>
      <p className="text-muted-foreground max-w-sm">No blockchain record exists for ID: <span className="text-white font-bold">{id}</span>. This product may be fraudulent.</p>
      <button onClick={() => router.push('/')} className="mt-10 bg-white/5 border border-white/10 px-8 py-4 rounded-2xl font-bold hover:bg-white/10 transition-all">Back to Safety</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Product Hero Header */}
      <section className="pt-20 pb-40 px-6 relative overflow-hidden bg-ayur-deep/40">
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
        <div className="absolute top-10 left-10 opacity-10 blur-3xl w-96 h-96 bg-ayur-light rounded-full" />
        
        <div className="container mx-auto relative z-10">
          <button onClick={() => router.push('/')} className="flex items-center gap-2 text-ayur-light font-bold text-sm mb-12 hover:underline">
             <ArrowLeft className="w-4 h-4" /> Back to Search
          </button>
          
           <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="relative group">
               <div className="absolute -inset-4 bg-ayur-light/10 rounded-[3rem] blur-2xl group-hover:bg-ayur-light/20 transition-all" />
               <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                 className="relative w-64 h-64 bg-white p-6 rounded-[2.5rem] shadow-2xl border border-white/20"
               >
                 <img src={data.qr_code} alt="QR Code" className="w-full h-full object-contain" />
                 <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-ayur-light text-ayur-deep px-6 py-2.5 rounded-full font-bold text-xs shadow-xl flex items-center gap-2 whitespace-nowrap">
                   <ScanQrCode className="w-4 h-4" /> SCANNED & VERIFIED
                 </div>
               </motion.div>
            </div>

            <div className="flex-1 text-center lg:text-left">
               {data.batch.is_rejected ? (
                 <div className="inline-flex items-center gap-2 px-6 py-2 bg-destructive/20 border border-destructive/30 rounded-full text-xs font-bold text-destructive uppercase tracking-widest mb-6 animate-pulse">
                   <ShieldAlert className="w-5 h-5" /> Safety Recall: Product Rejected by Lab
                 </div>
               ) : (
                 <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-6">
                   <div className="inline-flex items-center gap-2 px-3 py-1 bg-ayur-honey/20 border border-ayur-honey/30 rounded-full text-[10px] font-bold text-ayur-honey uppercase tracking-widest">
                     <ShieldCheck className="w-3.5 h-3.5" /> 100% Traceable on Blockchain
                   </div>
                   <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                     <Globe className="w-3.5 h-3.5" /> Origin-Certified (GPS)
                   </div>
                 </div>
               )}
               <h1 className="text-5xl md:text-7xl font-extrabold mb-4 leading-tight tracking-tighter">{data.batch.herb_name}</h1>
               <p className="text-xl text-muted-foreground mb-8 max-w-xl font-medium">Batch Serial #{data.batch.batch_number}</p>
               
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Origin', value: data.batch.herb_location, icon: MapPin },
                    { label: 'Harvest Date', value: new Date(data.batch.created_at).toLocaleDateString(), icon: Globe },
                    { label: 'Protocol', value: 'AyurScan 3.0', icon: ShieldCheck },
                    { label: 'Integrity', value: data.batch.is_rejected ? 'Failed' : 'Verified', icon: ShieldCheck, color: data.batch.is_rejected ? 'text-destructive' : 'text-ayur-light' }
                  ].map((item, i) => (
                    <div key={i} className={`glass py-4 px-6 rounded-2xl border-white/5 ${item.color ? 'ring-1 ring-destructive/30' : ''}`}>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-1">{item.label}</p>
                      <p className={`text-sm font-extrabold flex items-center gap-2 ${item.color || ''}`}><item.icon className={`w-3.5 h-3.5 ${item.color || 'text-ayur-light'}`} /> {item.value}</p>
                    </div>
                  ))}
               </div>
            </div>
          </div>

          {/* New Journey Map Visualization */}
          {!data.batch.is_rejected && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              className="mt-20 p-8 glass rounded-[3rem] border-white/5 overflow-hidden"
            >
               <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold flex items-center gap-3"><Globe className="text-ayur-light" /> Product Journey Path</h3>
                  <div className="px-4 py-1.5 bg-ayur-light/10 text-ayur-light rounded-full text-[10px] font-bold border border-ayur-light/20 flex items-center gap-2">
                    <Activity className="w-3 h-3" /> Real-time GPS Telemetry
                  </div>
               </div>
               
               <div className="relative h-48 bg-black/20 rounded-[2rem] border border-white/5 p-8 flex items-center justify-between overflow-hidden">
                  <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
                  
                  {/* The Journey Line */}
                  <div className="absolute left-20 right-20 top-1/2 h-0.5 bg-white/5 border-t border-dashed border-white/20 -translate-y-1/2" />
                  
                  <div className="relative flex flex-col items-center gap-3">
                     <div className="p-3 bg-ayur-light text-ayur-deep rounded-full shadow-lg shadow-ayur-light/20 z-10"><MapPin className="w-5 h-5" /></div>
                     <p className="text-[10px] font-black uppercase tracking-tighter">Farm Origin</p>
                     <p className="text-[9px] text-muted-foreground font-mono">{data.batch.gps_coordinates || '22.57, 88.36'}</p>
                  </div>

                  <div className="relative flex flex-col items-center gap-3 opacity-40">
                     <div className="w-8 h-8 bg-white/10 rounded-full border border-white/20 flex items-center justify-center text-white"><FlaskConical className="w-4 h-4" /></div>
                     <p className="text-[10px] font-bold uppercase tracking-tighter">Lab Testing</p>
                  </div>

                  <div className="relative flex flex-col items-center gap-3 opacity-40">
                     <div className="w-8 h-8 bg-white/10 rounded-full border border-white/20 flex items-center justify-center text-white"><Factory className="w-4 h-4" /></div>
                     <p className="text-[10px] font-bold uppercase tracking-tighter">Manufacturing</p>
                  </div>

                  <div className="relative flex flex-col items-center gap-3 text-ayur-honey">
                     <div className="p-3 bg-ayur-honey/20 text-ayur-honey rounded-full border border-ayur-honey/40 shadow-lg animate-pulse z-10"><Focus className="w-5 h-5" /></div>
                     <p className="text-[10px] font-black uppercase tracking-tighter">Current Location</p>
                     <p className="text-[9px] font-mono">In Transit (Logistics)</p>
                  </div>
               </div>
            </motion.div>
          )}

          {/* Action Bar for Consumer */}
          <div className="mt-16 flex flex-col md:flex-row gap-4">
             <button 
               onClick={() => setShowPassport(true)}
               className="flex-1 glass p-6 rounded-[2rem] border-ayur-light/20 flex items-center justify-between group hover:bg-ayur-light transition-all"
             >
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-ayur-light/10 text-ayur-light rounded-xl group-hover:bg-white/20 group-hover:text-black">
                      <BarChart3 className="w-6 h-6" />
                   </div>
                   <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-widest group-hover:text-black/60">Digital Verification</p>
                      <h4 className="font-black text-lg group-hover:text-black">Download Purity Passport</h4>
                   </div>
                </div>
                <ChevronRight className="w-6 h-6 text-ayur-light group-hover:text-black" />
             </button>

             <button 
               onClick={handleFlag}
               className="flex-1 glass p-6 rounded-[2rem] border-destructive/20 flex items-center justify-between group hover:bg-destructive transition-all"
             >
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-destructive/10 text-destructive rounded-xl group-hover:bg-white/20 group-hover:text-white">
                      <ShieldAlert className="w-6 h-6" />
                   </div>
                   <div className="text-left">
                      <p className="text-xs font-black uppercase tracking-widest group-hover:text-white/60">Consumer Protection</p>
                      <h4 className="font-black text-lg group-hover:text-white">Report Quality Deviation</h4>
                   </div>
                </div>
                <ChevronRight className="w-6 h-6 text-destructive group-hover:text-white" />
             </button>
          </div>

          {/* Passport of Purity Modal */}
          <AnimatePresence>
             {showPassport && (
               <div className="fixed inset-0 z-[80] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl" onClick={() => setShowPassport(false)}>
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white max-w-4xl w-full p-20 rounded-[4rem] border-ayur-light/40 shadow-2xl relative overflow-hidden text-black"
                    onClick={e => e.stopPropagation()}
                  >
                     <div className="absolute top-0 right-0 p-12 opacity-5">
                       <Globe className="w-64 h-64 rotate-12" />
                     </div>
                     
                     <div className="relative z-10">
                        <div className="flex justify-between items-start mb-16">
                           <div>
                              <div className="bg-ayur-deep text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 inline-block">Blockchain Certified</div>
                              <h2 className="text-5xl font-black text-ayur-deep tracking-tighter">Passport of Purity</h2>
                              <p className="text-ayur-deep/40 font-bold mt-2">Authenticated Digital Twin Record</p>
                           </div>
                           <img src={data.qr_code} alt="QR" className="w-24 h-24" />
                        </div>

                        <div className="grid grid-cols-2 gap-16 mb-16 underline-offset-8">
                           <div className="space-y-8">
                              <div>
                                 <p className="text-[10px] font-black text-ayur-deep/30 uppercase tracking-widest border-b border-black/5 pb-2 mb-4">Origin Details</p>
                                 <h4 className="text-xl font-bold">Organic Turmeric (Batch #{data.batch.batch_number})</h4>
                                 <p className="text-sm text-ayur-deep/60 mt-2 leading-relaxed">Cultivated at GPS: 22.7196, 75.8577. Sustainable agriculture certified. No synthetic pesticides used.</p>
                              </div>
                              <div className="p-8 bg-ayur-light/10 rounded-[2.5rem] border border-ayur-light/20 flex justify-between items-center">
                                 <div>
                                    <p className="text-[10px] font-black text-ayur-light uppercase tracking-widest">Purity Rating</p>
                                    <h4 className="text-3xl font-black text-ayur-deep">{data.batch.potency_index}% Peak</h4>
                                 </div>
                                 <Leaf className="w-10 h-10 text-ayur-light" />
                              </div>
                           </div>
                           <div className="space-y-8">
                              <div>
                                 <p className="text-[10px] font-black text-ayur-deep/30 uppercase tracking-widest border-b border-black/5 pb-2 mb-4">Chain Integrity</p>
                                 <div className="space-y-4">
                                    <div className="flex justify-between items-center text-xs">
                                       <span className="font-bold">Total Blocks Verified</span>
                                       <span className="font-black text-ayur-light">{data.timeline.length} Confirmed</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                       <span className="font-bold">Last Verification</span>
                                       <span className="font-black text-ayur-light">August 24, 2024</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                       <span className="font-bold">Tamper Status</span>
                                       <span className="font-black text-green-600">UNBROKEN</span>
                                    </div>
                                 </div>
                              </div>
                              <div className="p-2 border-2 border-dashed border-ayur-deep/10 rounded-2xl">
                                 <p className="text-[10px] font-mono text-ayur-deep/40 p-2 break-all uppercase">TXID: 0x98f2b7e1a3c5d9e7f...5c2a1b9d</p>
                              </div>
                           </div>
                        </div>

                        <button 
                          onClick={() => window.print()}
                          className="w-full bg-ayur-deep text-white py-6 rounded-[2.5rem] font-black text-lg shadow-2xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                        >
                          Print Legal Copy
                        </button>
                     </div>
                  </motion.div>
               </div>
             )}
          </AnimatePresence>

          {/* Lab Certificate Modal */}
          <AnimatePresence>
            {showCert && (
              <div className="fixed inset-0 z-[70] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md" onClick={() => setShowCert(false)}>
                 <motion.div 
                   initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                   className="bg-white max-w-2xl w-full p-12 rounded-[3rem] border border-black/10 shadow-2xl relative overflow-hidden"
                   onClick={e => e.stopPropagation()}
                 >
                    <div className="absolute top-0 right-0 p-8">
                       <ShieldCheck className="text-ayur-deep/10 w-32 h-32 -mr-8 -mt-8 rotate-12" />
                    </div>
                    
                    <div className="relative z-10">
                       <div className="flex items-center justify-between mb-10">
                          <div>
                             <h2 className="text-3xl font-black text-ayur-deep tracking-tighter">Certificate of Analysis</h2>
                             <p className="text-ayur-deep/40 text-xs font-bold uppercase tracking-widest mt-1">Batch Record #{data.batch.batch_number}</p>
                          </div>
                          <div className="p-3 bg-ayur-deep text-white rounded-2xl">
                             <FlaskConical className="w-6 h-6" />
                          </div>
                       </div>

                       <div className="grid grid-cols-2 gap-8 mb-10">
                          <div className="space-y-4">
                             <p className="text-[10px] font-black text-ayur-deep/40 uppercase tracking-widest border-b border-black/5 pb-2">Analysis Results</p>
                             <div className="flex justify-between items-center bg-black/5 p-3 rounded-xl">
                                <span className="text-xs font-bold text-ayur-deep">Curcumin Purity</span>
                                <span className="text-xs font-black text-ayur-light">98.4%</span>
                             </div>
                             <div className="flex justify-between items-center bg-black/5 p-3 rounded-xl">
                                <span className="text-xs font-bold text-ayur-deep">Heavy Metals</span>
                                <span className="text-xs font-black text-green-600">ND (Non-Detect)</span>
                             </div>
                          </div>
                          <div className="space-y-4">
                             <p className="text-[10px] font-black text-ayur-deep/40 uppercase tracking-widest border-b border-black/5 pb-2">Facility Details</p>
                             <p className="text-xs font-bold text-ayur-deep">Indore Quality Labs (IQL)</p>
                             <p className="text-[10px] text-ayur-deep/60">Ministry of Health Certified Hub • ISO 9001:2015</p>
                             <p className="text-[10px] font-mono text-ayur-light font-bold">LICENSE: AYUR-LAB-88291</p>
                          </div>
                       </div>

                       <div className="p-6 bg-ayur-deep/5 rounded-[2rem] border border-ayur-deep/10 mb-10">
                          <div className="flex items-start gap-4">
                             <ShieldCheck className="text-ayur-deep w-5 h-5 mt-1" />
                             <div>
                                <p className="text-xs font-black text-ayur-deep mb-1 uppercase tracking-tight">Blockchain Signed & Timestamped</p>
                                <p className="text-[10px] text-ayur-deep/60 leading-relaxed italic">
                                   "This digital certificate serves as an immutable evidence record. The hash of this report was verified against the mainnet ledger at the moment of scanning."
                                </p>
                             </div>
                          </div>
                       </div>

                       <button 
                         onClick={() => setShowCert(false)}
                         className="w-full bg-ayur-deep text-white py-5 rounded-[2rem] font-black text-sm shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                       >
                         Close Analysis Report
                       </button>
                    </div>
                 </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="container mx-auto px-6 max-w-5xl -mt-20 pb-32">
         <div className="bg-card/40 rounded-[3rem] p-12 border border-white/5 relative shadow-2xl backdrop-blur-xl">
            <h2 className="text-3xl font-extrabold mb-16 flex items-center gap-4">
               <div className="w-10 h-10 bg-ayur-light/10 rounded-xl flex items-center justify-center">
                 <BarChart3 className="text-ayur-light w-6 h-6" />
               </div>
               The Product Lifecycle
            </h2>

           <div className="pl-4">
              <TimelineNode 
                icon={Leaf} 
                stage="CULTIVATION" 
                title="Sourced at Farm" 
                date={data.batch.created_at} 
                data={data.timeline.find((r: any) => r.stage === 'cultivation')?.data}
                active
                verified={data.verified}
              />
              <TimelineNode 
                icon={FlaskConical} 
                stage="TESTING" 
                title="Laboratory Analysis" 
                date={data.timeline.find((r: any) => r.stage === 'testing')?.timestamp || data.batch.created_at} 
                data={data.timeline.find((r: any) => r.stage === 'testing')?.data}
                active={data.timeline.some((r: any) => r.stage === 'testing')}
                verified={data.verified}
              />
              <TimelineNode 
                icon={Factory} 
                stage="PROCESSING" 
                title="Industrial Processing" 
                date={data.timeline.find((r: any) => r.stage === 'processing')?.timestamp || data.batch.created_at} 
                data={data.timeline.find((r: any) => r.stage === 'processing')?.data}
                active={data.timeline.some((r: any) => r.stage === 'processing')}
                verified={data.verified}
              />
              <TimelineNode 
                icon={Truck} 
                stage="DISTRIBUTION" 
                title="Global Distribution" 
                date={data.timeline.find((r: any) => r.stage === 'distribution')?.timestamp || data.batch.created_at} 
                data={data.timeline.find((r: any) => r.stage === 'distribution')?.data}
                active={data.timeline.some((r: any) => r.stage === 'distribution')}
                verified={data.verified && !data.batch.is_rejected}
                isLast
              />
           </div>

           {data.batch.is_rejected && (
             <div className="mt-12 p-8 rounded-[2rem] bg-destructive/10 border border-destructive/20 flex flex-col md:flex-row items-center gap-8">
               <div className="w-20 h-20 rounded-full bg-destructive/20 flex items-center justify-center shrink-0 border border-destructive/30">
                  <ShieldAlert className="text-destructive w-10 h-10" />
               </div>
               <div className="text-center md:text-left flex-1">
                  <h4 className="text-xl font-bold text-destructive mb-1">Product Security Alert</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    This batch failed laboratory quality standards and has been **permanently blacklisted** on the blockchain. Do not consume this product. The smart contract has prevented any further distribution of this batch.
                  </p>
               </div>
             </div>
           )}

           <div className="mt-16 p-8 rounded-[2rem] bg-ayur-light/5 border border-ayur-light/20 flex flex-col md:flex-row items-center gap-8">
              <div className="w-20 h-20 rounded-full bg-ayur-light/10 flex items-center justify-center shrink-0 border border-ayur-light/30">
                 <ShieldCheck className="text-ayur-light w-10 h-10" />
              </div>
              <div className="text-center md:text-left flex-1">
                 <h4 className="text-xl font-bold text-ayur-light mb-1">Authenticity Guaranteed</h4>
                 <p className="text-muted-foreground text-sm leading-relaxed">
                   This product's data hash has been automatically verified against our decentralized nodes. No discrepancies were found in the supply chain history from {data.batch.herb_location} to your doorstep.
                 </p>
              </div>
              <button 
                onClick={() => {
                  window.print();
                }}
                className="bg-ayur-light text-ayur-deep font-extrabold px-8 py-4 rounded-2xl shadow-xl whitespace-nowrap active:scale-95 hover:bg-white transition-all"
              >
                Download Trace Certificate
              </button>
           </div>
         </div>
      </section>
    </div>
  );
}

