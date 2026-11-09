"use client";

import React from "react";
import {
  Sparkles,
  Layers,
  Package,
  Truck,
  ClipboardList,
  BarChart3,
  ArrowRight,
  Check,
} from "lucide-react";
import { motion } from "framer-motion";

export function FeaturesSection() {
  const features = [
    {
      id: "ai-builder-card",
      icon: Sparkles,
      title: "AI Store Builder",
      description: "Describe your business idea and let AI generate a complete ecommerce storefront.",
      highlights: [
        "Prompt-driven store themes & typography",
        "Auto-generated product collections & hero copy",
        "Mobile-first responsive checkout layouts",
      ],
      gradient: "from-[#635BFF] via-[#8B5CF6] to-[#3B82F6]",
      iconBg: "bg-indigo-50 text-[#635BFF]",
      badge: "Intelligent Design",
    },
    {
      id: "multi-store-card",
      icon: Layers,
      title: "Multi-Store Management",
      description: "Create and manage multiple independent ecommerce stores from a single dashboard.",
      highlights: [
        "Tenant-isolated catalogs & customer records",
        "Individual custom domains & subdomains",
        "Unified merchant switcher without relogging",
      ],
      gradient: "from-[#3B82F6] via-[#0284c7] to-[#06b6d4]",
      iconBg: "bg-blue-50 text-[#3B82F6]",
      badge: "Multi-Tenant",
    },
    {
      id: "product-mgmt-card",
      icon: Package,
      title: "Product Management",
      description: "Import, organize, and manage products for your ecommerce stores.",
      highlights: [
        "1-click product importing from supplier feeds",
        "Variant pricing, margin targets & inventory tracking",
        "Rich media galleries & SEO-ready metadata",
      ],
      gradient: "from-[#8B5CF6] via-[#a855f7] to-[#ec4899]",
      iconBg: "bg-purple-50 text-[#8B5CF6]",
      badge: "Catalog Engine",
    },
    {
      id: "supplier-integ-card",
      icon: Truck,
      title: "Supplier Integration",
      description: "Connect with suppliers and simplify product sourcing and fulfillment workflows.",
      highlights: [
        "Native supplier adapters (AliExpress & CJ)",
        "Automated price change & stock alerts",
        "Encrypted API credential vaults",
      ],
      gradient: "from-emerald-500 via-teal-500 to-cyan-500",
      iconBg: "bg-emerald-50 text-emerald-600",
      badge: "Fulfillment Sync",
    },
    {
      id: "order-mgmt-card",
      icon: ClipboardList,
      title: "Order Management",
      description: "Track orders, monitor fulfillment status, and manage your customers efficiently.",
      highlights: [
        "Live state pipeline: Paid → Processing → Fulfilled",
        "Automated customer tracking notifications",
        "Comprehensive order audit history",
      ],
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      iconBg: "bg-amber-50 text-amber-600",
      badge: "Lifecycle Operations",
    },
    {
      id: "analytics-card",
      icon: BarChart3,
      title: "Analytics & Insights",
      description: "Monitor sales, revenue, orders, and store performance through powerful analytics.",
      highlights: [
        "Real-time revenue, gross margin & volume metrics",
        "Per-store comparative growth breakdowns",
        "Top-selling SKU velocity & customer retention",
      ],
      gradient: "from-indigo-600 via-blue-600 to-cyan-600",
      iconBg: "bg-indigo-50 text-[#635BFF]",
      badge: "Business Intelligence",
    },
  ];

  return (
    <section id="features" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Comprehensive SaaS Suite</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Powerful Tools. One Complete Ecosystem.
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            Every critical component of a modern dropshipping business — integrated seamlessly so you can focus on
            marketing and growth.
          </p>
        </div>

        {/* 6 Premium Cards Grid with Gradient Borders */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="group relative p-px rounded-3xl bg-gradient-to-b from-slate-200/90 via-slate-200/40 to-transparent hover:from-[#635BFF]/60 hover:via-[#3B82F6]/40 hover:to-transparent transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10"
              >
                {/* Inner Card Body */}
                <div className="relative h-full p-7 sm:p-8 rounded-[23px] bg-white flex flex-col justify-between space-y-6">
                  <div className="space-y-5">
                    {/* Icon and Category Badge */}
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-13 h-13 rounded-2xl ${feat.iconBg} flex items-center justify-center p-3 group-hover:scale-105 transition-transform duration-200 shadow-xs`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">
                        {feat.badge}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-[#635BFF] transition-colors">
                      {feat.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-slate-600 leading-relaxed font-normal">
                      {feat.description}
                    </p>

                    {/* Highlight bullets */}
                    <ul className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      {feat.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#635BFF] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bottom Subtle Indicator */}
                  <div className="pt-4 flex items-center gap-1.5 text-xs font-bold text-[#635BFF] opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Explore capability</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
