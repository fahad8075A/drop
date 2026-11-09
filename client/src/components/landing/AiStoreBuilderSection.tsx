"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Wand2,
  CheckCircle2,
  Layers,
  ShoppingBag,
  ExternalLink,
  Laptop,
  Smartphone,
  Check,
  Eye,
  Sliders,
  Send,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function AiStoreBuilderSection() {
  const [activeStep, setActiveStep] = useState(2); // default showing generation / preview
  const [activeView, setActiveView] = useState<"after" | "split" | "before">("after");
  const [selectedPromptPreset, setSelectedPromptPreset] = useState(0);

  const promptPresets = [
    "Create a premium skincare ecommerce store with a minimal white and beige theme, modern product cards, and an elegant homepage.",
    "Build a sleek audio and tech accessories store with high-contrast dark mode, specs badges, and rapid one-click checkout.",
    "Design a sustainable organic cotton apparel brand with editorial lifestyle lookbooks and earth-tone typography.",
  ];

  const steps = [
    { num: 1, title: "Enter Prompt", desc: "Describe your brand concept, target audience, and preferred aesthetic." },
    { num: 2, title: "Analyze Idea", desc: "DropPilot parses your niche, color theory, and product category requirements." },
    { num: 3, title: "Generate Storefront", desc: "Synthesizes custom layouts, curated palettes, and optimized product cards." },
    { num: 4, title: "Preview & Customize", desc: "Fine-tune banner imagery, typography, pricing margins, and copy in real-time." },
    { num: 5, title: "Publish Store", desc: "Go live on your own custom domain or free SSL subdomain with 1 click." },
  ];

  return (
    <section id="ai-builder" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 text-[#635BFF] text-xs font-bold uppercase tracking-wider">
            <Wand2 className="w-3.5 h-3.5" />
            <span>Generative Commerce Engine</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Your Idea In. Your Store Out.
          </h2>

          <p className="text-base sm:text-lg text-slate-600 font-normal">
            Stop spending hours building websites. Simply describe your business, and DropPilot AI will help generate
            your ecommerce storefront.
          </p>
        </div>

        {/* 5-Step Generation Flow Indicator */}
        <div className="relative">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {steps.map((st, i) => {
              const isSelected = activeStep === i;
              return (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => setActiveStep(i)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-indigo-50/70 border-[#635BFF] shadow-sm shadow-indigo-600/10 ring-1 ring-[#635BFF]"
                      : "bg-slate-50/60 border-slate-200/80 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                        isSelected ? "bg-[#635BFF] text-white" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {st.num}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-[#635BFF] uppercase tracking-wider">
                        Active Step
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-slate-900">{st.title}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-snug">{st.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Before & After Showcase Box */}
        <div className="rounded-3xl border border-slate-200/90 bg-[#0B1020] p-4 sm:p-7 shadow-2xl text-white space-y-6">
          {/* Top Bar with Mode Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-indigo-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-bold text-white">DropPilot AI Studio</span>
                <span className="text-xs text-slate-400 ml-2">Simulated Interactive Experience</span>
              </div>
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 self-stretch sm:self-auto text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveView("before")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeView === "before" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
                }`}
              >
                1. Prompt (Before)
              </button>
              <button
                type="button"
                onClick={() => setActiveView("split")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeView === "split" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
                }`}
              >
                Split View
              </button>
              <button
                type="button"
                onClick={() => setActiveView("after")}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeView === "after" ? "bg-indigo-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
                }`}
              >
                2. Storefront (After)
              </button>
            </div>
          </div>

          {/* Interactive Content Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Prompt Terminal Interface (visible if 'before' or 'split') */}
            {(activeView === "before" || activeView === "split") && (
              <div
                className={`${
                  activeView === "split" ? "lg:col-span-5" : "lg:col-span-12"
                } rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 flex flex-col justify-between space-y-5`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider font-semibold">
                      // Input Prompt
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                      NLP Engine Ready
                    </span>
                  </div>

                  {/* Active Prompt Box */}
                  <div className="relative p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-sans text-sm text-slate-200 leading-relaxed shadow-inner">
                    <p className="text-indigo-300 font-mono text-xs mb-2">Prompt Input:</p>
                    <p className="italic text-slate-100">"{promptPresets[selectedPromptPreset]}"</p>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">Theme: Warm Minimal</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">Palette: Cream & Oat</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">Catalog: Botanical Serums</span>
                    </div>
                  </div>

                  {/* Presets Selector */}
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400 font-semibold">Try sample business ideas:</p>
                    <div className="space-y-1.5">
                      {promptPresets.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedPromptPreset(idx)}
                          className={`w-full text-left p-2.5 rounded-lg text-xs transition-all cursor-pointer ${
                            selectedPromptPreset === idx
                              ? "bg-indigo-600/20 border border-indigo-500/50 text-indigo-300"
                              : "bg-slate-800/40 hover:bg-slate-800 border border-transparent text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <span className="line-clamp-1">{p}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Simulated AI Parsing Status */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Inference: 100% matched to template</span>
                  </div>
                  <span className="text-indigo-400 font-bold">Latency: 1.8s</span>
                </div>
              </div>
            )}

            {/* Right: Generated Storefront Canvas (visible if 'after' or 'split') */}
            {(activeView === "after" || activeView === "split") && (
              <div
                className={`${
                  activeView === "split" ? "lg:col-span-7" : "lg:col-span-12"
                } rounded-2xl bg-[#FAF8F5] border border-amber-100 text-slate-900 overflow-hidden shadow-xl`}
              >
                {/* Storefront Mock Header */}
                <div className="bg-white/90 backdrop-blur-sm px-4 sm:px-6 py-3 border-b border-amber-200/40 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-serif font-black tracking-widest text-stone-800 uppercase text-sm">
                      AURA BOTANICA
                    </span>
                    <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                      Generated by DropPilot AI
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-stone-600 font-medium">
                    <span className="hidden sm:inline hover:text-stone-900 cursor-pointer">Ritual</span>
                    <span className="hidden sm:inline hover:text-stone-900 cursor-pointer">Ingredients</span>
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-900 text-white text-[11px] font-bold">
                      <ShoppingBag className="w-3 h-3" />
                      <span>Cart (2)</span>
                    </div>
                  </div>
                </div>

                {/* Storefront Interior Hero */}
                <div className="p-5 sm:p-8 space-y-6">
                  <div className="max-w-md space-y-3">
                    <span className="text-[11px] font-bold tracking-widest uppercase text-amber-800/80">
                      Clean Organic Formulations
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-serif font-normal text-stone-900 leading-snug">
                      Nourish your skin with earth’s purest botanicals.
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed font-normal">
                      Small-batch botanical skincare handcrafted without parabens, sulfates, or artificial fragrances.
                    </p>
                  </div>

                  {/* Generated Product Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {/* Card 1 */}
                    <div className="p-3.5 rounded-xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
                      <div className="h-32 rounded-lg bg-stone-100 overflow-hidden relative flex items-center justify-center">
                        <img
                          src="https://images.unsplash.com/photo-1608248597359-50346a069e25?w=600&q=80"
                          alt="Botanical Serum"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-stone-900/80 text-white text-[10px] font-semibold backdrop-blur-xs">
                          Bestseller
                        </span>
                      </div>
                      <div className="pt-3">
                        <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                          <span>Rosehip Radiance Elixir</span>
                          <span className="font-serif">$42.00</span>
                        </div>
                        <p className="text-[10px] text-stone-500 mt-0.5">Cold-pressed botanical active serum</p>
                        <button
                          type="button"
                          className="w-full mt-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-colors"
                        >
                          Add to Bag
                        </button>
                      </div>
                    </div>

                    {/* Card 2 */}
                    <div className="p-3.5 rounded-xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
                      <div className="h-32 rounded-lg bg-stone-100 overflow-hidden relative flex items-center justify-center">
                        <img
                          src="https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
                          alt="Ceramic Balm"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-emerald-700/80 text-white text-[10px] font-semibold backdrop-blur-xs">
                          In Stock (CJ Sync)
                        </span>
                      </div>
                      <div className="pt-3">
                        <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                          <span>Ceramide Barrier Balm</span>
                          <span className="font-serif">$48.00</span>
                        </div>
                        <p className="text-[10px] text-stone-500 mt-0.5">Deep restorative overnight moisture</p>
                        <button
                          type="button"
                          className="w-full mt-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-colors"
                        >
                          Add to Bag
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Bar: Action CTA and Clear Honest Disclosure */}
          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              <span>
                Visual preview of DropPilot AI storefront generation engine · Seamless integration with templates.
              </span>
            </div>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#635BFF] to-[#3B82F6] hover:opacity-95 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all self-stretch sm:self-auto text-center justify-center"
            >
              <span>Build Your Store with AI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
