"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  HelpCircle,
} from "lucide-react";
import { motion } from "framer-motion";

export function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "STARTER",
      subtitle: "For individuals launching their very first dropshipping storefront.",
      priceMonthly: 29,
      priceYearly: 24,
      isPopular: false,
      ctaText: "Start with Starter",
      features: [
        "Create your first store",
        "Basic store customization",
        "Product management",
        "Basic analytics",
        "Standard support",
      ],
      borderClass: "border-slate-200/90",
      buttonClass: "bg-slate-100 hover:bg-slate-900 text-slate-800 hover:text-white",
    },
    {
      name: "GROWTH",
      subtitle: "Engineered for scaling merchants managing multiple product lines.",
      priceMonthly: 79,
      priceYearly: 64,
      isPopular: true,
      ctaText: "Start with Growth",
      features: [
        "Multiple store management",
        "Advanced customization",
        "Product management",
        "Advanced analytics",
        "Supplier integrations",
        "Priority support",
      ],
      borderClass: "border-[#635BFF] ring-2 ring-[#635BFF]/30 shadow-2xl shadow-indigo-600/10",
      buttonClass:
        "bg-gradient-to-r from-[#635BFF] to-[#3B82F6] hover:opacity-95 text-white shadow-md shadow-indigo-600/30",
    },
    {
      name: "PRO",
      subtitle: "For high-volume dropshippers and multi-brand ecommerce agencies.",
      priceMonthly: 199,
      priceYearly: 159,
      isPopular: false,
      ctaText: "Start with Pro",
      features: [
        "Everything in Growth",
        "Advanced AI store-building capabilities",
        "Extended store management",
        "Advanced reporting",
        "Premium support",
      ],
      borderClass: "border-slate-200/90",
      buttonClass: "bg-slate-100 hover:bg-slate-900 text-slate-800 hover:text-white",
    },
  ];

  return (
    <section id="pricing" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Transparent SaaS Packaging</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Simple Plans. Bigger Possibilities.
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            Choose the plan that fits your growth ambitions. All plans include automated order workflows and secure
            multi-tenant isolation.
          </p>

          {/* Monthly / Yearly Billing Toggle */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <span
              className={`text-sm font-bold ${
                billingCycle === "monthly" ? "text-slate-900" : "text-slate-400"
              }`}
            >
              Monthly Billing
            </span>

            <button
              type="button"
              onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
              aria-label="Toggle Billing Cycle"
              className="relative w-14 h-8 rounded-full bg-slate-200 p-1 transition-colors duration-200 cursor-pointer focus:outline-hidden"
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                  billingCycle === "yearly" ? "translate-x-6 bg-[#635BFF]" : "translate-x-0"
                }`}
              />
            </button>

            <div className="flex items-center gap-2">
              <span
                className={`text-sm font-bold ${
                  billingCycle === "yearly" ? "text-slate-900" : "text-slate-400"
                }`}
              >
                Annual Billing
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                Save 20%
              </span>
            </div>
          </div>
        </div>

        {/* 3 Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
          {plans.map((plan, idx) => {
            const price = billingCycle === "monthly" ? plan.priceMonthly : plan.priceYearly;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`relative rounded-3xl bg-white p-7 sm:p-9 border ${plan.borderClass} flex flex-col justify-between transition-all duration-300 hover:shadow-xl`}
              >
                {/* Popular Pill */}
                {plan.isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#635BFF] to-[#3B82F6] text-white text-[11px] font-black uppercase tracking-wider shadow-md shadow-indigo-600/30 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" />
                    <span>Most Popular Choice</span>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Plan Name & Subtitle */}
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">{plan.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 min-h-[32px]">{plan.subtitle}</p>
                  </div>

                  {/* Price */}
                  <div className="pt-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight font-mono">
                        ${price}
                      </span>
                      <span className="text-sm font-semibold text-slate-500">/ month</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {billingCycle === "yearly" ? "Billed annually (editable placeholder)" : "Billed monthly (editable placeholder)"}
                    </p>
                  </div>

                  {/* Feature Checklist */}
                  <div className="pt-6 border-t border-slate-100 space-y-3.5">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Plan Highlights:</p>
                    <ul className="space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs text-slate-700">
                          <div className="w-4 h-4 rounded-full bg-indigo-50 text-[#635BFF] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </div>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Plan Action CTA Button */}
                <div className="pt-8">
                  <Link
                    href="/register"
                    className={`w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-xs font-bold transition-all duration-200 ${plan.buttonClass}`}
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Pricing Notice / Transparency Disclaimer */}
        <div className="text-center max-w-xl mx-auto">
          <p className="text-xs text-slate-400">
            * Subscription prices shown above are editable placeholders designed for illustrative SaaS packaging and
            may be configured in your merchant console.
          </p>
        </div>
      </div>
    </section>
  );
}
