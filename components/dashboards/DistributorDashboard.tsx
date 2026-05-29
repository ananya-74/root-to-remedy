"use client";

import React, { useEffect, useState } from "react";
import { batchAPI } from "@/lib/api";
import {
  Activity,
  ArrowUpRight,
  Navigation,
  Package,
  Truck,
} from "lucide-react";
import { motion } from "framer-motion";
import SharedBlockchainVisibility from "@/components/dashboards/SharedBlockchainVisibility";

export default function DistributorDashboard({ user }: any) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [shippingData, setShippingData] = useState({
    carrier: "AyurExpress",
    destination: "Main Distribution Hub",
    vehicle_id: "",
    transit_temperature: "",
  });

  const fetchBatches = async () => {
    try {
      const res = await batchAPI.list();
      setBatches(
        res.data.filter(
          (b: any) =>
            b.current_stage === "processing" || b.current_stage === "distribution"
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

  const closeShippingModal = () => {
    setSelectedBatch(null);
    setShippingData({
      carrier: "AyurExpress",
      destination: "Main Distribution Hub",
      vehicle_id: "",
      transit_temperature: "",
    });
  };

  const handleShip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    try {
      await batchAPI.updateShipping(selectedBatch.id, shippingData);
      closeShippingModal();
      fetchBatches();
    } catch (err) {
      alert("Shipping record failed.");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            label: "Out for Delivery",
            value: batches.filter((b: any) => b.current_stage === "distribution").length,
            icon: Truck,
            color: "text-ayur-light",
          },
          {
            label: "Pending Logistics",
            value: batches.filter((b: any) => b.current_stage === "processing").length,
            icon: Package,
            color: "text-ayur-honey",
          },
          { label: "Average Transit", value: "2.4 Days", icon: Activity, color: "text-white" },
        ].map((stat, i) => (
          <div key={i} className="glass flex items-center justify-between rounded-3xl border-white/5 p-8">
            <div>
              <p className="mb-1 text-xs font-bold uppercase text-muted-foreground">{stat.label}</p>
              <h3 className="text-3xl font-extrabold">{stat.value}</h3>
            </div>
            <div className={`rounded-2xl bg-white/5 p-4 ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[2.5rem] border border-white/5 bg-card/20 p-6 sm:p-8">
        <h2 className="mb-8 flex items-center gap-3 text-2xl font-bold">
          <Navigation className="h-6 w-6 text-ayur-light" /> Logistics Management
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {loading ? (
            <p className="py-10 text-center">Syncing supply chain...</p>
          ) : (
            batches.map((batch: any) => (
              <motion.div
                key={batch.id}
                onClick={() => setSelectedBatch(batch)}
                className="glass group flex cursor-pointer flex-col gap-5 rounded-3xl border-white/5 p-6 hover:border-ayur-light/20 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-center gap-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-ayur-light transition-all group-hover:bg-ayur-light group-hover:text-ayur-deep">
                    <Truck className="h-7 w-7" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold">{batch.herb_name}</h4>
                    <p className="text-xs font-medium uppercase tracking-tighter text-muted-foreground">
                      {batch.batch_number} • {batch.status}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  {batch.current_stage === "distribution" ? (
                    <div className="flex items-center gap-2 rounded-full border border-ayur-light/20 bg-ayur-light/10 px-4 py-2 text-sm font-bold text-ayur-light">
                      <Navigation className="h-4 w-4" /> In Transit
                    </div>
                  ) : (
                    <button className="rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-bold shadow-xl transition-all hover:bg-ayur-light hover:text-ayur-deep">
                      Begin Shipping
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {selectedBatch && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:p-6"
          onClick={closeShippingModal}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass custom-scrollbar relative mx-auto my-4 max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[3rem] border-white/10 p-6 shadow-2xl sm:p-8 md:p-10"
          >
            <h3 className="mb-8 flex items-center gap-3 text-2xl font-extrabold">
              <Truck className="text-ayur-light" /> Ship Batch
            </h3>
            <form onSubmit={handleShip} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="ml-1 text-xs font-bold uppercase text-muted-foreground">
                    Logistics Provider
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-2xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={shippingData.carrier}
                    onChange={(e) =>
                      setShippingData({ ...shippingData, carrier: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="ml-1 text-xs font-bold uppercase text-muted-foreground">
                    Destination Center
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-2xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={shippingData.destination}
                    onChange={(e) =>
                      setShippingData({ ...shippingData, destination: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="ml-1 text-xs font-bold uppercase text-muted-foreground">
                    Vehicle/Fleet ID
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: KA-01-AB-1234"
                    className="w-full rounded-2xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={shippingData.vehicle_id}
                    onChange={(e) =>
                      setShippingData({ ...shippingData, vehicle_id: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="ml-1 text-xs font-bold uppercase text-muted-foreground">
                    Transit Max Temp
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 24 C"
                    className="w-full rounded-2xl border border-white/10 bg-background/50 p-4 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                    value={shippingData.transit_temperature}
                    onChange={(e) =>
                      setShippingData({
                        ...shippingData,
                        transit_temperature: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>
              <div className="flex gap-4 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
                <ArrowUpRight className="h-5 w-5 shrink-0 text-blue-400" />
                <p className="text-xs font-medium text-blue-400">
                  Initializing real-time tracking link. Once verified, this batch
                  will be marked as "In Transit" on the consumer dashboard.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={closeShippingModal}
                  className="rounded-2xl px-4 py-3 text-sm font-bold text-muted-foreground transition-colors hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-ayur-light py-5 font-extrabold text-ayur-deep shadow-xl transition-transform active:scale-95 sm:w-auto sm:px-8"
                >
                  Authorize Shipment
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <SharedBlockchainVisibility
        title="Distribution Visibility"
        subtitle="Keep shared proof of shipment, in-transit exposure, and recent network activity visible to every stakeholder."
      />
    </div>
  );
}
