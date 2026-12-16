"use client";

import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { api } from "../../../lib/api";
import { StoreRenderer } from "@/components/storefront/StoreRenderer";
import {
  Sparkles,
  Smartphone,
  Tablet,
  Monitor,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Save,
  Send,
  Layers,
  Palette,
  MessageSquare,
  ShoppingBag,
  Undo2,
  Redo2,
  Eye,
  RefreshCw,
  Sliders,
  Store,
  ArrowRight,
  ChevronRight,
  Package,
  History,
  RotateCcw,
  Check,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Maximize2,
  Minimize2,
  Trash2,
  Plus,
  HelpCircle,
  X,
  Type,
  Layout,
  SlidersHorizontal,
} from "lucide-react";

const POPULAR_BLUEPRINTS = [
  {
    title: "Malabar Heritage Pickles",
    category: "Traditional Ethnic Foods",
    icon: "🌶️",
    prompt:
      "Build a premium Kerala pickle ecommerce website with a traditional Kerala theme, dark green and cream colors, modern typography, attractive product cards, shopping cart, testimonials, product categories and responsive design.",
    storeName: "Malabar Heritage Pickles",
    primaryColor: "#14532D",
    accentColor: "#D97706",
    headingFont: "Playfair Display",
  },
  {
    title: "UrbanStep Sneakers",
    category: "Footwear & Streetwear",
    icon: "👟",
    prompt:
      "Build a premium sneaker ecommerce store named UrbanStep. Use a black and white theme with bold typography, a full-width hero banner, featured collections, best-selling sneakers, customer reviews, promotional banners, and responsive checkout.",
    storeName: "UrbanStep Kicks",
    primaryColor: "#0f172a",
    accentColor: "#e11d48",
    headingFont: "Plus Jakarta Sans",
  },
  {
    title: "Artisan Roast Coffee",
    category: "Specialty Beverages",
    icon: "☕",
    prompt:
      "Create an artisanal specialty coffee store named Artisan Roast with a warm espresso and amber palette, single-origin bean descriptions, brewing gear, tasting notes, customer testimonials, and subscription box banners.",
    storeName: "Artisan Roast Co.",
    primaryColor: "#3B1E08",
    accentColor: "#D97706",
    headingFont: "Playfair Display",
  },
  {
    title: "Nordic Living Atelier",
    category: "Home & Interior Living",
    icon: "🛋️",
    prompt:
      "Design a Scandinavian minimalist home decor store named Nordic Living Atelier with clean whitespace, warm wood textures, ambient lighting catalog, and high-converting cart.",
    storeName: "Nordic Living Atelier",
    primaryColor: "#1E293B",
    accentColor: "#0EA5E9",
    headingFont: "Plus Jakarta Sans",
  },
  {
    title: "Pulse Audio Labs",
    category: "Consumer Tech & Audio",
    icon: "🎧",
    prompt:
      "Build a modern high-contrast tech store named Pulse Audio Labs with wireless noise-cancelling headphones, smart wearable gadgets, specification charts, verified reviews, and express single-click checkout.",
    storeName: "Pulse Audio Labs",
    primaryColor: "#09090B",
    accentColor: "#6366F1",
    headingFont: "Plus Jakarta Sans",
  },
];

const GENERATION_STEPS = [
  "Analyzing store concept & brand requirements...",
  "Synthesizing unique color harmony & typography pairing...",
  "Assembling dynamic component registry & layouts...",
  "Curating high-margin inventory items & verified imagery...",
  "Compiling real-time interactive storefront canvas...",
];

export default function AiStoreBuilderPage() {
  const { activeStore, user } = useAuth();

  // Mode: "setup" (initial prompt) | "builder" (3-panel live studio)
  const [mode, setMode] = useState<"setup" | "builder">("setup");
  const [deviceView, setDeviceView] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rightTab, setRightTab] = useState<"styles" | "sections" | "inspector" | "seo">("styles");

  // Initial prompt setup
  const [setupPrompt, setSetupPrompt] = useState(POPULAR_BLUEPRINTS[0].prompt);
  const [setupStoreName, setSetupStoreName] = useState(POPULAR_BLUEPRINTS[0].storeName);
  const [setupCategory, setSetupCategory] = useState(POPULAR_BLUEPRINTS[0].category);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);

  // Active Storefront Configuration
  const [storeConfig, setStoreConfig] = useState<any | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  // Conversational AI State
  const [chatPrompt, setChatPrompt] = useState("");
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "Welcome to your AI Store Builder! Describe any changes you'd like to make — such as changing the theme colors, modifying copy, reorganizing sections, or adding testimonials and FAQs.",
    },
  ]);

  // Client History Stack for Instant Undo / Redo
  const [historyStack, setHistoryStack] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Revisions & Backend Versions
  const [revisions, setRevisions] = useState<any[]>([]);
  const [activeVersionNumber, setActiveVersionNumber] = useState<number>(1);
  const [isVersionsDropdownOpen, setIsVersionsDropdownOpen] = useState(false);
  const [isUndoRedoLoading, setIsUndoRedoLoading] = useState(false);

  // Publishing & Notifications
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isCustomizing]);

  // Push new config into undo/redo history stack
  const pushConfig = (cfg: any) => {
    const clone = JSON.parse(JSON.stringify(cfg));
    setHistoryStack((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      return [...sliced, clone];
    });
    setHistoryIndex((prev) => prev + 1);
    setStoreConfig(clone);
  };

  // Load existing store builder state on mount
  useEffect(() => {
    if (!activeStore) return;

    api
      .get(`/ai-store/${activeStore.id}`)
      .then((data) => {
        if (data?.configuration && data.configuration.brand) {
          pushConfig(data.configuration);
          setActiveVersionNumber(data.currentVersion || 1);
          if (Array.isArray(data.revisions)) setRevisions(data.revisions);
          if (Array.isArray(data.conversations) && data.conversations.length > 0) {
            setChatMessages(
              data.conversations.map((c: any) => ({
                role: c.role,
                text: c.message,
              }))
            );
          }
          if (data.isPublished) {
            setPublishedUrl(`/store/${data.slug || activeStore.slug}`);
          }
          setMode("builder");
        }
      })
      .catch((e) => console.log("No previous AI store state found:", e));
  }, [activeStore]);

  // Initial Store Generation
  const handleGenerateStore = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!setupPrompt.trim()) return;

    setIsGenerating(true);
    setGenerationStep(0);
    setNotification(null);

    const stepTimer = setInterval(() => {
      setGenerationStep((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 600);

    try {
      const res = await api.post("/ai-store/generate", {
        prompt: setupPrompt,
        storeName: setupStoreName || undefined,
        category: setupCategory || undefined,
        storeId: activeStore?.id,
      });

      clearInterval(stepTimer);
      const generated = res.configuration || res;
      setHistoryStack([generated]);
      setHistoryIndex(0);
      setStoreConfig(generated);
      setActiveVersionNumber(res.version || 1);
      setMode("builder");
      setNotification({
        type: "success",
        message: `Storefront generated for "${generated.brand?.name || "Your Store"}"! Ready to customize.`,
      });
    } catch (err: any) {
      clearInterval(stepTimer);
      setNotification({
        type: "error",
        message: err?.message || "Failed to generate store configuration. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Conversational Customization
  const handleAiCustomize = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatPrompt.trim() || !storeConfig) return;

    const userInstruction = chatPrompt.trim();
    setChatPrompt("");
    setIsCustomizing(true);
    setChatMessages((prev) => [...prev, { role: "user", text: userInstruction }]);

    try {
      const res = await api.post("/ai-store/customize", {
        prompt: userInstruction,
        currentConfig: storeConfig,
        storeId: activeStore?.id,
        selectedSectionId: selectedSectionId || undefined,
      });

      const updated = res.updatedConfig;
      pushConfig(updated);
      if (res.version) setActiveVersionNumber(res.version);

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.changesSummary || "Applied your modifications successfully.",
        },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Could not apply modification: ${err?.message || "Please try rephrasing your instruction."}`,
        },
      ]);
    } finally {
      setIsCustomizing(false);
    }
  };

  // Client Undo
  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      setStoreConfig(JSON.parse(JSON.stringify(historyStack[prevIdx])));
      setNotification({
        type: "success",
        message: `Undo applied (Step ${prevIdx + 1} of ${historyStack.length})`,
      });
    }
  };

  // Client Redo
  const handleRedo = () => {
    if (historyIndex < historyStack.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setStoreConfig(JSON.parse(JSON.stringify(historyStack[nextIdx])));
      setNotification({
        type: "success",
        message: `Redo applied (Step ${nextIdx + 1} of ${historyStack.length})`,
      });
    }
  };

  // Save Draft to Backend
  const handleSaveDraft = async () => {
    if (!storeConfig) return;
    setIsSaving(true);
    setNotification(null);

    try {
      if (activeStore) {
        const res = await api.put(`/ai-store/${activeStore.id}/save`, {
          configuration: storeConfig,
          changeDescription: "Manual save draft from AI Studio",
        });
        if (res?.version) setActiveVersionNumber(res.version);
      }
      setNotification({
        type: "success",
        message: "Store configuration draft saved successfully.",
      });
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err?.message || "Failed to save draft.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Publish Live Storefront
  const handlePublishStore = async () => {
    if (!storeConfig) return;
    setIsPublishing(true);
    setNotification(null);

    try {
      if (activeStore) {
        // Save first then publish
        await api.put(`/ai-store/${activeStore.id}/save`, {
          configuration: storeConfig,
          changeDescription: "Pre-publish configuration commit",
        });

        const res = await api.post(`/ai-store/${activeStore.id}/publish`);
        setPublishedUrl(res.publicUrl);
        setNotification({
          type: "success",
          message: `Store published live! Customers can now checkout at ${res.publicUrl}`,
        });
      } else {
        setNotification({
          type: "success",
          message: "Store published! Configure your store domain in Settings.",
        });
      }
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err?.message || "Failed to publish store. Verify subscription limits.",
      });
    } finally {
      setIsPublishing(false);
    }
  };

  // Section Reordering Helpers
  const moveSection = (idx: number, direction: "up" | "down") => {
    if (!storeConfig) return;
    const sections = [...storeConfig.sections];
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    const temp = sections[idx];
    sections[idx] = sections[targetIdx];
    sections[targetIdx] = temp;

    pushConfig({ ...storeConfig, sections });
  };

  const removeSection = (secId: string) => {
    if (!storeConfig) return;
    const updated = {
      ...storeConfig,
      sections: storeConfig.sections.filter((s: any) => s.id !== secId),
    };
    if (selectedSectionId === secId) setSelectedSectionId(null);
    pushConfig(updated);
  };

  const addSection = (type: string) => {
    if (!storeConfig) return;
    const newSec = {
      id: `sec-${type}-${Date.now().toString(36)}`,
      type,
      enabled: true,
      data: {
        title: `${type.replace("_", " ").toUpperCase()} Section`,
        subtitle: "Dynamic content curated for your customers.",
        items: [],
      },
    };
    pushConfig({
      ...storeConfig,
      sections: [...storeConfig.sections, newSec],
    });
    setSelectedSectionId(newSec.id);
    setRightTab("inspector");
  };

  // Selected section finder
  const selectedSection = storeConfig?.sections?.find((s: any) => s.id === selectedSectionId);

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto">
      {/* Notifications */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 shadow-xs ${
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          {publishedUrl && (
            <a
              href={publishedUrl}
              target="_blank"
              className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-black hover:bg-emerald-700 transition-colors flex items-center gap-1"
            >
              <span>Visit Live Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* SETUP VIEW: PROMPT GENERATION */}
      {mode === "setup" && (
        <div className="space-y-8 max-w-5xl mx-auto py-4">
          {/* Header Banner */}
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10 max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold border border-white/10 backdrop-blur-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Autonomous Prompt-to-Store Builder</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Design Any Ecommerce Website with Natural Language
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
                Not a rigid template. DropPilot uses a dynamic component registry to generate unique,
                production-ready storefronts tailored to your exact niche — from Kerala pickles to luxury fashion.
              </p>
            </div>
          </div>

          {/* Prompt Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
            <form onSubmit={handleGenerateStore} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Describe Your Desired Ecommerce Storefront
                </label>
                <textarea
                  rows={4}
                  required
                  value={setupPrompt}
                  onChange={(e) => setSetupPrompt(e.target.value)}
                  placeholder="e.g. Build a premium Kerala pickle ecommerce website with a traditional Kerala theme, dark green and cream colors, modern typography, attractive product cards, shopping cart, testimonials, product categories and responsive design."
                  className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm placeholder-slate-400 outline-none focus:border-emerald-600 focus:bg-white transition-all shadow-inner leading-relaxed"
                />
              </div>

              {/* Blueprints Grid */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Or pick a proven high-converting blueprint:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {POPULAR_BLUEPRINTS.map((ex, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSetupPrompt(ex.prompt);
                        setSetupStoreName(ex.storeName);
                        setSetupCategory(ex.category);
                      }}
                      className="p-3.5 text-left rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-emerald-500 transition-all shadow-2xs group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{ex.icon}</span>
                          <div className="font-black text-xs text-slate-900 group-hover:text-emerald-700 transition-colors">
                            {ex.title}
                          </div>
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">{ex.category}</div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 mt-2 block">
                        Use Blueprint →
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Brand Settings */}
              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Store Brand Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={setupStoreName}
                    onChange={(e) => setSetupStoreName(e.target.value)}
                    placeholder="e.g. Malabar Heritage Pickles"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Industry Category
                  </label>
                  <input
                    type="text"
                    value={setupCategory}
                    onChange={(e) => setSetupCategory(e.target.value)}
                    placeholder="e.g. Traditional Ethnic Foods"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Generation Button & Progress */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isGenerating || !setupPrompt.trim()}
                  className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isGenerating ? "Synthesizing Complete Storefront..." : "Generate Storefront with AI"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Step indicator */}
              {isGenerating && (
                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                      <span>{GENERATION_STEPS[generationStep]}</span>
                    </span>
                    <span>Step {generationStep + 1} of 5</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-emerald-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-500 rounded-full"
                      style={{ width: `${((generationStep + 1) / 5) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* THREE-PANEL AI STUDIO INTERFACE */}
      {mode === "builder" && storeConfig && (
        <div className="space-y-3">
          {/* TOP TOOLBAR: Brand Info, Undo/Redo, Viewports, Fullscreen, Save/Publish */}
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-3">
            {/* Left: Brand name, new setup toggle, and Undo/Redo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMode("setup")}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
              >
                ← New Prompt
              </button>
              <div>
                <span className="font-black text-sm sm:text-base text-slate-900">
                  {storeConfig.brand?.name || "DropPilot Store"}
                </span>
                <span className="text-[10px] font-mono text-slate-400 block -mt-0.5">
                  Slug: /{storeConfig.brand?.slug || activeStore?.slug}
                </span>
              </div>

              {/* Undo / Redo */}
              <div className="flex items-center gap-1 border-l pl-3 ml-1 border-slate-200">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  title="Undo last modification"
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={historyIndex >= historyStack.length - 1}
                  title="Redo modification"
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
                {historyStack.length > 1 && (
                  <span className="text-[10px] font-mono text-slate-400 ml-1">
                    {historyIndex + 1}/{historyStack.length}
                  </span>
                )}
              </div>
            </div>

            {/* Center: Device Viewport Switcher & Fullscreen */}
            <div className="bg-slate-100 p-1 rounded-xl inline-flex items-center gap-1 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setDeviceView("desktop")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  deviceView === "desktop"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Desktop</span>
              </button>

              <button
                type="button"
                onClick={() => setDeviceView("tablet")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  deviceView === "tablet"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tablet</span>
              </button>

              <button
                type="button"
                onClick={() => setDeviceView("mobile")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  deviceView === "mobile"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Mobile</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900"
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Preview"}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-slate-400" />
                <span>{isSaving ? "Saving..." : "Save Draft"}</span>
              </button>

              <button
                type="button"
                onClick={handlePublishStore}
                disabled={isPublishing}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isPublishing ? "Publishing..." : "Publish Live"}</span>
              </button>

              {publishedUrl && (
                <a
                  href={publishedUrl}
                  target="_blank"
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                  title="Open live storefront in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* MAIN 3-PANEL GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* ============================================================ */}
            {/* PANEL 1: LEFT PANEL — CONVERSATIONAL AI COPILOT */}
            {/* ============================================================ */}
            <div className="lg:col-span-3 rounded-3xl bg-white border border-slate-200/90 shadow-sm p-4 space-y-4 flex flex-col h-[750px] justify-between">
              <div className="space-y-3 overflow-hidden flex flex-col flex-1">
                {/* Header */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-black text-xs text-slate-900">AI Store Copilot</h3>
                      <span className="text-[10px] text-slate-400">Continuous Prompting</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                    v{activeVersionNumber}
                  </span>
                </div>

                {/* Selected Section Context Pill */}
                {selectedSectionId && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
                    <div className="flex items-center gap-1.5 truncate">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        Targeting: <strong>{selectedSection?.type || selectedSectionId}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSectionId(null)}
                      className="text-slate-400 hover:text-slate-700 ml-2"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Chat Log */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-2xl leading-relaxed ${
                        msg.role === "user"
                          ? "bg-emerald-700 text-white ml-6 text-right font-medium"
                          : "bg-slate-50 border border-slate-200/80 text-slate-800 mr-4"
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                  {isCustomizing && (
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
                      <div className="w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                      <span>Synthesizing modifications...</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Quick suggestions */}
                <div className="space-y-1 pt-1 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Quick Prompt Ideas:
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                    {[
                      "Change theme to black and gold",
                      "Make hero section larger",
                      "Add a product carousel",
                      "Add customer testimonials",
                      "Add FAQ section",
                      "Add 20% discount flash banner",
                      "Switch to Playfair Display serif",
                    ].map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setChatPrompt(sug)}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-600 border border-slate-200 transition-colors"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chat Input */}
              <form onSubmit={handleAiCustomize} className="pt-2 flex gap-2">
                <input
                  type="text"
                  required
                  value={chatPrompt}
                  onChange={(e) => setChatPrompt(e.target.value)}
                  placeholder="Ask AI to change colors, copy, sections..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={isCustomizing || !chatPrompt.trim()}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            {/* ============================================================ */}
            {/* PANEL 2: CENTER PANEL — REAL-TIME DEVICE PREVIEW */}
            {/* ============================================================ */}
            <div
              className={`rounded-3xl border border-slate-200/90 overflow-hidden flex flex-col justify-center items-center bg-slate-100/90 p-4 transition-all ${
                isFullscreen
                  ? "fixed inset-0 z-50 bg-black/70 p-6 flex items-center justify-center"
                  : "lg:col-span-6 min-h-[750px]"
              }`}
            >
              {isFullscreen && (
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="absolute top-4 right-4 p-2 rounded-xl bg-white/90 text-slate-800 shadow-md hover:bg-white z-50"
                >
                  <X className="w-5 h-5" />
                </button>
              )}

              <div
                className={`transition-all duration-300 bg-white shadow-2xl overflow-y-auto ${
                  deviceView === "desktop"
                    ? "w-full rounded-2xl border border-slate-300 max-h-[720px]"
                    : deviceView === "tablet"
                    ? "w-[768px] rounded-[36px] border-[12px] border-slate-800 max-h-[720px]"
                    : "w-[375px] rounded-[44px] border-[14px] border-slate-900 max-h-[700px]"
                }`}
              >
                {/* Embedded Storefront Canvas */}
                <StoreRenderer
                  config={storeConfig}
                  isInteractive={true}
                  selectedSectionId={selectedSectionId}
                  onSelectSection={(secId) => {
                    setSelectedSectionId(secId);
                    setRightTab("inspector");
                  }}
                />
              </div>
            </div>

            {/* ============================================================ */}
            {/* PANEL 3: RIGHT PANEL — VISUAL DESIGN & SECTION INSPECTOR */}
            {/* ============================================================ */}
            <div className="lg:col-span-3 rounded-3xl bg-white border border-slate-200/90 shadow-sm p-4 space-y-4 h-[750px] overflow-y-auto flex flex-col">
              {/* Tab Bar */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setRightTab("styles")}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                    rightTab === "styles"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Styles</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRightTab("sections")}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                    rightTab === "sections"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Sections</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRightTab("inspector")}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                    rightTab === "inspector"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>
              </div>

              {/* TAB 1: VISUAL STYLES */}
              {rightTab === "styles" && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Store Name</label>
                    <input
                      type="text"
                      value={storeConfig.brand.name}
                      onChange={(e) => {
                        pushConfig({
                          ...storeConfig,
                          brand: { ...storeConfig.brand, name: e.target.value },
                          header: { ...storeConfig.header, logoText: e.target.value },
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Top Announcement</label>
                    <input
                      type="text"
                      value={storeConfig.header.announcementText}
                      onChange={(e) => {
                        pushConfig({
                          ...storeConfig,
                          header: { ...storeConfig.header, announcementText: e.target.value },
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>

                  {/* Colors */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <span className="font-bold text-slate-500 uppercase tracking-wider block">
                      Color Palette
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Primary Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={storeConfig.theme.primaryColor}
                            onChange={(e) => {
                              pushConfig({
                                ...storeConfig,
                                theme: { ...storeConfig.theme, primaryColor: e.target.value },
                              });
                            }}
                            className="w-8 h-8 rounded-lg cursor-pointer p-0.5 border"
                          />
                          <span className="font-mono text-[10px] text-slate-600 uppercase">
                            {storeConfig.theme.primaryColor}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Accent / CTA</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={storeConfig.theme.accentColor}
                            onChange={(e) => {
                              pushConfig({
                                ...storeConfig,
                                theme: { ...storeConfig.theme, accentColor: e.target.value },
                              });
                            }}
                            className="w-8 h-8 rounded-lg cursor-pointer p-0.5 border"
                          />
                          <span className="font-mono text-[10px] text-slate-600 uppercase">
                            {storeConfig.theme.accentColor}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Background</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={storeConfig.theme.backgroundColor || "#ffffff"}
                            onChange={(e) => {
                              pushConfig({
                                ...storeConfig,
                                theme: { ...storeConfig.theme, backgroundColor: e.target.value },
                              });
                            }}
                            className="w-8 h-8 rounded-lg cursor-pointer p-0.5 border"
                          />
                          <span className="font-mono text-[10px] text-slate-600 uppercase">
                            {storeConfig.theme.backgroundColor || "#ffffff"}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Card Surface</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={storeConfig.theme.cardBackgroundColor || "#f8fafc"}
                            onChange={(e) => {
                              pushConfig({
                                ...storeConfig,
                                theme: { ...storeConfig.theme, cardBackgroundColor: e.target.value },
                              });
                            }}
                            className="w-8 h-8 rounded-lg cursor-pointer p-0.5 border"
                          />
                          <span className="font-mono text-[10px] text-slate-600 uppercase">
                            {storeConfig.theme.cardBackgroundColor || "#f8fafc"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Typography */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <span className="font-bold text-slate-500 uppercase tracking-wider block">
                      Typography
                    </span>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Heading Font Family</label>
                      <select
                        value={storeConfig.theme.headingFont || "Plus Jakarta Sans"}
                        onChange={(e) => {
                          pushConfig({
                            ...storeConfig,
                            theme: { ...storeConfig.theme, headingFont: e.target.value },
                          });
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <option value="Playfair Display">Playfair Display (Traditional Serif)</option>
                        <option value="Cinzel">Cinzel (Luxury Roman Serif)</option>
                        <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Geometric)</option>
                        <option value="Inter">Inter (Clean Neutral)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SECTIONS MANAGEMENT */}
              {rightTab === "sections" && (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-500 uppercase tracking-wider">
                      Page Sections ({storeConfig.sections.length})
                    </span>
                  </div>

                  <div className="space-y-2">
                    {storeConfig.sections.map((sec: any, idx: number) => (
                      <div
                        key={sec.id}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                          selectedSectionId === sec.id
                            ? "bg-emerald-50 border-emerald-300 shadow-xs"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div
                          onClick={() => {
                            setSelectedSectionId(sec.id);
                            setRightTab("inspector");
                          }}
                          className="flex-1 overflow-hidden cursor-pointer"
                        >
                          <div className="font-bold text-slate-900 capitalize truncate">
                            {sec.type.replace("_", " ")}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {sec.data?.title || sec.data?.headline || "Dynamic Section"}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, "up")}
                            className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-20"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === storeConfig.sections.length - 1}
                            onClick={() => moveSection(idx, "down")}
                            className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-20"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(sec.id)}
                            className="p-1 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600"
                            title="Remove section"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Section Pills */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Add New Section:
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { type: "faq", label: "+ FAQ Accordion" },
                        { type: "reviews", label: "+ Testimonials" },
                        { type: "promo_banner", label: "+ Promo Banner" },
                        { type: "newsletter", label: "+ Newsletter" },
                        { type: "categories", label: "+ Categories" },
                        { type: "about", label: "+ About Story" },
                      ].map((item, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => addSection(item.type)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-[11px] font-bold text-slate-700 text-left transition-colors"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SELECTED SECTION INSPECTOR */}
              {rightTab === "inspector" && (
                <div className="space-y-4 text-xs">
                  {selectedSection ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="font-bold text-slate-900 capitalize">
                          {selectedSection.type.replace("_", " ")} Settings
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {selectedSection.id}
                        </span>
                      </div>

                      {/* Headline / Title */}
                      {(selectedSection.data?.headline !== undefined ||
                        selectedSection.data?.title !== undefined) && (
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Section Headline</label>
                          <input
                            type="text"
                            value={selectedSection.data.headline || selectedSection.data.title || ""}
                            onChange={(e) => {
                              const updatedSections = storeConfig.sections.map((s: any) =>
                                s.id === selectedSection.id
                                  ? {
                                      ...s,
                                      data: {
                                        ...s.data,
                                        headline: s.data.headline !== undefined ? e.target.value : undefined,
                                        title: s.data.title !== undefined ? e.target.value : undefined,
                                      },
                                    }
                                  : s
                              );
                              pushConfig({ ...storeConfig, sections: updatedSections });
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                          />
                        </div>
                      )}

                      {/* Subheadline / Subtitle */}
                      {(selectedSection.data?.subheadline !== undefined ||
                        selectedSection.data?.subtitle !== undefined) && (
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Subheadline</label>
                          <textarea
                            rows={3}
                            value={selectedSection.data.subheadline || selectedSection.data.subtitle || ""}
                            onChange={(e) => {
                              const updatedSections = storeConfig.sections.map((s: any) =>
                                s.id === selectedSection.id
                                  ? {
                                      ...s,
                                      data: {
                                        ...s.data,
                                        subheadline: s.data.subheadline !== undefined ? e.target.value : undefined,
                                        subtitle: s.data.subtitle !== undefined ? e.target.value : undefined,
                                      },
                                    }
                                  : s
                              );
                              pushConfig({ ...storeConfig, sections: updatedSections });
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                          />
                        </div>
                      )}

                      {/* Hero Layout Variation Toggle */}
                      {selectedSection.type === "hero" && (
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Hero Layout Variation</label>
                          <select
                            value={selectedSection.data?.layout || "split"}
                            onChange={(e) => {
                              const updatedSections = storeConfig.sections.map((s: any) =>
                                s.id === selectedSection.id
                                  ? { ...s, data: { ...s.data, layout: e.target.value } }
                                  : s
                              );
                              pushConfig({ ...storeConfig, sections: updatedSections });
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                          >
                            <option value="split">Split-Screen with Imagery</option>
                            <option value="centered">Centered Headline & Badges</option>
                            <option value="full_width">Full-Width Image with Overlay Card</option>
                          </select>
                        </div>
                      )}

                      {/* Products Layout Variation Toggle */}
                      {selectedSection.type === "products" && (
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Products Display Mode</label>
                          <select
                            value={selectedSection.data?.layout || "grid"}
                            onChange={(e) => {
                              const updatedSections = storeConfig.sections.map((s: any) =>
                                s.id === selectedSection.id
                                  ? { ...s, data: { ...s.data, layout: e.target.value } }
                                  : s
                              );
                              pushConfig({ ...storeConfig, sections: updatedSections });
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                          >
                            <option value="grid">Responsive Multi-Column Grid</option>
                            <option value="carousel">Horizontal Scrollable Carousel</option>
                          </select>
                        </div>
                      )}

                      {/* Ask AI to Rewrite this section */}
                      <button
                        type="button"
                        onClick={() => {
                          setChatPrompt(`Redesign and polish only the ${selectedSection.type} section`);
                        }}
                        className="w-full py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-100 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ask AI to Polish This Section</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-12 space-y-3 text-slate-400">
                      <Sliders className="w-10 h-10 mx-auto text-slate-300" />
                      <p className="text-xs">
                        Click any section inside the preview canvas to inspect and edit its properties directly.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

