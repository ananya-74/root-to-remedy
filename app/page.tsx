"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Factory,
  FlaskConical,
  Leaf,
  ScanQrCode,
  Search,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Html5Qrcode } from "html5-qrcode";

export default function Home() {
  const [searchId, setSearchId] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [scannerError, setScannerError] = useState("");
  const [scannerReady, setScannerReady] = useState(false);
  const router = useRouter();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerElementId = "reader";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId) {
      router.push(`/track/${searchId}`);
    }
  };

  const closeScanner = async () => {
    setShowScanner(false);
    setScannerReady(false);
    setScannerError("");

    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch (error) {
        console.error("Failed to stop scanner cleanly", error);
      } finally {
        scannerRef.current = null;
      }
    }
  };

  useEffect(() => {
    if (!showScanner) {
      return;
    }

    let cancelled = false;

    const startScanner = async () => {
      setScannerReady(false);
      setScannerError("");

      try {
        const scanner = new Html5Qrcode(scannerElementId);
        scannerRef.current = scanner;

        const onScanSuccess = async (decodedText: string) => {
          await closeScanner();
          router.push(`/track/${decodedText}`);
        };

        const onScanFailure = () => {
          // Quiet on purpose: continuous QR scanning emits frequent parse misses.
        };

        try {
          await scanner.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            onScanSuccess,
            onScanFailure
          );
        } catch {
          const cameras = await Html5Qrcode.getCameras();
          if (!cameras.length) {
            throw new Error("No camera device was found on this system.");
          }

          await scanner.start(
            { deviceId: { exact: cameras[0].id } },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            onScanSuccess,
            onScanFailure
          );
        }

        if (!cancelled) {
          setScannerReady(true);
        }
      } catch (error) {
        console.error("Camera scanner failed to start", error);
        if (!cancelled) {
          setScannerError(
            "Camera access failed. Allow camera permission in the browser, use HTTPS or localhost, and make sure another app is not already using the camera."
          );
        }
      }
    };

    const timer = window.setTimeout(() => {
      void startScanner();
    }, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      void closeScanner();
    };
  }, [showScanner, router]);

  return (
    <div className="min-h-screen bg-background transition-colors">
      <AnimatePresence>
        {showScanner && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-6 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass relative w-full max-w-lg overflow-hidden rounded-[3rem] border-white/20 p-8 shadow-2xl"
            >
              <button
                onClick={() => void closeScanner()}
                className="absolute right-6 top-6 z-10 rounded-full bg-white/5 p-3 transition-all hover:bg-white/10"
              >
                <X className="h-6 w-6" />
              </button>
              <div className="mb-8 text-center">
                <ScanQrCode className="mx-auto mb-4 h-12 w-12 text-ayur-light" />
                <h3 className="text-2xl font-extrabold">Scan QR Code</h3>
                <p className="text-sm text-muted-foreground">
                  Align the product QR code within the frame
                </p>
              </div>
              <div
                id={scannerElementId}
                className="overflow-hidden rounded-3xl border border-white/10 bg-black/40"
              />
              {!scannerReady && !scannerError && (
                <p className="mt-6 text-center text-xs font-bold uppercase tracking-widest text-ayur-light/60">
                  Requesting camera access...
                </p>
              )}
              {scannerError && (
                <div className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
                  {scannerError}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <nav className="glass fixed left-0 right-0 top-0 z-50 mx-auto mt-4 flex max-w-7xl items-center justify-between rounded-2xl px-6 py-4 shadow-xl">
        <div className="flex items-center gap-2">
          <div className="animate-pulse-slow flex h-10 w-10 items-center justify-center rounded-lg bg-ayur-light shadow-lg">
            <Leaf className="h-6 w-6 text-ayur-deep" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-ayur-light">
            Root<span className="text-ayur-honey">to</span>Remedy
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/auth/login" className="text-sm font-medium transition-colors hover:text-ayur-light">
            Login
          </Link>
          <Link
            href="/auth/signup"
            className="rounded-full bg-ayur-light px-5 py-2 text-sm font-semibold text-ayur-deep shadow-md transition-all hover:bg-white active:scale-95"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <main className="container mx-auto flex flex-col items-center px-6 pb-20 pt-44 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-ayur-light/20 bg-ayur-deep/30 px-3 py-1 text-xs font-semibold text-ayur-light">
            <ShieldCheck className="h-3.5 w-3.5" />
            Blockchain-Based Ayurvedic Traceability
          </div>
          <h1 className="mb-6 text-5xl font-extrabold leading-tight md:text-7xl">
            Ensuring{" "}
            <span className="text-ayur-light underline decoration-ayur-honey decoration-4 underline-offset-8">
              Purity
            </span>{" "}
            From <br />
            <span className="text-ayur-honey">Root</span> to Every{" "}
            <span className="text-ayur-light">Remedy</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            The world's first decentralized supply chain system for Ayurvedic
            herbs. Track your product's journey from cultivation to consumer with
            immutable blockchain verification.
          </p>

          <div className="relative mx-auto mb-16 h-20 max-w-2xl">
            <form
              onSubmit={handleSearch}
              className="group flex h-full items-center overflow-hidden rounded-2xl border-2 border-primary/20 bg-card p-2 shadow-2xl transition-all focus-within:border-primary dark:border-white/10"
            >
              <button
                type="button"
                className="cursor-pointer pl-4 text-ayur-light transition-transform hover:scale-110 group-hover:text-ayur-honey"
                onClick={() => setShowScanner(true)}
              >
                <ScanQrCode className="h-8 w-8" />
              </button>
              <input
                type="text"
                placeholder="Enter Product ID or Batch Number..."
                className="flex-1 border-none bg-transparent px-6 py-3 text-lg font-medium outline-none"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
              />
              <button
                type="submit"
                className="flex h-full items-center gap-2 rounded-xl bg-primary px-8 py-3 font-bold text-primary-foreground shadow-lg transition-all hover:bg-ayur-light hover:text-ayur-deep active:scale-95"
              >
                <Search className="h-5 w-5" />
                Track
              </button>
            </form>
            <div className="mt-3 flex justify-center gap-4 text-xs text-muted-foreground">
              <span>
                Try:{" "}
                <span
                  className="cursor-pointer text-ayur-light"
                  onClick={() => setSearchId("ASH-2024-DEMO")}
                >
                  ASH-2024-DEMO
                </span>
              </span>
              <span>•</span>
              <button
                type="button"
                onClick={() => setShowScanner(true)}
                className="flex items-center gap-1.5 transition-colors hover:text-ayur-light"
              >
                <ScanQrCode className="h-3 w-3" /> Use Camera Scanner
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid w-full max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Leaf,
              title: "Farmed with Care",
              desc: "Digital records of soil, weather, and cultivation practices.",
              color: "text-ayur-light",
            },
            {
              icon: FlaskConical,
              title: "Lab Verified",
              desc: "OCR-based extraction of lab results ensuring 100% purity.",
              color: "text-ayur-honey",
            },
            {
              icon: ShieldCheck,
              title: "Blockchain Secured",
              desc: "No record can be edited or deleted once uploaded.",
              color: "text-blue-400",
            },
            {
              icon: Truck,
              title: "Real-time Tracking",
              desc: "Scan QR codes to see the full journey of your medicine.",
              color: "text-purple-400",
            },
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -10 }}
              className="glass group rounded-3xl border-white/5 p-8 text-left shadow-lg"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5 transition-all group-hover:bg-ayur-light/20">
                <feature.icon className={`h-7 w-7 ${feature.color}`} />
              </div>
              <h3 className="mb-3 text-xl font-bold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>

        <section className="mt-32 w-full max-w-7xl">
          <h2 className="mb-16 text-3xl font-bold md:text-5xl">
            Trusted by the Entire Ecosystem
          </h2>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
            {[
              { name: "Farmers", icon: Leaf },
              { name: "Laboratories", icon: FlaskConical },
              { name: "Manufacturers", icon: Factory },
              { name: "Distributors", icon: Truck },
              { name: "Consumers", icon: ShieldCheck },
            ].map((role) => (
              <div key={role.name} className="group flex flex-col items-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-card shadow-inner transition-all group-hover:bg-ayur-light/10">
                  <role.icon className="h-10 w-10 text-muted-foreground/30 transition-all group-hover:text-ayur-light" />
                </div>
                <span className="font-semibold text-muted-foreground transition-all group-hover:text-white">
                  {role.name}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-6 py-12">
        <div className="container mx-auto flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2 grayscale transition-all group-hover:grayscale-0">
            <span className="text-xl font-bold text-muted-foreground">Root to Remedy.</span>
          </div>
          <div className="flex gap-8 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary">
              Terms
            </a>
            <a href="#" className="hover:text-primary">
              Policy
            </a>
            <a href="#" className="hover:text-primary">
              Security
            </a>
          </div>
          <p className="text-xs text-muted-foreground">© 2024 Root to Remedy. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
