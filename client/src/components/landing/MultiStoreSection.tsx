"use client";

import React from "react";
import Link from "next/link";
import {
  Layers,
  Store,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Globe,
  Database,
  Lock,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { motion } from "framer-motion";

export function MultiStoreSection() {
  const stores = [
    {
      type: "Fashion Store",
      name: "Velvet & Thread",
      domain: "velvet.droppilot.com",
      status: "Active",
      statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      orders: "1,240",
      revenue: "$54,320.00",
      growth: "+22.4%",
      niche: "Minimal Apparel & Editorial Lookbooks",
      accent: "from-indigo-600 to-indigo-800",
      badge: "Apparel Brand",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80",
    },
    {
      type: "Electronics Store",
      name: "VoltGear Audio",
      domain: "voltgear.droppilot.com",
      status: "Active",
      statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      orders: "890",
      revenue: "$48,150.00",
      growth: "+18.9%",
      niche: "Wireless Tech & Noise-Cancelling Audio",
      accent: "from-blue-600 to-cyan-600",
      badge: "Consumer Tech",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    },
    {
      type: "Beauty Store",
      name: "Aura Skincare",
      domain: "aura.droppilot.com",
      status: "Active",
      statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      orders: "710",
      revenue: "$25,980.00",
      growth: "+31.2%",
      niche: "Botanical Serums & Organic Skincare",
      accent: "from-purple-600 to-pink-600",
      badge: "Health & Beauty",
      image: "https://images.unsplash.com/photo-1608248597359-50346a069e25?w=600&q=80",
    },
  ];

  return (
    <section id="multi-store" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>Multi-Tenant Architecture</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Manage All Your Stores. From One Place.
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            Launch independent storefronts across completely different niches without juggling multiple accounts,
            logins, or subscriptions.
          </p>
        </div>

        {/* 3 Store Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {stores.map((store, idx) => (
            <motion.div
              key={store.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: idx * 0.12 }}
              className="group relative rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              {/* Card Header & Thumbnail */}
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={store.image}
                    alt={store.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                  {/* Top Badge & Status */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/90 text-slate-900 shadow-xs backdrop-blur-xs">
                      {store.badge}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shadow-xs ${store.statusColor}`}
                    >
                      ● {store.status}
                    </span>
                  </div>

                  {/* Bottom Image Overlay: Store Identity */}
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <p className="text-[11px] font-medium text-slate-300">{store.type}</p>
                    <h3 className="text-lg font-bold text-white tracking-tight">{store.name}</h3>
                  </div>
                </div>

                {/* Card Interior Data */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                    <Globe className="w-3.5 h-3.5 text-[#635BFF]" />
                    <span>{store.domain}</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-1">{store.niche}</p>

                  {/* Financial Stats Strip */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Total Orders</p>
                      <p className="text-lg font-black text-slate-900 mt-0.5">{store.orders}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Revenue</p>
                      <p className="text-lg font-black text-slate-900 mt-0.5">{store.revenue}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Card Action: Manage Store Button */}
              <div className="p-6 pt-0">
                <Link
                  href="/dashboard"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 hover:bg-slate-900 text-slate-800 hover:text-white text-xs font-bold transition-all duration-200"
                >
                  <Store className="w-4 h-4" />
                  <span>Manage Store</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Deep Architectural Explanation Callout Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#635BFF]">
                <ShieldCheck className="w-4 h-4" />
                <span>Enterprise Tenant-Based Store Separation</span>
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                How DropPilot Isolates Every Store You Operate
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Every store you create runs on an isolated tenant boundary. Customers, product catalogs, supplier API
                keys, order records, and custom DNS domains are completely segregated at the database query level. Your
                customers never see cross-store data, while you maintain 100% centralized oversight from one master
                account.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-2.5 text-xs text-slate-700 font-semibold">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                <Database className="w-4 h-4 text-[#635BFF] shrink-0" />
                <span>Isolated tenant database query filters</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#3B82F6] shrink-0" />
                <span>Independent payment gateway keys</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Distinct SSL subdomains & apex domains</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
