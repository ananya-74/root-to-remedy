"use client";

import React, { useEffect, useState } from "react";
import { batchAPI, trackingAPI } from "@/lib/api";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Factory,
  Package,
  ScanQrCode,
  Settings,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import SharedBlockchainVisibility from "@/components/dashboards/SharedBlockchainVisibility";

export default function ManufacturerDashboard({ user }: any) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [processingData, setProcessingData] = useState({
    extraction_method: "",
    processing_temp: "",
    equipment: "",
    duration: "",
  });
  const [showQr, setShowQr] = useState<string | null>(null);

  const handleViewQr = async (batchNumber: string) => {
    try {
      const res = await trackingAPI.track(batchNumber);
      setShowQr(res.data.qr_code);
    } catch (err) {
      alert("Could not generate QR code.");
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await batchAPI.list();
      setBatches(
        res.data.filter(
          (b: any) => b.current_stage === "testing" || b.current_stage === "processing"
        )
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const closeProcessingModal = () => {
    setSelectedBatch(null);
    setProcessingData({
      extraction_method: "",
      processing_temp: "",
      equipment: "",
      duration: "",
    });
  };

  const handleProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    try {
      await batchAPI.updateProcessing(selectedBatch.id, processingData);
      closeProcessingModal();
      fetchBatches();
    } catch (err) {
      alert("Processing record failed.");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Raw Materials", value: batches.length, icon: Package, color: "text-ayur-light" },
          {
            label: "Processing Active",
            value: batches.filter((b: any) => b.current_stage === "processing").length,
            icon: Activity,
            color: "text-ayur-honey",
          },
          { label: "Machines Online", value: "12 / 14", icon: Settings, color: "text-white" },
          { label: "Energy Efficiency", value: "94%", icon: Zap, color: "text-blue-400" },
        ].map((stat, i) => (
          <div key={i} className="glass flex items-center justify-between rounded-3xl border-white/5 p-6">
            <div>
              <p className="mb-1 text-xs font-bold uppercase text-muted-foreground">{stat.label}</p>
              <h3 className="text-2xl font-bold">{stat.value}</h3>
            </div>
            <div className={`rounded-xl bg-white/5 p-3 ${stat.color}`}>
              <stat.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[2rem] border border-white/5 bg-card/20 p-6 sm:p-8">
        <h2 className="mb-8 flex items-center gap-3 text-2xl font-bold">
          <Factory className="h-6 w-6 text-ayur-light" /> Manufacturing Queue
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {loading ? (
            <p className="py-10 text-center">Syncing with blockchain...</p>
          ) : (
            batches.map((batch: any) => (
              <motion.div
                key={batch.id}
                onClick={() => setSelectedBatch(batch)}
                className="glass group flex cursor-pointer flex-col gap-5 rounded-2xl border-white/5 p-5 hover:border-ayur-light/20 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-center gap-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 font-bold transition-all group-hover:bg-ayur-light/10">
                    {batch.herb_name[0]}
                  </div>
                  <div>
                    <h4 className="font-bold">{batch.herb_name}</h4>
                    <p className="text-xs uppercase text-muted-foreground">
                      {batch.batch_number} • {batch.status}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 md:gap-4">
                  {batch.potency_index < 90 && (
                    <div className="flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[9px] font-black uppercase tracking-wider text-amber-400">
                      <AlertTriangle className="h-3 w-3" /> Immature Batch
                    </div>
                  )}
                  {batch.current_stage === "testing" ? (
                    <div className="flex items-center gap-2 rounded-full border border-ayur-light/20 bg-ayur-light/10 px-4 py-1.5 text-xs font-bold text-ayur-light">
                      <CheckCircle className="h-3.5 w-3.5" /> Lab Approved
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-1.5 text-xs font-bold text-blue-400">
                      <Activity className="h-3.5 w-3.5" /> In Progress
                    </div>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewQr(batch.batch_number);
                    }}
                    className="rounded-xl border border-white/10 bg-white/5 p-3 transition-all hover:bg-ayur-light hover:text-ayur-deep"
                    title="Generate Product QR"
                  >
                    <ScanQrCode className="h-5 w-5" />
                  </button>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {showQr && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm"
            onClick={() => setShowQr(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass relative w-full max-w-sm rounded-[3rem] border-white/20 bg-white p-10 text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowQr(null)}
                className="absolute right-6 top-6 rounded-full bg-black/5 p-2 text-black"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="mb-6 text-2xl font-extrabold text-black">Product QR Label</h3>
              <div className="mb-6 inline-block rounded-3xl border-2 border-black/5 bg-white p-4 shadow-inner">
                <img src={showQr} alt="QR Code" className="h-48 w-48" />
              </div>
              <p className="px-4 text-xs font-bold leading-relaxed text-black/60">
                Print this label and attach to the physical batch container.
                Consumers can scan this to see the full blockchain history.
              </p>
              <button
                onClick={() => window.print()}
                className="mt-8 w-full rounded-2xl bg-black py-4 font-bold text-white shadow-xl transition-all active:scale-95"
              >
                Print Label
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {selectedBatch && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4 backdrop-blur-sm sm:p-6"
          onClick={closeProcessingModal}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="glass custom-scrollbar relative mx-auto my-4 max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[2rem] border-white/10 p-6 shadow-2xl sm:p-8 md:p-10"
          >
            <h3 className="mb-8 flex items-center gap-3 text-2xl font-extrabold">
              <Settings className="text-ayur-light" /> Processing Batch
            </h3>
            <form onSubmit={handleProcess} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="pl-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Extraction Method
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Cold Press, CO2"
                    className="w-full rounded-xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={processingData.extraction_method}
                    onChange={(e) =>
                      setProcessingData({
                        ...processingData,
                        extraction_method: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="pl-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Max Processing Temp
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 38 C"
                    className="w-full rounded-xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={processingData.processing_temp}
                    onChange={(e) =>
                      setProcessingData({
                        ...processingData,
                        processing_temp: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="pl-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Equipment Used
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Stainless Steel Vat A2"
                    className="w-full rounded-xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={processingData.equipment}
                    onChange={(e) =>
                      setProcessingData({
                        ...processingData,
                        equipment: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="pl-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Duration
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 48 hours"
                    className="w-full rounded-xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={processingData.duration}
                    onChange={(e) =>
                      setProcessingData({
                        ...processingData,
                        duration: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 rounded-xl border border-ayur-light/20 bg-ayur-light/10 p-4">
                <ShieldCheck className="h-5 w-5 shrink-0 text-ayur-light" />
                <p className="text-xs leading-relaxed text-ayur-light">
                  Inputting processing data will generate a unique hash for this
                  stage. All parameters will be visible to the consumer.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  className="flex-1 font-bold text-muted-foreground"
                  onClick={closeProcessingModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[2] rounded-xl bg-ayur-light py-4 font-bold text-ayur-deep shadow-xl"
                >
                  Complete Processing
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <SharedBlockchainVisibility
        title="Manufacturing Visibility"
        subtitle="Monitor the downstream trust impact of processing decisions, product readiness, and recent ledger events."
      />
    </div>
  );
}
