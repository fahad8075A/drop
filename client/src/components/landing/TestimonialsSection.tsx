"use client";

import React from "react";
import {
  Quote,
  Star,
  Sparkles,
  Store,
  Layers,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";

export function TestimonialsSection() {
  const testimonials = [
    {
      id: "sample-1",
      quote:
        "DropPilot replaced our messy patchwork of 4 different tools. Setting up our clothing line took under an hour, and the automatic supplier fulfillment handles our daily orders seamlessly.",
      label: "Sample Merchant Perspective",
      role: "Founder, Apparel & Lifestyle Brand",
      niche: "Streetwear & Lookbooks",
      rating: 5,
      avatarInitial: "M1",
      avatarBg: "bg-indigo-600",
    },
    {
      id: "sample-2",
      quote:
        "The multi-store management is a game-changer. I run three separate niche electronics stores from one single login without ever cross-contaminating customers or catalogs.",
      label: "Sample Merchant Perspective",
      role: "Operator, Multi-Niche Tech Store",
      niche: "Audio Gear & Gadgets",
      rating: 5,
      avatarInitial: "M2",
      avatarBg: "bg-blue-600",
    },
    {
      id: "sample-3",
      quote:
        "The AI storefront builder gave us a high-converting aesthetic immediately. Describing our skincare idea in a single prompt and having a live store ready was unbelievable.",
      label: "Sample Merchant Perspective",
      role: "Curator, Organic Botanical Skincare",
      niche: "Health & Beauty",
      rating: 5,
      avatarInitial: "M3",
      avatarBg: "bg-purple-600",
    },
  ];

  return (
    <section id="testimonials" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
            <Quote className="w-3.5 h-3.5" />
            <span>Merchant Experiences</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Built for the Next Generation of Entrepreneurs.
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            Discover how founders leverage DropPilot's multi-store and automated dropshipping workflows to scale their
            ventures.
          </p>
        </div>

        {/* 3 Premium Sample Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {testimonials.map((t, idx) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: idx * 0.12 }}
              className="p-7 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-5">
                {/* Top Row: Stars & Sample Disclosure Tag */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 font-mono">
                    Sample Feedback
                  </span>
                </div>

                {/* Quote Text */}
                <p className="text-sm text-slate-700 leading-relaxed font-normal italic">
                  "{t.quote}"
                </p>
              </div>

              {/* Bottom Author Info */}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${t.avatarBg} text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs`}
                >
                  {t.avatarInitial}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{t.label}</p>
                  <p className="text-[11px] text-slate-500 font-medium">{t.role}</p>
                  <p className="text-[10px] text-[#635BFF] font-semibold">{t.niche}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Transparency note */}
        <div className="text-center">
          <p className="text-xs text-slate-400">
            * Clearly labeled sample feedback illustrating real platform workflows. Replaceable with verified merchant
            reviews upon production deployment.
          </p>
        </div>
      </div>
    </section>
  );
}
