"use client";

import React, { useEffect, useMemo, useState } from "react";
import { trackingAPI } from "@/lib/api";
import {
  Activity,
  AlertTriangle,
  Database,
  ShieldCheck,
  Workflow,
} from "lucide-react";

type AnalyticsData = {
  integrity_rate: number;
  total_secured_blocks: number;
  rejected_batches: number;
  total_flags: number;
  stages_distribution: Record<string, number>;
};

type ChainRecord = {
  id: number;
  batch_id: number;
  stage: string;
  current_hash: string;
  timestamp: string;
  data?: Record<string, unknown>;
};

type Props = {
  title?: string;
  subtitle?: string;
};

export default function SharedBlockchainVisibility({
  title = "Blockchain Visibility",
  subtitle = "Shared network telemetry, chain-of-custody logs, and recent trust events.",
}: Props) {
  const [records, setRecords] = useState<ChainRecord[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVisibilityData = async () => {
      setLoading(true);
      try {
        const [recordsRes, analyticsRes] = await Promise.all([
          trackingAPI.getBlockchainRecords(),
          trackingAPI.getAnalyticsData(),
        ]);
        setRecords(recordsRes.data ?? []);
        setAnalytics(analyticsRes.data ?? null);
      } catch (error) {
        console.error("Failed to fetch blockchain visibility data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVisibilityData();
  }, []);

  const topStages = useMemo(() => {
    if (!analytics?.stages_distribution) {
      return [];
    }

    return Object.entries(analytics.stages_distribution)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [analytics]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-2xl font-extrabold">{title}</h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-ayur-light/20 bg-ayur-light/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-ayur-light">
          <Activity className="h-3.5 w-3.5" />
          Live Chain Pulse
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Integrity Rate",
            value: analytics ? `${analytics.integrity_rate}%` : "--",
            icon: ShieldCheck,
            tone: "text-green-400",
          },
          {
            label: "Ledger Blocks",
            value: analytics?.total_secured_blocks ?? "--",
            icon: Database,
            tone: "text-ayur-light",
          },
          {
            label: "Rejected Batches",
            value: analytics?.rejected_batches ?? "--",
            icon: AlertTriangle,
            tone: "text-amber-400",
          },
          {
            label: "Consumer Flags",
            value: analytics?.total_flags ?? "--",
            icon: Workflow,
            tone: "text-blue-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="glass flex items-center justify-between rounded-3xl border-white/5 p-5"
          >
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                {stat.label}
              </p>
              <h4 className={`text-3xl font-extrabold ${stat.tone}`}>{stat.value}</h4>
            </div>
            <div className={`rounded-2xl bg-white/5 p-3 ${stat.tone}`}>
              <stat.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="glass rounded-[2rem] border-white/5 p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-lg font-bold">Recent Ledger Logs</h4>
              <p className="text-xs text-muted-foreground">
                Immutable supply-chain events visible to every role.
              </p>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-sm text-muted-foreground">Loading blockchain activity...</p>
          ) : records.length === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">
              No blockchain events available yet.
            </p>
          ) : (
            <div className="custom-scrollbar max-h-[26rem] space-y-3 overflow-y-auto pr-2">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="rounded-2xl border border-white/5 bg-white/5 p-4"
                >
                  <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-ayur-light/10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-ayur-light">
                        {record.stage}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        Batch #{record.batch_id}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground">
                      {new Date(record.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="truncate text-xs font-mono text-muted-foreground">
                    Hash: {record.current_hash}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass rounded-[2rem] border-white/5 p-6">
          <h4 className="mb-5 text-lg font-bold">Pipeline Distribution</h4>
          {loading || topStages.length === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">
              Stage metrics will appear here once ledger activity is available.
            </p>
          ) : (
            <div className="space-y-5">
              {topStages.map(([stage, count]) => (
                <div key={stage} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                    <span>{stage}</span>
                    <span className="text-ayur-light">{count} batches</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full bg-ayur-light"
                      style={{
                        width: `${Math.max(
                          8,
                          analytics
                            ? (count / Math.max(1, analytics.total_secured_blocks)) * 100
                            : 0
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
