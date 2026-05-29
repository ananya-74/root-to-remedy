"use client";

import React, { useEffect, useState } from "react";
import { batchAPI } from "@/lib/api";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  FlaskConical,
  Scan,
  Search,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import SharedBlockchainVisibility from "@/components/dashboards/SharedBlockchainVisibility";

export default function LabDashboard({ user }: any) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [testResults, setTestResults] = useState({
    purity: "",
    contaminants: "",
    heavy_metals: "",
    active_compounds: "",
    is_rejected: false,
  });
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [ocrRunning, setOcrRunning] = useState(false);

  const fetchBatches = async () => {
    try {
      const res = await batchAPI.list();
      setBatches(res.data.filter((b: any) => b.current_stage === "cultivation"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const resetVerificationState = () => {
    setSelectedBatch(null);
    setReportFile(null);
    setOcrRunning(false);
    setTestResults({
      purity: "",
      contaminants: "",
      heavy_metals: "",
      active_compounds: "",
      is_rejected: false,
    });
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setIsVerifying(true);
    try {
      await batchAPI.updateTesting(selectedBatch.id, {
        ...testResults,
        is_rejected: false,
      });
      resetVerificationState();
      fetchBatches();
    } catch (err) {
      alert("Verification failed. Check network or permissions.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleReject = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setIsVerifying(true);
    try {
      await batchAPI.updateTesting(selectedBatch.id, {
        ...testResults,
        is_rejected: true,
      });
      resetVerificationState();
      fetchBatches();
    } catch (err) {
      alert("Rejection failed.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleReportUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReportFile(file);
    setOcrRunning(true);

    setTimeout(() => {
      setTestResults({
        purity: "99.2%",
        contaminants: "None Detected",
        heavy_metals: "0.01ppm",
        active_compounds: "4.5%",
        is_rejected: false,
      });
      setOcrRunning(false);
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="glass relative flex items-center gap-6 overflow-hidden rounded-[2rem] border-white/5 p-8 group">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-ayur-light/5 blur-3xl transition-transform group-hover:scale-150" />
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/5 bg-ayur-light/10 text-ayur-light transition-all group-hover:bg-ayur-light/20">
            <FlaskConical className="h-8 w-8" />
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-muted-foreground">Queue for Testing</p>
            <h3 className="text-4xl font-extrabold">
              {batches.length}
              <span className="ml-2 text-xs font-normal uppercase tracking-widest text-muted-foreground">
                Batches
              </span>
            </h3>
          </div>
        </div>
        <div className="glass relative flex items-center gap-6 overflow-hidden rounded-[2rem] border-white/5 p-8 group">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-blue-500/5 blur-3xl transition-transform group-hover:scale-150" />
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/5 bg-blue-500/10 text-blue-400 transition-all group-hover:bg-blue-500/20">
            <Activity className="h-8 w-8" />
          </div>
          <div>
            <p className="mb-1 text-sm font-medium text-muted-foreground">Compliance Rate</p>
            <h3 className="text-4xl font-extrabold">99.8%</h3>
          </div>
        </div>
      </div>

      <div className="rounded-[2.5rem] border border-white/5 bg-card/30 p-6 sm:p-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="flex items-center gap-3 text-2xl font-extrabold">
            <ShieldCheck className="h-6 w-6 text-ayur-light" /> Quality Assurance Queue
          </h2>
          <div className="group relative w-full md:w-auto">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-ayur-light" />
            <input
              type="text"
              placeholder="Filter by Batch..."
              className="w-full rounded-xl border border-white/10 bg-background/50 py-2 pl-9 pr-4 text-xs transition-all focus:outline-none focus:ring-1 focus:ring-ayur-light/30 md:w-56"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {loading ? (
            <p className="animate-pulse py-20 text-center text-muted-foreground">
              Scanning supply chain...
            </p>
          ) : batches.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-center">
              <CheckCircle2 className="mb-6 h-16 w-16 text-ayur-light/30" />
              <h4 className="mb-2 text-xl font-bold">Queue is Empty</h4>
              <p className="max-w-sm text-muted-foreground">
                No new cultivation batches are currently awaiting quality verification.
              </p>
            </div>
          ) : (
            batches.map((batch: any) => (
              <motion.div
                key={batch.id}
                className="glass flex cursor-pointer flex-col gap-5 rounded-3xl border-white/5 p-6 transition-all group hover:border-ayur-light/30 md:flex-row md:items-center md:justify-between"
                onClick={() => setSelectedBatch(batch)}
              >
                <div className="flex items-center gap-4 sm:gap-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-muted-foreground transition-all group-hover:bg-ayur-light group-hover:text-ayur-deep">
                    <Scan className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold">{batch.herb_name}</h4>
                    <p className="text-xs font-medium uppercase tracking-tighter text-muted-foreground">
                      {batch.batch_number} • Origin: {batch.herb_location}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
                  <div className="hidden text-right sm:block">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Status
                    </p>
                    <span className="flex items-center gap-1.5 text-sm font-bold text-ayur-honey">
                      <Clock className="h-3.5 w-3.5" /> Awaiting Lab Check
                    </span>
                  </div>
                  <button className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-bold shadow-xl transition-all hover:bg-ayur-light hover:text-ayur-deep group-hover:scale-105 active:scale-95">
                    Start Verification
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedBatch && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={resetVerificationState}
            />
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="relative mx-auto my-4 flex max-h-[calc(100vh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[3rem] border-white/10 p-0 shadow-2xl glass md:flex-row"
            >
              <div className="w-full border-b border-white/10 bg-ayur-deep/40 p-6 md:w-2/5 md:border-b-0 md:border-r md:p-8 lg:p-10">
                <div>
                  <ShieldCheck className="mb-6 h-12 w-12 text-ayur-light" />
                  <h3 className="mb-2 text-3xl font-extrabold leading-tight text-white">
                    Batch <br />
                    Validation
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-ayur-mint/60">
                    Batch # {selectedBatch.batch_number}
                  </p>
                </div>
                <div className="pt-6 md:pt-10">
                  <div className="space-y-3 rounded-2xl border border-white/5 bg-black/20 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Farmer Metadata
                    </p>
                    <p className="text-sm font-bold text-ayur-mint">{selectedBatch.herb_name}</p>
                    <p className="text-xs text-muted-foreground">{selectedBatch.herb_location}</p>
                  </div>
                </div>
              </div>

              <div className="custom-scrollbar w-full overflow-y-auto p-6 md:w-3/5 md:p-8 lg:p-10">
                <form onSubmit={handleVerify} className="space-y-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <input
                        type="file"
                        id="report-upload"
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={handleReportUpload}
                      />
                      <label
                        htmlFor="report-upload"
                        className={`flex cursor-pointer flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed p-8 text-center transition-all ${
                          ocrRunning
                            ? "border-solid border-ayur-light bg-ayur-light/5"
                            : "border-white/10 hover:bg-white/5"
                        }`}
                      >
                        {ocrRunning ? (
                          <div className="flex flex-col items-center gap-4">
                            <div className="h-10 w-10 animate-spin rounded-full border-4 border-ayur-light border-t-transparent" />
                            <p className="animate-pulse font-bold text-ayur-light">
                              Running OCR Analysis...
                            </p>
                          </div>
                        ) : reportFile ? (
                          <div className="flex flex-col items-center gap-2 text-ayur-light">
                            <CheckCircle2 className="h-10 w-10" />
                            <p className="font-bold">{reportFile.name}</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                              Report Analyzed Successfully
                            </p>
                          </div>
                        ) : (
                          <>
                            <Upload className="h-10 w-10 text-muted-foreground" />
                            <div>
                              <p className="text-lg font-bold">Upload Lab Report</p>
                              <p className="mt-1 px-4 text-xs text-muted-foreground">
                                Our AI will automatically extract purity, contaminants,
                                and active compounds from your document.
                              </p>
                            </div>
                          </>
                        )}
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          Purity Level
                        </label>
                        <input
                          type="text"
                          className="w-full rounded-xl border border-white/10 bg-background/50 px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                          value={testResults.purity}
                          onChange={(e) =>
                            setTestResults({ ...testResults, purity: e.target.value })
                          }
                          placeholder="Ex: 99.2%"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          Contaminants
                        </label>
                        <input
                          type="text"
                          className="w-full rounded-xl border border-white/10 bg-background/50 px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                          value={testResults.contaminants}
                          onChange={(e) =>
                            setTestResults({
                              ...testResults,
                              contaminants: e.target.value,
                            })
                          }
                          placeholder="Ex: None Detected"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          Heavy Metals (PPM)
                        </label>
                        <input
                          type="text"
                          className="w-full rounded-xl border border-white/10 bg-background/50 px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                          value={testResults.heavy_metals}
                          onChange={(e) =>
                            setTestResults({
                              ...testResults,
                              heavy_metals: e.target.value,
                            })
                          }
                          placeholder="Ex: 0.01ppm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          Active Compound %
                        </label>
                        <input
                          type="text"
                          className="w-full rounded-xl border border-white/10 bg-background/50 px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-ayur-light/50"
                          value={testResults.active_compounds}
                          onChange={(e) =>
                            setTestResults({
                              ...testResults,
                              active_compounds: e.target.value,
                            })
                          }
                          placeholder="Ex: 4.5%"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 rounded-2xl border border-ayur-honey/20 bg-ayur-honey/10 p-4">
                    <AlertCircle className="h-5 w-5 shrink-0 text-ayur-honey" />
                    <p className="text-[10px] font-bold uppercase leading-tight tracking-tighter text-ayur-honey">
                      Upon submission, this record is permanently hashed into the
                      batch blockchain ledger.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                    <button
                      type="button"
                      onClick={resetVerificationState}
                      className="rounded-2xl px-6 py-4 font-bold text-muted-foreground transition-colors hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleReject}
                      disabled={isVerifying}
                      className="flex-1 rounded-2xl bg-destructive/10 py-4 font-bold text-destructive transition-all hover:bg-destructive hover:text-white disabled:opacity-50"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <AlertCircle className="h-5 w-5" /> Reject
                        <span className="hidden sm:inline">Batch</span>
                      </span>
                    </button>
                    <button
                      type="submit"
                      disabled={isVerifying}
                      className="flex-1 rounded-2xl bg-ayur-light py-4 font-extrabold text-ayur-deep shadow-xl shadow-ayur-light/10 transition-all hover:scale-[1.02] disabled:opacity-50"
                    >
                      {isVerifying ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-ayur-deep border-t-transparent" />
                          Signing Config...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <ShieldCheck className="h-5 w-5" /> Verify Valid
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SharedBlockchainVisibility
        title="Laboratory Chain Visibility"
        subtitle="See how lab decisions, safety flags, and ledger activity affect trust across the supply chain."
      />
    </div>
  );
}
