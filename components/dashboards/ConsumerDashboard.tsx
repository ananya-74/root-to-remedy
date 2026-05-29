"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { batchAPI, trackingAPI } from "@/lib/api";
import SharedBlockchainVisibility from "@/components/dashboards/SharedBlockchainVisibility";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Globe,
  QrCode,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

type Batch = {
  id: number;
  batch_number: string;
  herb_name: string;
  herb_location: string;
  current_stage: string;
  status: string;
  is_rejected: boolean;
  potency_index: number;
  created_at: string;
};

type AnalyticsData = {
  integrity_rate: number;
  total_secured_blocks: number;
  rejected_batches: number;
  total_flags: number;
};

export default function ConsumerDashboard({ user }: any) {
  const router = useRouter();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lookupBatchNumber, setLookupBatchNumber] = useState("");
  const [flaggingBatchId, setFlaggingBatchId] = useState<number | null>(null);

  useEffect(() => {
    const fetchConsumerData = async () => {
      setLoading(true);
      try {
        const [batchesRes, analyticsRes] = await Promise.all([
          batchAPI.list(),
          trackingAPI.getAnalyticsData(),
        ]);
        setBatches(batchesRes.data ?? []);
        setAnalytics(analyticsRes.data ?? null);
      } catch (error) {
        console.error("Failed to load consumer dashboard", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConsumerData();
  }, []);

  const liveBatches = useMemo(
    () =>
      batches
        .filter((batch) => !batch.is_rejected)
        .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)),
    [batches]
  );

  const visibleBatches = liveBatches.slice(0, 6);

  const handleVerifyProduct = () => {
    if (!lookupBatchNumber.trim()) return;
    router.push(`/track/${lookupBatchNumber.trim()}`);
  };

  const handleFlagBatch = async (batch: Batch) => {
    const message = window.prompt(
      `Describe the issue you noticed for ${batch.batch_number}.`
    );

    if (!message) return;

    setFlaggingBatchId(batch.id);
    try {
      await trackingAPI.flagBatch(batch.id, message);
      alert("Quality concern recorded on the blockchain. Thank you for reporting it.");
    } catch (error) {
      alert("Failed to submit the quality concern.");
    } finally {
      setFlaggingBatchId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="glass overflow-hidden rounded-[2.5rem] border-white/5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-ayur-light/20 bg-ayur-light/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-ayur-light">
              <ShieldCheck className="h-3.5 w-3.5" />
              Consumer Trust Workspace
            </div>
            <div>
              <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
                Verify every herbal batch before it reaches your home.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Inspired by real traceability needs like batch-level identification,
                chain-of-custody visibility, and consumer safety reporting, this
                workspace helps you validate authenticity and raise concerns quickly.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  label: "Visible Batches",
                  value: batches.length,
                  icon: Globe,
                  tone: "text-ayur-light",
                },
                {
                  label: "Trusted Supply Paths",
                  value: analytics ? `${analytics.integrity_rate}%` : "--",
                  icon: CheckCircle2,
                  tone: "text-green-400",
                },
                {
                  label: "Active Safety Flags",
                  value: analytics?.total_flags ?? "--",
                  icon: ShieldAlert,
                  tone: "text-amber-400",
                },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/5 bg-white/5 p-5">
                  <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-black/10 ${item.tone}`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    {item.label}
                  </p>
                  <h3 className={`mt-2 text-3xl font-extrabold ${item.tone}`}>{item.value}</h3>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/5 bg-black/10 p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-2xl bg-ayur-light/10 p-3 text-ayur-light">
                <ScanSearch className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Batch Verification</h3>
                <p className="text-xs text-muted-foreground">
                  Enter a batch ID from packaging, invoice, or QR label.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                value={lookupBatchNumber}
                onChange={(e) => setLookupBatchNumber(e.target.value)}
                placeholder="Ex: ASH-2024-DEMO"
                className="w-full rounded-2xl border border-white/10 bg-background/80 px-4 py-4 text-sm outline-none transition-all focus:ring-2 focus:ring-ayur-light/30"
              />
              <button
                onClick={handleVerifyProduct}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ayur-light px-5 py-4 font-bold text-ayur-deep shadow-xl transition-all hover:scale-[1.01]"
              >
                <QrCode className="h-5 w-5" />
                Verify Product Trail
              </button>
            </div>

            <div className="mt-6 rounded-2xl border border-ayur-honey/20 bg-ayur-honey/10 p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-ayur-honey">
                Real-Life Use
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Use this before purchase, on delivery, or whenever product smell,
                potency, seal quality, or origin claims feel suspicious.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2.5rem] border border-white/5 bg-card/20 p-6 sm:p-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-2xl font-extrabold">Consumer-Visible Batches</h3>
              <p className="text-sm text-muted-foreground">
                Recently visible products with traceability details and quick action.
              </p>
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-sm text-muted-foreground">Loading product registry...</p>
          ) : visibleBatches.length === 0 ? (
            <p className="py-12 text-sm text-muted-foreground">
              No consumer-visible batches are available yet.
            </p>
          ) : (
            <div className="space-y-4">
              {visibleBatches.map((batch) => (
                <div
                  key={batch.id}
                  className="glass flex flex-col gap-5 rounded-[2rem] border-white/5 p-5 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h4 className="text-lg font-bold">{batch.herb_name}</h4>
                      <span className="rounded-full bg-ayur-light/10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-ayur-light">
                        {batch.batch_number}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{batch.herb_location}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Stage: {batch.current_stage}
                      </span>
                      <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-green-400">
                        Status: {batch.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      onClick={() => router.push(`/track/${batch.batch_number}`)}
                      className="flex items-center justify-center gap-2 rounded-2xl bg-ayur-light px-5 py-3 font-bold text-ayur-deep transition-all hover:scale-[1.01]"
                    >
                      View Proof
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleFlagBatch(batch)}
                      disabled={flaggingBatchId === batch.id}
                      className="rounded-2xl border border-destructive/20 bg-destructive/10 px-5 py-3 font-bold text-destructive transition-all hover:bg-destructive hover:text-white disabled:opacity-50"
                    >
                      {flaggingBatchId === batch.id ? "Submitting..." : "Report Issue"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-[2.5rem] border border-white/5 bg-card/20 p-6">
            <h3 className="text-xl font-extrabold">What Makes This Useful</h3>
            <div className="mt-5 space-y-4">
              {[
                "Verify batch identity before use, especially for premium or high-risk products.",
                "Check supply-stage continuity instead of relying only on packaging claims.",
                "Report smell, contamination, seal, or labeling issues back into the trust system.",
              ].map((point) => (
                <div
                  key={point}
                  className="flex gap-3 rounded-2xl border border-white/5 bg-white/5 p-4"
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ayur-light" />
                  <p className="text-sm text-muted-foreground">{point}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2.5rem] border border-amber-500/20 bg-amber-500/10 p-6">
            <div className="flex gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <h3 className="text-lg font-bold text-amber-300">Consumer Safety Reminder</h3>
                <p className="mt-2 text-sm leading-relaxed text-amber-100/80">
                  If a batch appears rejected, mismatched, or unverifiable, do not
                  consume it. Use the flagging flow to create a visible audit trail.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SharedBlockchainVisibility
        title="Public Blockchain Visibility"
        subtitle="Recent ledger activity, supply-path integrity, and safety signals visible to all stakeholders."
      />
    </div>
  );
}
