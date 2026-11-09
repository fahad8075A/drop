"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  ChevronDown,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is DropPilot?",
      a: "DropPilot is an all-in-one AI-powered multi-tenant dropshipping SaaS platform. It enables entrepreneurs to create, customize, manage, and launch online stores, discover winning products, connect with suppliers, and automate fulfillment without technical complexity.",
    },
    {
      q: "Do I need coding knowledge?",
      a: "No coding knowledge is required. DropPilot features visual template customization, intuitive product and order dashboards, and an AI store builder that generates complete storefronts from simple English text prompts.",
    },
    {
      q: "Can I create multiple ecommerce stores?",
      a: "Yes. DropPilot is built on a multi-tenant architecture that lets you operate and manage multiple independent ecommerce stores from a single unified merchant dashboard. Each store maintains its own isolated products, customer records, and custom domains.",
    },
    {
      q: "How does the AI Store Builder work?",
      a: "You describe your business concept, target demographic, and preferred aesthetic into a prompt. DropPilot AI analyzes your requirements and automatically generates a complete ecommerce storefront with tailored styling, product collections, and responsive pages.",
    },
    {
      q: "Can I manage products and orders?",
      a: "Yes. DropPilot includes a full-featured inventory and order management system. You can import products from suppliers, adjust variant pricing and profit margins, track order states (Paid, Processing, Fulfilled), and oversee customer records in real time.",
    },
    {
      q: "Does DropPilot support supplier integrations?",
      a: "Yes. DropPilot integrates with trusted dropshipping suppliers (such as AliExpress and CJ Dropshipping). The system automatically tracks supplier pricing changes, monitors inventory stock levels, and simplifies fulfillment workflows.",
    },
    {
      q: "How do subscriptions work?",
      a: "DropPilot offers flexible monthly and annual SaaS subscription plans (Starter, Growth, and Pro). You can upgrade, downgrade, or cancel your subscription at any time directly from your billing settings in the merchant console.",
    },
    {
      q: "Can I customize my storefront?",
      a: "Yes. You have full control over your storefront's branding, color palette, logo, hero banners, typography, navigation menus, product card layouts, and custom domain mapping (e.g. store.yourbrand.com).",
    },
  ];

  return (
    <section id="faq" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto space-y-14">
        {/* Section Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Got Questions?</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            Everything you need to know about starting, managing, and scaling your stores on DropPilot.
          </p>
        </div>

        {/* Interactive Accordion */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={faq.q}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? "bg-indigo-50/30 border-[#635BFF]/40 shadow-sm"
                    : "bg-white border-slate-200/90 hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-hidden"
                  aria-expanded={isOpen}
                >
                  <span className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen ? "bg-[#635BFF] text-white rotate-180" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-5 sm:px-6 pb-6 text-sm text-slate-600 leading-relaxed font-normal border-t border-slate-100/80 pt-3">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Still Have Questions CTA */}
        <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-center space-y-3">
          <p className="text-sm font-bold text-slate-900">Still have questions?</p>
          <p className="text-xs text-slate-500">
            Our documentation and merchant guides cover everything from supplier setup to domain connection.
          </p>
          <div className="pt-2">
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#635BFF] hover:text-[#4f46e5]"
            >
              <span>Explore DropPilot or create an account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
