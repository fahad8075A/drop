"use client";

import React from "react";
import {
  UserPlus,
  Palette,
  PackagePlus,
  Rocket,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { motion } from "framer-motion";

export function HowItWorksSection() {
  const steps = [
    {
      stepNumber: "01",
      icon: UserPlus,
      title: "Create Your Account",
      description: "Sign up and access your DropPilot dashboard.",
      detail: "Zero technical setup. Instant access to multi-tenant store provisioning and merchant console.",
      color: "from-[#635BFF] to-[#4f46e5]",
      bgGlow: "group-hover:border-indigo-400/80",
    },
    {
      stepNumber: "02",
      icon: Palette,
      title: "Build Your Store",
      description: "Choose a template or use AI to generate your storefront.",
      detail: "Pick from high-converting Minimal, Fashion, or Gadget themes, or input an AI prompt.",
      color: "from-[#3B82F6] to-[#0284c7]",
      bgGlow: "group-hover:border-blue-400/80",
    },
    {
      stepNumber: "03",
      icon: PackagePlus,
      title: "Add Products",
      description: "Import products and configure your store.",
      detail: "Source winning items from AliExpress & CJ, configure retail margins, and organize collections.",
      color: "from-[#8B5CF6] to-[#7c3aed]",
      bgGlow: "group-hover:border-purple-400/80",
    },
    {
      stepNumber: "04",
      icon: Rocket,
      title: "Launch & Grow",
      description: "Publish your store and manage your business from one dashboard.",
      detail: "Connect custom apex domains, receive payments via Stripe & Razorpay, and track profit in real time.",
      color: "from-emerald-500 to-teal-600",
      bgGlow: "group-hover:border-emerald-400/80",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Frictionless Path to Market</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Go From Idea to Online Store in Four Simple Steps.
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            We eliminated technical roadblocks so you can build, curate, and scale your ecommerce operations with zero
            guesswork.
          </p>
        </div>

        {/* 4 Connected Step Cards */}
        <div className="relative">
          {/* Subtle Horizontal Connector Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-12 right-12 h-0.5 bg-gradient-to-r from-[#635BFF]/30 via-[#3B82F6]/30 to-emerald-500/30 -translate-y-8 pointer-events-none z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative z-10">
            {steps.map((st, idx) => {
              const Icon = st.icon;
              return (
                <motion.div
                  key={st.stepNumber}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: idx * 0.12 }}
                  className={`group relative p-7 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-6 ${st.bgGlow}`}
                >
                  <div className="space-y-4">
                    {/* Top Row: Step Number Badge & Icon */}
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-black text-slate-300 group-hover:text-slate-900 transition-colors font-mono">
                        {st.stepNumber}
                      </span>
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${st.color} flex items-center justify-center text-white shadow-md shadow-indigo-900/10 group-hover:scale-105 transition-transform duration-200`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Step Title */}
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#635BFF] transition-colors">
                      {st.title}
                    </h3>

                    {/* Prompt Defined Description */}
                    <p className="text-sm font-semibold text-slate-700 leading-snug">
                      "{st.description}"
                    </p>

                    {/* Architectural detail */}
                    <p className="text-xs text-slate-500 leading-relaxed font-normal pt-2 border-t border-slate-100">
                      {st.detail}
                    </p>
                  </div>

                  {/* Step status */}
                  <div className="pt-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-400 group-hover:text-[#635BFF] transition-colors">
                    <span>Phase {st.stepNumber}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
