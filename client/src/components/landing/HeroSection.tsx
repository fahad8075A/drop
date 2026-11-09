"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShoppingBag,
  Store,
  Layers,
  CheckCircle2,
  Zap,
  ShieldCheck,
  PackageCheck,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";

export function HeroSection() {
  const handleScrollToFeatures = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.querySelector("#features");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="hero"
      className="relative pt-8 sm:pt-16 pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-white via-slate-50/50 to-[#F8FAFC]"
    >
      {/* Background Ambient Glows & Subtle Pattern */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-br from-[#635BFF]/12 via-[#3B82F6]/8 to-[#8B5CF6]/10 blur-3xl rounded-full" />
        <div className="absolute top-32 -left-48 w-96 h-96 bg-indigo-500/10 blur-3xl rounded-full" />
        <div className="absolute top-48 -right-48 w-96 h-96 bg-blue-500/10 blur-3xl rounded-full" />
        {/* Subtle grid dots overlay */}
        <div
          className="absolute inset-0 opacity-[0.25]"
          style={{
            backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Top Announcement Pill */}
        <div className="flex justify-center mb-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-indigo-100 shadow-sm shadow-indigo-500/5 backdrop-blur-sm text-xs font-semibold text-slate-700"
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#635BFF] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#635BFF]"></span>
            </span>
            <span className="text-slate-800 font-bold">New: DropPilot AI Storefront Engine 2.0</span>
            <span className="hidden sm:inline text-slate-400">·</span>
            <span className="hidden sm:inline text-[#635BFF] font-medium">Prompt to Live Store in Seconds</span>
          </motion.div>
        </div>

        {/* Main Hero Header */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 leading-[1.08]"
          >
            Your Entire Dropshipping Business.{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#635BFF] via-[#4f46e5] to-[#3B82F6]">
              One Powerful Platform.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed"
          >
            Build your online store, discover products, automate operations, and grow your ecommerce business — all
            from one intelligent platform.
          </motion.p>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2"
          >
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#635BFF] via-[#554aff] to-[#3B82F6] hover:opacity-95 shadow-lg shadow-indigo-600/25 hover:shadow-xl hover:shadow-indigo-600/35 transition-all duration-200 active:scale-[0.98]"
            >
              <span>Start Building for Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href="#features"
              onClick={handleScrollToFeatures}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all duration-200"
            >
              <Sparkles className="w-4 h-4 text-[#635BFF]" />
              <span>Explore Features</span>
            </a>
          </motion.div>

          {/* Trust Text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-xs sm:text-sm font-medium text-slate-500 pt-1"
          >
            No coding required. Build, launch, and scale with confidence.
          </motion.p>
        </div>

        {/* Floating Ecommerce Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="relative mt-12 sm:mt-16"
        >
          {/* Ambient Glow behind mockup */}
          <div className="absolute -inset-1 bg-gradient-to-r from-[#635BFF]/20 via-[#3B82F6]/20 to-[#8B5CF6]/20 rounded-3xl blur-xl opacity-70 transform -translate-y-2" />

          {/* Main Dashboard Window Container */}
          <div className="relative rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/10 overflow-hidden">
            {/* Window Chrome Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                <div className="hidden sm:flex items-center gap-2 ml-4 px-3 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-mono text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                  <span>app.droppilot.com/dashboard/overview</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold text-slate-500 hidden md:inline">
                  Tenant: <strong className="text-slate-800">Aura Global Group</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-[#635BFF]">
                  <Sparkles className="w-3 h-3" />
                  <span>AI Copilot Active</span>
                </span>
              </div>
            </div>

            {/* Dashboard Content Interior */}
            <div className="p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50/40">
              {/* Top Stats Cards Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                    <span>Total Revenue</span>
                    <span className="p-1 rounded-md bg-indigo-50 text-[#635BFF]">
                      <TrendingUp className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">$84,290.00</p>
                  <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                    <span>+24.5%</span>
                    <span className="text-slate-400 font-normal">vs last month</span>
                  </p>
                </div>

                <div className="p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                    <span>Total Orders</span>
                    <span className="p-1 rounded-md bg-blue-50 text-[#3B82F6]">
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">1,842</p>
                  <p className="text-[11px] font-bold text-indigo-600 flex items-center gap-1 mt-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>100% Auto-Fulfill</span>
                  </p>
                </div>

                <div className="p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                    <span>Active Stores</span>
                    <span className="p-1 rounded-md bg-purple-50 text-[#8B5CF6]">
                      <Store className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">3 Stores</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-1">
                    Multi-tenant isolated
                  </p>
                </div>

                <div className="p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                    <span>Avg Profit Margin</span>
                    <span className="p-1 rounded-md bg-emerald-50 text-emerald-600">
                      <Zap className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 mt-2">42.8%</p>
                  <p className="text-[11px] font-semibold text-emerald-600 mt-1">
                    +$36,076 Net Profit
                  </p>
                </div>
              </div>

              {/* Middle Section: Chart & Orders Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Visual Sales Chart Mockup */}
                <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Gross Sales Analytics</h4>
                      <p className="text-xs text-slate-500">Real-time revenue tracked across connected stores</p>
                    </div>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                      <span>30 Days</span>
                    </div>
                  </div>

                  {/* SVG Chart Graphic */}
                  <div className="h-44 sm:h-52 w-full pt-4">
                    <svg viewBox="0 0 500 150" className="w-full h-full overflow-visible">
                      <defs>
                        <linearGradient id="heroChartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#635BFF" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#635BFF" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {/* Grid lines */}
                      <line x1="0" y1="30" x2="500" y2="30" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="75" x2="500" y2="75" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                      <line x1="0" y1="120" x2="500" y2="120" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />

                      {/* Area Fill */}
                      <path
                        d="M0,120 Q50,95 100,105 T200,65 T300,75 T400,35 T500,20 L500,145 L0,145 Z"
                        fill="url(#heroChartGrad)"
                      />
                      {/* Trend Curve */}
                      <path
                        d="M0,120 Q50,95 100,105 T200,65 T300,75 T400,35 T500,20"
                        fill="none"
                        stroke="#635BFF"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Highlighted Pulse Pin */}
                      <circle cx="400" cy="35" r="5" fill="#635BFF" />
                      <circle cx="400" cy="35" r="10" fill="#635BFF" opacity="0.25" className="animate-ping" />
                    </svg>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100">
                    <span>Oct 01</span>
                    <span>Oct 08</span>
                    <span>Oct 15</span>
                    <span>Oct 22</span>
                    <span>Oct 30</span>
                  </div>
                </div>

                {/* Orders Overview & Top Products */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">Live Supplier Fulfillment</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Active Sync
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 text-xs">
                      <div className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#635BFF] font-bold text-xs">
                            SK
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">Ceramic Serum Dispenser</p>
                            <p className="text-[10px] text-slate-400">Aura Skincare · Order #8921</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                            FULFILLED
                          </span>
                          <p className="text-[10px] text-slate-500 font-medium mt-0.5">+$34.20 net</p>
                        </div>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#3B82F6] font-bold text-xs">
                            VG
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">Wireless ANC Earbuds</p>
                            <p className="text-[10px] text-slate-400">VoltGear Tech · Order #8920</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold text-[10px]">
                            SUPPLIER DISPATCH
                          </span>
                          <p className="text-[10px] text-slate-500 font-medium mt-0.5">+$52.00 net</p>
                        </div>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-[#8B5CF6] font-bold text-xs">
                            VT
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">Oversized Heavyweight Hoodie</p>
                            <p className="text-[10px] text-slate-400">Velvet Apparel · Order #8919</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                            PROCESSING
                          </span>
                          <p className="text-[10px] text-slate-500 font-medium mt-0.5">+$41.80 net</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Micro-Card 1: AI Generator (Framer Motion Float) */}
          <motion.div
            animate={{
              y: [-6, 6, -6],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="hidden sm:flex absolute -bottom-6 -left-4 lg:-left-6 items-center gap-3 p-3.5 pr-5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl shadow-indigo-900/10 z-10"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#635BFF] to-[#3B82F6] flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">AI Storefront Generated</p>
              <p className="text-[11px] text-slate-500">Skincare Store published in 28s</p>
            </div>
          </motion.div>

          {/* Floating Micro-Card 2: Supplier Sync (Framer Motion Float) */}
          <motion.div
            animate={{
              y: [6, -6, 6],
            }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="hidden sm:flex absolute -top-6 -right-2 lg:-right-6 items-center gap-3 p-3.5 pr-5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl shadow-indigo-900/10 z-10"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-sm">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Supplier Sourcing Synced</p>
              <p className="text-[11px] text-slate-500">1,400+ SKUs active & stock monitored</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
