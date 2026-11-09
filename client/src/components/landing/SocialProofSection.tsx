"use client";

import React from "react";
import {
  Layers,
  Sparkles,
  Sliders,
  Workflow,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";

export function SocialProofSection() {
  const pillars = [
    {
      icon: Layers,
      title: "All-in-One Platform",
      description:
        "Eliminate fragmented tools. Storefront builder, supplier catalog, payment checkout, and fulfillment operations reside inside a single unified system.",
      tag: "Unified Architecture",
      color: "from-[#635BFF] to-[#4f46e5]",
      badgeBg: "bg-indigo-50 text-[#635BFF] border-indigo-100",
    },
    {
      icon: Sparkles,
      title: "AI-Powered Store Creation",
      description:
        "Transform natural language prompts into responsive, brand-aligned storefronts with curated palettes, product cards, and high-conversion layouts.",
      tag: "Autonomous Generation",
      color: "from-[#3B82F6] to-[#0284c7]",
      badgeBg: "bg-blue-50 text-[#3B82F6] border-blue-100",
    },
    {
      icon: Sliders,
      title: "Simplified Store Management",
      description:
        "Control inventory, customer relationships, theme configurations, and orders from an intuitive interface designed specifically for non-technical founders.",
      tag: "Zero Code Needed",
      color: "from-[#8B5CF6] to-[#7c3aed]",
      badgeBg: "bg-purple-50 text-[#8B5CF6] border-purple-100",
    },
    {
      icon: Workflow,
      title: "Automated Workflows",
      description:
        "Hands-off supplier routing, automatic price and stock synchronization, and instant order state updates that keep your business running 24/7.",
      tag: "Continuous Automation",
      color: "from-emerald-500 to-teal-600",
      badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-100",
    },
  ];

  return (
    <section id="social-proof" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[#635BFF]" />
            <span>Built for Modern Commerce</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Everything You Need to Build and Scale Your Store
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            A battle-tested foundation architected from the ground up to help you launch fast, automate friction, and
            focus entirely on growing sales.
          </p>
        </div>

        {/* 4 Trust Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group relative p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Top Icon & Tag */}
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${pillar.color} flex items-center justify-center text-white shadow-md shadow-indigo-900/10 group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border ${pillar.badgeBg}`}>
                      {pillar.tag}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#635BFF] transition-colors">
                    {pillar.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed font-normal">
                    {pillar.description}
                  </p>
                </div>

                {/* Bottom Verification Check */}
                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Production standard</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
