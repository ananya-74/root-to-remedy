"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  Database,
  Globe,
  LayoutDashboard,
  Leaf,
  LogOut,
  Search,
  ShieldCheck,
} from "lucide-react";
import { trackingAPI } from "@/lib/api";
import FarmerDashboard from "@/components/dashboards/FarmerDashboard";
import LabDashboard from "@/components/dashboards/LabDashboard";
import ManufacturerDashboard from "@/components/dashboards/ManufacturerDashboard";
import DistributorDashboard from "@/components/dashboards/DistributorDashboard";
import AdminDashboard from "@/components/dashboards/AdminDashboard";
import ConsumerDashboard from "@/components/dashboards/ConsumerDashboard";

const SidebarItem = ({ icon: Icon, label, active = false, onClick }: any) => (
  <div
    onClick={onClick}
    className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 transition-all ${
      active
        ? "scale-[1.02] bg-ayur-light font-bold text-ayur-deep shadow-lg"
        : "text-muted-foreground hover:bg-white/5 hover:text-white"
    }`}
  >
    <Icon className="h-5 w-5 transition-transform group-hover:scale-110" />
    <span className="text-sm">{label}</span>
  </div>
);

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [blockchainRecords, setBlockchainRecords] = useState([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isDataLoading, setIsDataLoading] = useState(false);

  useEffect(() => {
    if (activeTab === "Blockchain Records") {
      fetchBlockchain();
    } else if (activeTab === "Analytics") {
      fetchAnalytics();
    }
  }, [activeTab]);

  const fetchBlockchain = async () => {
    setIsDataLoading(true);
    try {
      const res = await trackingAPI.getBlockchainRecords();
      setBlockchainRecords(res.data);
    } catch (err) {
      console.error("Failed to fetch blockchain records:", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    setIsDataLoading(true);
    try {
      const res = await trackingAPI.getAnalyticsData();
      setAnalyticsData(res.data);
    } catch (err) {
      console.error("Failed to fetch analytics data:", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <div className="flex h-16 w-16 animate-bounce items-center justify-center rounded-2xl bg-ayur-light shadow-2xl">
          <Leaf className="h-8 w-8 text-ayur-deep" />
        </div>
        <p className="mt-6 animate-pulse font-medium text-muted-foreground">
          Initializing Secure Session...
        </p>
      </div>
    );
  }

  const renderDashboard = () => {
    if (activeTab === "Blockchain Records") {
      return (
        <div className="glass min-h-[500px] rounded-[3rem] border-white/5 p-6 sm:p-8 lg:p-12">
          <div className="mb-10 flex items-center justify-between gap-4">
            <div>
              <h3 className="flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
                <Database className="h-8 w-8 text-ayur-light" /> Immutable Ledger
              </h3>
              <p className="mt-2 text-muted-foreground">
                Live synchronization with decentralized Ayurvedic nodes.
              </p>
            </div>
            <button
              onClick={fetchBlockchain}
              className="rounded-xl border border-white/10 bg-white/5 p-3 transition-all hover:bg-white/10"
            >
              <Activity
                className={`h-5 w-5 ${isDataLoading ? "animate-spin text-ayur-light" : ""}`}
              />
            </button>
          </div>

          {isDataLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-ayur-light border-t-transparent" />
              <p className="font-medium text-muted-foreground">
                Validating Chain Integrity...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {blockchainRecords.map((record: any) => (
                <div
                  key={record.id}
                  className="group relative overflow-hidden rounded-2xl border border-white/5 bg-white/5 p-6 transition-all hover:border-ayur-light/20"
                >
                  <div className="absolute right-0 top-0 h-full w-1 bg-ayur-light/20 transition-all group-hover:bg-ayur-light" />
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="rounded bg-ayur-light/10 px-2 py-0.5 text-xs font-bold uppercase tracking-widest text-ayur-light">
                          Block #{record.id + 1024}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {new Date(record.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold">
                        Stage: {record.stage.toUpperCase()}
                      </h4>
                      <p className="max-w-md truncate font-mono text-xs text-muted-foreground">
                        Hash: {record.current_hash}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-[10px] font-bold text-green-400">
                        VERIFIED
                      </div>
                      <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold italic text-muted-foreground">
                        Batch ID: {record.batch_id}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (activeTab === "Analytics") {
      return (
        <div className="glass min-h-[500px] rounded-[3rem] border-white/5 p-6 sm:p-8 lg:p-12">
          <div className="mb-10">
            <h3 className="flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
              <BarChart3 className="h-8 w-8 text-blue-400" /> Supply Chain Analytics
            </h3>
            <p className="mt-2 text-muted-foreground">
              Real-time performance and integrity metrics across the ecosystem.
            </p>
          </div>

          {isDataLoading || !analyticsData ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-400 border-t-transparent" />
              <p className="font-medium text-muted-foreground">
                Aggregating Global Metrics...
              </p>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[
                  {
                    label: "Network Integrity",
                    value: `${analyticsData.integrity_rate}%`,
                    icon: ShieldCheck,
                    color: "text-green-400",
                  },
                  {
                    label: "Total Blocks Hashed",
                    value: analyticsData.total_secured_blocks,
                    icon: Database,
                    color: "text-ayur-light",
                  },
                  {
                    label: "Rejected Batches",
                    value: analyticsData.rejected_batches,
                    icon: AlertCircle,
                    color: "text-white",
                    iconColor: "text-red-400",
                  },
                ].map((stat: any, i) => (
                  <div
                    key={i}
                    className="group relative overflow-hidden rounded-[2rem] border border-white/5 bg-white/5 p-8"
                  >
                    <div className="relative z-10">
                      <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">
                        {stat.label}
                      </p>
                      <h4 className={`text-4xl font-extrabold ${stat.color}`}>
                        {stat.value}
                      </h4>
                    </div>
                    <stat.icon
                      className={`absolute -bottom-4 -right-4 h-24 w-24 opacity-5 ${
                        stat.iconColor || stat.color
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="rounded-[2rem] border border-white/5 bg-white/5 p-8">
                  <h4 className="mb-6 text-lg font-bold">Pipeline Distribution</h4>
                  <div className="space-y-6">
                    {Object.entries(analyticsData.stages_distribution).map(
                      ([stage, count]: any) => (
                        <div key={stage} className="space-y-2">
                          <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                            <span>{stage}</span>
                            <span className="text-ayur-light">{count} Batches</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                            <div
                              className="h-full bg-ayur-light transition-all duration-1000"
                              style={{
                                width: `${(count / (analyticsData.total_secured_blocks || 1)) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center rounded-[2rem] border border-ayur-light/10 bg-ayur-light/5 p-8 text-center">
                  <Globe className="mb-6 h-16 w-16 text-ayur-light/20" />
                  <h4 className="mb-2 text-2xl font-bold">Global Impact</h4>
                  <p className="max-w-xs text-sm text-muted-foreground">
                    Our blockchain protocol has successfully secured the
                    authenticity of Ayurvedic products across 4 continents and 12
                    regions.
                  </p>
                  <div className="mt-8 rounded-xl bg-ayur-light px-6 py-3 font-bold text-ayur-deep shadow-lg">
                    View Node Map
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeTab === "Notifications") {
      return (
        <div className="glass flex min-h-[500px] flex-col items-center justify-center rounded-[3rem] border-white/5 p-12 text-center">
          <Bell className="mb-6 h-20 w-20 text-ayur-honey/20" />
          <h3 className="mb-2 text-2xl font-bold">Notifications</h3>
          <p className="text-muted-foreground">
            You are all caught up! No critical alerts from the blockchain
            currently.
          </p>
        </div>
      );
    }

    switch (user.role) {
      case "farmer":
        return <FarmerDashboard user={user} />;
      case "laboratory":
        return <LabDashboard user={user} />;
      case "manufacturer":
        return <ManufacturerDashboard user={user} />;
      case "distributor":
        return <DistributorDashboard user={user} />;
      case "admin":
        return <AdminDashboard user={user} />;
      case "consumer":
        return <ConsumerDashboard user={user} />;
      default:
        return <div className="p-12 text-center text-muted-foreground">Initializing dashboard...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="fixed z-40 hidden h-full w-72 flex-col border-r border-white/5 p-6 glass lg:flex">
        <div className="mb-12 flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ayur-light">
            <Leaf className="h-5 w-5 text-ayur-deep" />
          </div>
          <span className="text-lg font-bold tracking-tight">Root to Remedy</span>
        </div>

        <div className="flex-1 space-y-2">
          <SidebarItem
            icon={LayoutDashboard}
            label="Overview"
            active={activeTab === "Overview"}
            onClick={() => setActiveTab("Overview")}
          />
          <SidebarItem
            icon={ShieldCheck}
            label="Blockchain Records"
            active={activeTab === "Blockchain Records"}
            onClick={() => setActiveTab("Blockchain Records")}
          />
          <SidebarItem
            icon={BarChart3}
            label="Analytics"
            active={activeTab === "Analytics"}
            onClick={() => setActiveTab("Analytics")}
          />
          <SidebarItem
            icon={Bell}
            label="Notifications"
            active={activeTab === "Notifications"}
            onClick={() => setActiveTab("Notifications")}
          />
        </div>

        <div className="mt-6 space-y-4 border-t border-white/5 pt-6">
          <div className="flex items-center gap-4 rounded-2xl border border-white/5 bg-white/5 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ayur-light/20 font-bold text-ayur-light">
              {user.full_name[0]}
            </div>
            <div className="overflow-hidden">
              <p className="truncate text-sm font-bold">{user.full_name}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {user.role}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium text-red-400 transition-all hover:bg-red-500/10"
          >
            <LogOut className="h-5 w-5" />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 pt-5 sm:p-6 lg:ml-72 lg:p-8 lg:pt-6">
        <header className="mt-2 mb-8 flex flex-col gap-4 px-1 lg:mt-4 lg:mb-10 lg:flex-row lg:items-center lg:justify-between lg:px-2">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome, {user.full_name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-muted-foreground">
              Status:{" "}
              <span className="font-bold text-ayur-light">
                Connected to Blockchain Node
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:gap-4">
            <div className="group relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-ayur-light" />
              <input
                type="text"
                placeholder="Track ID (Ex: ASH-001)..."
                className="w-full min-w-0 rounded-xl border border-white/5 bg-card py-2 pl-10 pr-4 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-ayur-light/30 sm:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery) {
                    router.push(`/track/${searchQuery}`);
                  }
                }}
              />
            </div>
            <div className="glass flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-all hover:bg-white/10">
              <Bell className="h-5 w-5" />
            </div>
          </div>
        </header>

        {renderDashboard()}
      </main>
    </div>
  );
}
