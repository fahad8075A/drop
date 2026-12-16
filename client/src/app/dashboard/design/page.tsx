"use client";

import React, { useEffect, useState } from "react";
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
} from "lucide-react";

const EXAMPLE_PROMPTS = [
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
      "Build a premium sneaker ecommerce store named UrbanStep. Use a black and white theme with bold typography, a full-width hero banner, featured collections, best-selling sneakers, product filters, customer reviews, promotional banners, a shopping cart, and a responsive checkout. Make the design modern, minimal, and premium.",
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
      "Design a Scandinavian minimalist home decor store named Nordic Living Atelier with clean whitespace, warm wood textures, ambient lighting catalog, interior styling tips, and high-converting cart.",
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
  "Analyzing ecommerce prompt & brand intent...",
  "Synthesizing color palette & typography pairing...",
  "Structuring high-converting section layouts...",
  "Curating high-margin dropshipping SKUs & imagery...",
  "Compiling responsive storefront preview...",
];

export default function WebsiteBuilderPage() {
  const { activeStore, user, stores } = useAuth();

  // Mode: "prompt" (Initial generation) | "studio" (Split-screen live editor)
  const [viewMode, setViewMode] = useState<"prompt" | "studio">("prompt");
  const [deviceView, setDeviceView] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [activeTab, setActiveTab] = useState<"ai" | "theme" | "sections" | "products">("ai");

  // Prompt Form State
  const [prompt, setPrompt] = useState(EXAMPLE_PROMPTS[0].prompt);
  const [storeName, setStoreName] = useState(EXAMPLE_PROMPTS[0].storeName);
  const [category, setCategory] = useState(EXAMPLE_PROMPTS[0].category);
  const [primaryColor, setPrimaryColor] = useState(EXAMPLE_PROMPTS[0].primaryColor);
  const [accentColor, setAccentColor] = useState(EXAMPLE_PROMPTS[0].accentColor);
  const [headingFont, setHeadingFont] = useState(EXAMPLE_PROMPTS[0].headingFont);

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);

  // Store Studio State
  const [storeConfig, setStoreConfig] = useState<any | null>(null);
  const [aiFollowUpPrompt, setAiFollowUpPrompt] = useState("");
  const [isModifying, setIsModifying] = useState(false);
  const [aiHistory, setAiHistory] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "Store generated! You can tell me to change colors, modify copy, add discount banners, or reorganize sections.",
    },
  ]);

  // Undo / Redo State Stack
  const [historyStack, setHistoryStack] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Versioning & Rollback State
  const [versions, setVersions] = useState<Array<{ id: string; versionNumber: number; name: string; prompt: string | null; isPublished: boolean; createdAt: string }>>([]);
  const [isVersionsOpen, setIsVersionsOpen] = useState(false);
  const [isRollingBack, setIsRollingBack] = useState(false);
  const [activeVersionNumber, setActiveVersionNumber] = useState<number>(1);

  // Saving & Publishing State
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [currentStoreSlug, setCurrentStoreSlug] = useState("");
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Push new config into Undo/Redo history stack
  const pushConfigToHistory = (newConfig: any) => {
    const cloned = JSON.parse(JSON.stringify(newConfig));
    setHistoryStack((prev) => {
      const nextStack = prev.slice(0, historyIndex + 1);
      return [...nextStack, cloned];
    });
    setHistoryIndex((prev) => prev + 1);
    setStoreConfig(cloned);
  };

  // Undo action
  const handleUndo = () => {
    if (historyIndex > 0) {
      const targetIndex = historyIndex - 1;
      const targetConfig = historyStack[targetIndex];
      setHistoryIndex(targetIndex);
      setStoreConfig(JSON.parse(JSON.stringify(targetConfig)));
      setNotification({
        type: "success",
        message: `Undo applied (Step ${targetIndex + 1} of ${historyStack.length})`,
      });
    }
  };

  // Redo action
  const handleRedo = () => {
    if (historyIndex < historyStack.length - 1) {
      const targetIndex = historyIndex + 1;
      const targetConfig = historyStack[targetIndex];
      setHistoryIndex(targetIndex);
      setStoreConfig(JSON.parse(JSON.stringify(targetConfig)));
      setNotification({
        type: "success",
        message: `Redo applied (Step ${targetIndex + 1} of ${historyStack.length})`,
      });
    }
  };

  // Fetch version history for active store
  const fetchStoreVersions = async (storeId: string) => {
    try {
      const res = await api.get(`/stores/${storeId}/versions`);
      if (Array.isArray(res)) {
        setVersions(res);
      }
    } catch (e) {
      console.log("Could not load versions:", e);
    }
  };

  // Rollback to specific version
  const handleRollback = async (versionNumber: number) => {
    if (!activeStore) return;
    setIsRollingBack(true);
    try {
      const result = await api.post(`/stores/${activeStore.id}/rollback/${versionNumber}`);
      if (result?.config) {
        pushConfigToHistory(result.config);
        setActiveVersionNumber(result.activeVersion || versionNumber);
        setNotification({
          type: "success",
          message: `Successfully rolled back to version ${versionNumber}!`,
        });
        setIsVersionsOpen(false);
        fetchStoreVersions(activeStore.id);
      }
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err?.message || "Failed to rollback version.",
      });
    } finally {
      setIsRollingBack(false);
    }
  };

  // Load existing theme or draft if active store exists
  useEffect(() => {
    if (!activeStore) return;
    setCurrentStoreSlug(activeStore.slug);

    // Try fetching existing store configuration
    api
      .get(`/stores/${activeStore.id}/configuration`)
      .then((data) => {
        if (data?.config && data.config.brand) {
          pushConfigToHistory(data.config);
          setActiveVersionNumber(data.currentVersion || 1);
          setViewMode("studio");
          fetchStoreVersions(activeStore.id);
        } else {
          // Fallback to template API
          api
            .get(`/templates/stores/${activeStore.id}`)
            .then((themeData) => {
              if (themeData?.draft || themeData?.published) {
                const cfg = themeData.draft || themeData.published;
                if (cfg.brand && cfg.sections) {
                  pushConfigToHistory(cfg);
                  setViewMode("studio");
                }
              }
            })
            .catch(() => {});
        }
      })
      .catch((e) => console.log("No existing configuration:", e));
  }, [activeStore]);

  // Generate Store Handler
  const handleGenerateStore = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setGenerationStep(0);
    setNotification(null);

    // Animate progress steps
    const stepInterval = setInterval(() => {
      setGenerationStep((prev) => {
        if (prev < GENERATION_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 600);

    try {
      const generated = await api.post("/ai/generate-store", {
        prompt,
        storeName: storeName || undefined,
        category: category || undefined,
        brandColors: {
          primary: primaryColor,
          accent: accentColor,
        },
        typography: {
          headingFont,
          bodyFont: "Inter",
        },
      });

      clearInterval(stepInterval);
      setHistoryStack([generated]);
      setHistoryIndex(0);
      setStoreConfig(generated);
      setCurrentStoreSlug(generated.brand.slug);
      setViewMode("studio");
      setNotification({
        type: "success",
        message: `Generated storefront for "${generated.brand.name}"! Preview and customize below.`,
      });
    } catch (err: any) {
      clearInterval(stepInterval);
      setNotification({
        type: "error",
        message: err?.message || "Failed to generate store configuration. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Conversational AI Customization Handler
  const handleAiModify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiFollowUpPrompt.trim() || !storeConfig) return;

    const userMsg = aiFollowUpPrompt.trim();
    setAiFollowUpPrompt("");
    setIsModifying(true);
    setAiHistory((prev) => [...prev, { role: "user", text: userMsg }]);

    try {
      const result = await api.post("/ai/customize-store", {
        prompt: userMsg,
        currentConfig: storeConfig,
        storeId: activeStore?.id,
      });

      pushConfigToHistory(result.updatedConfig);
      const assistantText = result.changesSummary || "Updated your storefront configuration.";
      setAiHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text: assistantText,
        },
      ]);

      // If activeStore exists, record to backend conversation log
      if (activeStore) {
        api.post("/ai/conversations", {
          storeId: activeStore.id,
          role: "user",
          content: userMsg,
        }).catch(() => {});
      }
    } catch (err: any) {
      setAiHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Could not apply modification: ${err?.message || "Please try a different prompt."}`,
        },
      ]);
    } finally {
      setIsModifying(false);
    }
  };

  // Save Draft Handler
  const handleSaveDraft = async () => {
    if (!storeConfig) return;
    setIsSaving(true);
    setNotification(null);

    try {
      if (activeStore) {
        // Save via store configuration endpoint to create a new version snapshot
        const res = await api.put(`/stores/${activeStore.id}/configuration`, {
          config: storeConfig,
          name: storeConfig.brand.name,
          prompt: "Manual draft save from studio",
        });
        if (res?.version) {
          setActiveVersionNumber(res.version);
          fetchStoreVersions(activeStore.id);
        }
      } else {
        await api.post("/ai/save", {
          name: storeConfig.brand.name,
          slug: currentStoreSlug || storeConfig.brand.slug,
          config: storeConfig,
          products: storeConfig.sampleProducts,
          publishNow: false,
        });
      }

      setNotification({
        type: "success",
        message: "Draft saved successfully. Created a new snapshot version.",
      });
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err?.message || "Failed to save draft. Check subscription store quota.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Publish Live Store Handler
  const handlePublishStore = async () => {
    if (!storeConfig) return;
    setIsPublishing(true);
    setNotification(null);

    try {
      const result = await api.post("/ai/save", {
        storeId: activeStore?.id,
        name: storeConfig.brand.name,
        slug: currentStoreSlug || storeConfig.brand.slug,
        config: storeConfig,
        products: storeConfig.sampleProducts,
        publishNow: true,
      });

      if (activeStore) {
        fetchStoreVersions(activeStore.id);
      }

      setPublishedUrl(result.publicUrl);
      setNotification({
        type: "success",
        message: `Store published live! Customers can now checkout at ${result.publicUrl}`,
      });
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err?.message || "Failed to publish store. Verify subscription plan limits.",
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

    const updated = { ...storeConfig, sections };
    pushConfigToHistory(updated);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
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

      {/* MODE 1: PROMPT INPUT GENERATOR INTERFACE */}
      {viewMode === "prompt" && (
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold border border-white/10 backdrop-blur-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Autonomous Prompt-to-Store Engine</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Build an Entire Ecommerce Storefront with Natural Language
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
                Describe your desired products, aesthetic, and brand identity. DropPilot automatically synthesizes
                responsive storefront layouts, color palettes, curated supplier SKUs, and checkout flows in seconds.
              </p>
            </div>
          </div>

          {/* Prompt Form Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
            <form onSubmit={handleGenerateStore} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Describe Your Desired Ecommerce Storefront
                </label>
                <textarea
                  rows={4}
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Build a premium Kerala pickle ecommerce website with a traditional Kerala theme, dark green and cream colors, modern typography, attractive product cards, shopping cart, testimonials, product categories and responsive design."
                  className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm placeholder-slate-400 outline-none focus:border-emerald-600 focus:bg-white transition-all shadow-inner leading-relaxed"
                />
              </div>

              {/* 1-Click Popular Presets */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Or pick a proven high-converting blueprint:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {EXAMPLE_PROMPTS.map((ex, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPrompt(ex.prompt);
                        setStoreName(ex.storeName);
                        setCategory(ex.category);
                        setPrimaryColor(ex.primaryColor);
                        setAccentColor(ex.accentColor);
                        setHeadingFont(ex.headingFont);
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
              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Store Brand Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Malabar Heritage Pickles"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Industry Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Traditional Ethnic Foods"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Primary Brand Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-9 h-9 rounded-xl border border-slate-200 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono uppercase"
                    />
                  </div>
                </div>
              </div>

              {/* Generation Button & Progress */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isGenerating || !prompt.trim()}
                  className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md shadow-emerald-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isGenerating ? "Synthesizing Complete Storefront..." : "Generate Store with AI"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Multi-step progress animation */}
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

      {/* MODE 2: SPLIT-PANE LIVE STUDIO & CONVERSATIONAL EDITOR */}
      {viewMode === "studio" && storeConfig && (
        <div className="space-y-4">
          {/* Top Action & Viewport Bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Left: Store identity, New Prompt, and Undo/Redo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode("prompt")}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
              >
                ← New Prompt
              </button>
              <div>
                <span className="font-black text-base text-slate-900">
                  {storeConfig.brand.name}
                </span>
                <span className="text-[10px] font-mono text-slate-400 block -mt-0.5">
                  Slug: /{currentStoreSlug || storeConfig.brand.slug}
                </span>
              </div>

              {/* Undo / Redo Controls */}
              <div className="flex items-center gap-1 border-l pl-3 ml-2 border-slate-200">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historyIndex <= 0}
                  title="Undo last change"
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={historyIndex >= historyStack.length - 1}
                  title="Redo change"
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

            {/* Center: Device Viewport Switcher */}
            <div className="bg-slate-100 p-1 rounded-xl inline-flex gap-1 border border-slate-200/80">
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
                <span>Desktop</span>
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
                <span>Tablet (768px)</span>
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
                <span>Mobile (375px)</span>
              </button>
            </div>

            {/* Right: Version History, Save Draft, Publish */}
            <div className="flex items-center gap-2">
              {/* Version History Dropdown Toggle */}
              {activeStore && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsVersionsOpen(!isVersionsOpen)}
                    className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors flex items-center gap-1"
                  >
                    <History className="w-3.5 h-3.5 text-slate-500" />
                    <span>v{activeVersionNumber}</span>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {/* Versions Popover */}
                  {isVersionsOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50 space-y-2">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-black text-slate-900">Version History</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {versions.length} versions
                        </span>
                      </div>
                      <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 text-xs">
                        {versions.length === 0 ? (
                          <div className="p-3 text-center text-[11px] text-slate-400">
                            No previous snapshots saved. Save draft to create snapshots.
                          </div>
                        ) : (
                          versions.map((ver) => (
                            <div
                              key={ver.id}
                              className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                                ver.versionNumber === activeVersionNumber
                                  ? "bg-emerald-50 border-emerald-300"
                                  : "bg-slate-50 border-slate-200/80 hover:bg-slate-100/80"
                              }`}
                            >
                              <div className="overflow-hidden">
                                <div className="font-bold text-slate-900 flex items-center gap-1 truncate">
                                  <span>v{ver.versionNumber}</span>
                                  {ver.isPublished && (
                                    <span className="px-1.5 py-0.2 bg-emerald-600 text-white rounded text-[9px] font-black">
                                      LIVE
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {ver.name}
                                </div>
                              </div>
                              {ver.versionNumber !== activeVersionNumber && (
                                <button
                                  type="button"
                                  disabled={isRollingBack}
                                  onClick={() => handleRollback(ver.versionNumber)}
                                  className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 transition-colors shrink-0"
                                >
                                  Restore
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-slate-400" />
                <span>{isSaving ? "Saving..." : "Save Draft"}</span>
              </button>

              <button
                type="button"
                onClick={handlePublishStore}
                disabled={isPublishing}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isPublishing ? "Publishing..." : "Publish Live Store"}</span>
              </button>

              {publishedUrl && (
                <a
                  href={publishedUrl}
                  target="_blank"
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                  title="Open Live Store in New Tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Split Screen Studio Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT STUDIO PANEL: Tabs (AI Assistant, Theme, Sections, SKUs) */}
            <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200/90 shadow-sm p-5 space-y-4">
              {/* Studio Tabs */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTab("ai")}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                    activeTab === "ai"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Copilot</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("theme")}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                    activeTab === "theme"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Styles</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("sections")}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                    activeTab === "sections"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Sections</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("products")}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                    activeTab === "products"
                      ? "bg-white text-emerald-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>SKUs</span>
                </button>
              </div>

              {/* TAB 1: CONVERSATIONAL AI COPILOT */}
              {activeTab === "ai" && (
                <div className="space-y-4">
                  <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-[11px] text-emerald-950">
                    💡 <strong>Conversational Copilot:</strong> Type any modification to update styling,
                    colors, banners, or typography in real-time.
                  </div>

                  {/* Chat Log */}
                  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                    {aiHistory.map((msg, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-2xl text-xs leading-relaxed ${
                          msg.role === "user"
                            ? "bg-emerald-700 text-white ml-6 text-right"
                            : "bg-slate-50 border border-slate-200/80 text-slate-800 mr-6"
                        }`}
                      >
                        {msg.text}
                      </div>
                    ))}
                    {isModifying && (
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-center gap-2">
                        <div className="w-3 h-3 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                        <span>AI synthesizing modifications...</span>
                      </div>
                    )}
                  </div>

                  {/* Suggestion Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      "Apply Kerala dark green & cream theme",
                      "Add customer reviews & testimonials",
                      "Add 20% discount flash sale banner",
                      "Switch to Playfair serif typography",
                      "Show product categories showcase",
                    ].map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAiFollowUpPrompt(sug)}
                        className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-600 border border-slate-200 transition-colors"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleAiModify} className="pt-2 flex gap-2">
                    <input
                      type="text"
                      required
                      value={aiFollowUpPrompt}
                      onChange={(e) => setAiFollowUpPrompt(e.target.value)}
                      placeholder="e.g. Change accent color to golden amber..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-emerald-600 focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={isModifying || !aiFollowUpPrompt.trim()}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: MANUAL THEME & STYLES */}
              {activeTab === "theme" && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Store Brand Title</label>
                    <input
                      type="text"
                      value={storeConfig.brand.name}
                      onChange={(e) => {
                        const updated = {
                          ...storeConfig,
                          brand: { ...storeConfig.brand, name: e.target.value },
                          header: { ...storeConfig.header, logoText: e.target.value },
                        };
                        pushConfigToHistory(updated);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Top Announcement Bar</label>
                    <input
                      type="text"
                      value={storeConfig.header.announcementText}
                      onChange={(e) => {
                        const updated = {
                          ...storeConfig,
                          header: { ...storeConfig.header, announcementText: e.target.value },
                        };
                        pushConfigToHistory(updated);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                    />
                  </div>

                  {/* Color Palette Grid */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Primary Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={storeConfig.theme.primaryColor}
                          onChange={(e) => {
                            const updated = {
                              ...storeConfig,
                              theme: { ...storeConfig.theme, primaryColor: e.target.value },
                            };
                            pushConfigToHistory(updated);
                          }}
                          className="w-8 h-8 rounded-lg cursor-pointer p-0.5 border"
                        />
                        <span className="font-mono text-[11px] text-slate-600">
                          {storeConfig.theme.primaryColor}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Accent / CTA Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={storeConfig.theme.accentColor}
                          onChange={(e) => {
                            const updated = {
                              ...storeConfig,
                              theme: { ...storeConfig.theme, accentColor: e.target.value },
                            };
                            pushConfigToHistory(updated);
                          }}
                          className="w-8 h-8 rounded-lg cursor-pointer p-0.5 border"
                        />
                        <span className="font-mono text-[11px] text-slate-600">
                          {storeConfig.theme.accentColor}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Background Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={storeConfig.theme.backgroundColor || "#ffffff"}
                          onChange={(e) => {
                            const updated = {
                              ...storeConfig,
                              theme: { ...storeConfig.theme, backgroundColor: e.target.value },
                            };
                            pushConfigToHistory(updated);
                          }}
                          className="w-8 h-8 rounded-lg cursor-pointer p-0.5 border"
                        />
                        <span className="font-mono text-[11px] text-slate-600">
                          {storeConfig.theme.backgroundColor || "#ffffff"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Typography Font</label>
                      <select
                        value={storeConfig.theme.headingFont || "Plus Jakarta Sans"}
                        onChange={(e) => {
                          const updated = {
                            ...storeConfig,
                            theme: { ...storeConfig.theme, headingFont: e.target.value },
                          };
                          pushConfigToHistory(updated);
                        }}
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 font-medium"
                      >
                        <option value="Playfair Display, serif">Playfair Display (Traditional)</option>
                        <option value="Cinzel, serif">Cinzel (Luxury Roman)</option>
                        <option value="Plus Jakarta Sans, sans-serif">Plus Jakarta Sans (Modern)</option>
                        <option value="Inter, sans-serif">Inter (Clean Minimal)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SECTIONS VISIBILITY & REORDERING */}
              {activeTab === "sections" && (
                <div className="space-y-2 text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-wider block mb-2">
                    Organize Page Sections ({storeConfig.sections.length})
                  </span>
                  {storeConfig.sections.map((sec: any, idx: number) => (
                    <div
                      key={sec.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="overflow-hidden flex-1">
                        <div className="font-bold text-slate-900 capitalize flex items-center gap-1.5">
                          <span>{sec.type.replace("_", " ")}</span>
                          {sec.enabled === false && (
                            <span className="text-[9px] font-bold text-rose-500 uppercase">Hidden</span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {sec.data?.title || sec.data?.headline || "Dynamic Section"}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {/* Move Up */}
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, "up")}
                          className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-20"
                          title="Move section up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        {/* Move Down */}
                        <button
                          type="button"
                          disabled={idx === storeConfig.sections.length - 1}
                          onClick={() => moveSection(idx, "down")}
                          className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-20"
                          title="Move section down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        {/* Visibility Checkbox */}
                        <input
                          type="checkbox"
                          checked={sec.enabled !== false}
                          onChange={(e) => {
                            const updatedSections = [...storeConfig.sections];
                            updatedSections[idx] = { ...sec, enabled: e.target.checked };
                            pushConfigToHistory({ ...storeConfig, sections: updatedSections });
                          }}
                          className="w-4 h-4 ml-1 rounded text-emerald-600 focus:ring-0 cursor-pointer"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: SAMPLE PRODUCTS & PRICING */}
              {activeTab === "products" && (
                <div className="space-y-3 text-xs max-h-[380px] overflow-y-auto pr-1">
                  <span className="font-bold text-slate-500 uppercase tracking-wider block">
                    Curated SKU Inventory ({storeConfig.sampleProducts?.length || 0})
                  </span>
                  {(storeConfig.sampleProducts || []).map((p: any, idx: number) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={p.images?.[0]}
                          alt={p.title}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div className="overflow-hidden flex-1">
                          <input
                            type="text"
                            value={p.title}
                            onChange={(e) => {
                              const updatedProds = [...storeConfig.sampleProducts];
                              updatedProds[idx] = { ...p, title: e.target.value };
                              pushConfigToHistory({ ...storeConfig, sampleProducts: updatedProds });
                            }}
                            className="w-full font-bold text-slate-900 bg-transparent outline-none truncate"
                          />
                          <span className="text-[10px] text-slate-400">{p.sku}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-500">Retail Price ($)</label>
                          <input
                            type="number"
                            value={p.price}
                            onChange={(e) => {
                              const updatedProds = [...storeConfig.sampleProducts];
                              updatedProds[idx] = { ...p, price: parseFloat(e.target.value) || 0 };
                              pushConfigToHistory({ ...storeConfig, sampleProducts: updatedProds });
                            }}
                            className="w-full px-2 py-1 rounded bg-white border border-slate-200"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500">Compare Price ($)</label>
                          <input
                            type="number"
                            value={p.compareAtPrice || ""}
                            onChange={(e) => {
                              const updatedProds = [...storeConfig.sampleProducts];
                              updatedProds[idx] = {
                                ...p,
                                compareAtPrice: parseFloat(e.target.value) || null,
                              };
                              pushConfigToHistory({ ...storeConfig, sampleProducts: updatedProds });
                            }}
                            className="w-full px-2 py-1 rounded bg-white border border-slate-200"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT STUDIO PANEL: Real-time Device Frame Canvas */}
            <div className="lg:col-span-8 flex justify-center bg-slate-100/80 p-4 sm:p-8 rounded-3xl border border-slate-200/90 overflow-hidden min-h-[720px]">
              <div
                className={`transition-all duration-300 bg-white shadow-2xl overflow-y-auto ${
                  deviceView === "desktop"
                    ? "w-full rounded-2xl border border-slate-300 max-h-[820px]"
                    : deviceView === "tablet"
                    ? "w-[768px] rounded-[36px] border-[12px] border-slate-800 max-h-[820px]"
                    : "w-[375px] rounded-[44px] border-[14px] border-slate-900 max-h-[780px]"
                }`}
              >
                {/* Embedded dynamic storefront */}
                <StoreRenderer config={storeConfig} isInteractive={true} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}