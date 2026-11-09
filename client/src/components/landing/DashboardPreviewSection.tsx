"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Store,
  DollarSign,
  ArrowUpRight,
  Filter,
  Download,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";

export function DashboardPreviewSection() {
  const [timeframe, setTimeframe] = useState<"7D" | "30D" | "90D" | "1Y">("30D");

  const timeframeData = {
    "7D": {
      revenue: "$24,180.00",
      orders: "512",
      growth: "+14.2%",
      path: "M0,120 Q60,110 120,90 T240,60 T360,40 T500,25",
    },
    "30D": {
      revenue: "$128,450.00",
      orders: "2,840",
      growth: "+18.4%",
      path: "M0,130 Q60,105 120,115 T240,75 T360,60 T500,18",
    },
    "90D": {
      revenue: "$384,120.00",
      orders: "8,490",
      growth: "+22.6%",
      path: "M0,140 Q60,120 120,95 T240,80 T360,45 T500,12",
    },
    "1Y": {
      revenue: "$1,420,800.00",
      orders: "31,240",
      growth: "+45.1%",
      path: "M0,135 Q60,110 120,80 T240,70 T360,35 T500,10",
    },
  };

  const currentData = timeframeData[timeframe];

  const recentOrders = [
    {
      id: "DP-10492",
      customer: "Emma Watson",
      store: "Aura Skincare",
      date: "12 mins ago",
      total: "$78.00",
      items: "Rosehip Elixir x 2",
      status: "FULFILLED",
      statusBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      id: "DP-10491",
      customer: "Marcus Vance",
      store: "VoltGear Audio",
      date: "45 mins ago",
      total: "$129.00",
      items: "ANC Studio Earbuds",
      status: "PAID",
      statusBg: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      id: "DP-10490",
      customer: "Sophia Chen",
      store: "Velvet Apparel",
      date: "1 hour ago",
      total: "$164.00",
      items: "Heavyweight Boxy Hoodie",
      status: "PROCESSING",
      statusBg: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      id: "DP-10489",
      customer: "David Miller",
      store: "Aura Skincare",
      date: "2 hours ago",
      total: "$96.00",
      items: "Ceramide Barrier Cream",
      status: "FULFILLED",
      statusBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
  ];

  const topProducts = [
    {
      name: "Wireless ANC Earbuds Pro",
      category: "Electronics",
      store: "VoltGear Audio",
      sold: 842,
      revenue: "$108,618.00",
      margin: "48% Net",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80",
    },
    {
      name: "Rosehip Radiance Botanical Serum",
      category: "Skincare",
      store: "Aura Skincare",
      sold: 710,
      revenue: "$29,820.00",
      margin: "54% Net",
      image: "https://images.unsplash.com/photo-1608248597359-50346a069e25?w=200&q=80",
    },
    {
      name: "Oversized French Terry Hoodie",
      category: "Apparel",
      store: "Velvet Apparel",
      sold: 630,
      revenue: "$47,250.00",
      margin: "41% Net",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&q=80",
    },
  ];

  return (
    <section id="dashboard-preview" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
              <Store className="w-3.5 h-3.5" />
              <span>Merchant Central Console</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
              One Dashboard. Complete Control.
            </h2>

            <p className="text-base sm:text-lg text-slate-600 font-normal">
              Manage inventory, oversee supplier fulfillments, inspect profit margins, and track store velocity across
              all brands from a unified command center.
            </p>
          </div>

          {/* Illustrative Demo Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600 self-start md:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Illustrative merchant console demo</span>
          </div>
        </div>

        {/* Dashboard Frame Mockup */}
        <div className="rounded-3xl border border-slate-200/90 bg-[#F8FAFC] p-4 sm:p-7 shadow-xl space-y-6">
          {/* Top Bar: Search, Store Selector, and Timeframe Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-xs">
                DP
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900">All Stores Overview</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-[#635BFF]">
                  3 Active Tenants
                </span>
              </div>
            </div>

            {/* Timeframe selector tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 text-xs font-bold text-slate-600">
              {(["7D", "30D", "90D", "1Y"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeframe(t)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    timeframe === t ? "bg-white text-slate-900 shadow-xs font-black" : "hover:text-slate-900"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Core Metrics Showcase */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Total Revenue</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{currentData.revenue}</p>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-600">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{currentData.growth}</span>
                <span className="text-slate-400 font-normal">growth</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Total Orders</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{currentData.orders}</p>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-indigo-600">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>100% Routed</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Total Products</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">164</p>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-slate-600">
                <Package className="w-3.5 h-3.5 text-slate-400" />
                <span>Active SKUs</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <p className="text-xs font-semibold text-slate-500">Active Stores</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">3</p>
              <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-purple-600">
                <Store className="w-3.5 h-3.5" />
                <span>Independent Tenants</span>
              </div>
            </div>
          </div>

          {/* Sales Chart & Store Performance Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sales Chart Area */}
            <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Revenue & Profit Progression</h4>
                  <p className="text-xs text-slate-500">Synchronized cross-store sales volume for {timeframe}</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <div className="flex items-center gap-1.5 text-indigo-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#635BFF]" />
                    <span>Gross Revenue</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Supplier Cost Offset</span>
                  </div>
                </div>
              </div>

              {/* Dynamic SVG Chart */}
              <div className="h-52 sm:h-64 w-full pt-4">
                <svg viewBox="0 0 500 160" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="dashChartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#635BFF" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#635BFF" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Grid Lines */}
                  <line x1="0" y1="30" x2="500" y2="30" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="0" y1="130" x2="500" y2="130" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />

                  {/* Area fill */}
                  <motion.path
                    d={`${currentData.path} L500,160 L0,160 Z`}
                    fill="url(#dashChartGrad)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  />

                  {/* Line */}
                  <motion.path
                    d={currentData.path}
                    fill="none"
                    stroke="#635BFF"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />

                  {/* Data points */}
                  <circle cx="500" cy="18" r="4.5" fill="#635BFF" />
                  <circle cx="500" cy="18" r="9" fill="#635BFF" opacity="0.25" className="animate-ping" />
                </svg>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 font-mono pt-3 border-t border-slate-100">
                <span>Start Period</span>
                <span>Midpoint Check</span>
                <span>Current Velocity: {currentData.revenue}</span>
              </div>
            </div>

            {/* Store Performance Distribution */}
            <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-5 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Store Performance</h4>
                <p className="text-xs text-slate-500">Revenue contribution by store tenant</p>

                <div className="space-y-4 mt-6">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-800 mb-1.5">
                      <span>Velvet Apparel</span>
                      <span className="text-indigo-600">$54,320 (42%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-indigo-600 w-[42%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-800 mb-1.5">
                      <span>VoltGear Audio</span>
                      <span className="text-blue-600">$48,150 (37%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-blue-500 w-[37%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-800 mb-1.5">
                      <span>Aura Skincare</span>
                      <span className="text-purple-600">$25,980 (21%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-purple-500 w-[21%]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 flex items-center justify-between">
                <span>Combined Average Margin</span>
                <span className="font-black text-emerald-600">+43.4%</span>
              </div>
            </div>
          </div>

          {/* Bottom Grid: Recent Orders & Top Selling Products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recent Orders Table */}
            <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">Recent Customer Orders</h4>
                <span className="text-xs text-slate-400 font-mono">Live Ingestion</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                      <th className="pb-2.5">Order</th>
                      <th className="pb-2.5">Customer & Store</th>
                      <th className="pb-2.5">Total</th>
                      <th className="pb-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 font-mono font-bold text-slate-900">{ord.id}</td>
                        <td className="py-3">
                          <p className="font-semibold text-slate-800">{ord.customer}</p>
                          <p className="text-[10px] text-slate-400">{ord.store} · {ord.date}</p>
                        </td>
                        <td className="py-3 font-bold text-slate-900">{ord.total}</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${ord.statusBg}`}>
                            {ord.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top-Selling Products */}
            <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">Top-Selling Products</h4>
                <span className="text-xs text-indigo-600 font-semibold">By Sales Velocity</span>
              </div>

              <div className="space-y-3">
                {topProducts.map((prod) => (
                  <div
                    key={prod.name}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                        <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-xs line-clamp-1">{prod.name}</p>
                        <p className="text-[10px] text-slate-500">
                          {prod.store} · {prod.sold} units sold
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-black text-slate-900">{prod.revenue}</p>
                      <span className="text-[10px] font-bold text-emerald-600">{prod.margin}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
