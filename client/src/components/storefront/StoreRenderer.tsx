"use client";

import React, { useState } from "react";
import {
  ShoppingBag,
  Search,
  Star,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  ArrowRight,
  Eye,
  ExternalLink,
  Tag,
  Mail,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export interface StoreRendererProps {
  config: any;
  liveProducts?: any[];
  isInteractive?: boolean;
  selectedSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
  onAddToCart?: (product: any) => void;
  onCheckoutSubmit?: (orderData: any) => Promise<any>;
}

export function StoreRenderer({
  config,
  liveProducts,
  isInteractive = true,
  selectedSectionId,
  onSelectSection,
  onAddToCart,
  onCheckoutSubmit,
}: StoreRendererProps) {
  const [cart, setCart] = useState<Array<{ product: any; quantity: number }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<any | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [carouselIndex, setCarouselIndex] = useState(0);

  if (!config) {
    return (
      <div className="p-12 text-center text-slate-400 text-xs">
        No store configuration loaded.
      </div>
    );
  }

  const {
    brand = { name: "DropPilot Store", tagline: "Quality Goods" },
    theme = {
      primaryColor: "#0f172a",
      accentColor: "#4f46e5",
      backgroundColor: "#ffffff",
      cardBackgroundColor: "#f8fafc",
      textColor: "#0f172a",
      headingFont: "Plus Jakarta Sans",
      bodyFont: "Inter",
    },
    header = {
      showAnnouncement: true,
      announcementText: "Free worldwide shipping on orders over $75",
      logoText: brand.name,
      navLinks: [{ label: "Products", href: "#products" }],
    },
    sections = [],
    sampleProducts = [],
  } = config;

  // Use live products from database if available, otherwise sample products
  const allProducts = liveProducts && liveProducts.length > 0 ? liveProducts : sampleProducts;
  const filteredProducts = allProducts.filter((p: any) =>
    p.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (product: any) => {
    if (onAddToCart) {
      onAddToCart(product);
    }
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, quantity: item.quantity + delta } : item))
        .filter((i) => i.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Wrapper for selectable section
  const renderSectionWrapper = (sec: any, children: React.ReactNode) => {
    const isSelected = selectedSectionId === sec.id;
    return (
      <div
        key={sec.id}
        onClick={(e) => {
          if (onSelectSection) {
            e.stopPropagation();
            onSelectSection(sec.id);
          }
        }}
        className={`relative transition-all duration-200 group ${
          onSelectSection ? "cursor-pointer" : ""
        } ${isSelected ? "ring-2 ring-emerald-600 ring-offset-2 z-10" : "hover:outline-dashed hover:outline-1 hover:outline-emerald-400"}`}
      >
        {isSelected && (
          <div className="absolute top-2 left-2 z-20 bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md shadow-md flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Editing: {sec.type.replace("_", " ")}</span>
          </div>
        )}
        {children}
      </div>
    );
  };

  return (
    <div
      className="min-h-full flex flex-col justify-between text-slate-900 transition-colors duration-300"
      style={{
        backgroundColor: theme.backgroundColor || "#ffffff",
        color: theme.textColor || "#0f172a",
        fontFamily: theme.bodyFont ? `${theme.bodyFont}, sans-serif` : "inherit",
      }}
    >
      {/* Import Web Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,600&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
      `}</style>

      <div>
        {/* Top Announcement Bar */}
        {header.showAnnouncement && (
          <div
            style={{ backgroundColor: theme.primaryColor || "#0f172a" }}
            className="py-2.5 px-4 text-center text-xs font-bold text-white tracking-wide shadow-xs flex items-center justify-center gap-2"
          >
            <span>{header.announcementText}</span>
          </div>
        )}

        {/* Storefront Header */}
        <header
          className={`sticky top-0 z-30 transition-all border-b border-slate-200/80 px-4 sm:px-6 py-3 sm:py-4 ${
            header.transparent ? "bg-white/80 backdrop-blur-md" : "bg-white shadow-2xs"
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span
                style={{
                  color: theme.primaryColor || "#0f172a",
                  fontFamily: theme.headingFont || "inherit",
                }}
                className="text-lg sm:text-2xl font-black tracking-tight"
              >
                {header.logoText || brand.name}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 hidden xs:inline">
                Verified Store
              </span>
            </div>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
              {(header.navLinks || []).map((link: any, idx: number) => (
                <a
                  key={idx}
                  href={link.href}
                  className="hover:text-emerald-700 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Search & Cart Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative hidden sm:block w-48 lg:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search catalog..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-xs text-slate-900 outline-none focus:bg-white focus:border-emerald-600 transition-all"
                />
              </div>

              {/* Cart Trigger */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 sm:px-3.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-2 transition-all cursor-pointer"
              >
                <ShoppingBag
                  style={{ color: theme.accentColor || "#d97706" }}
                  className="w-4 h-4"
                />
                <span className="hidden sm:inline">Cart</span>
                {cartItemCount > 0 && (
                  <span
                    style={{ backgroundColor: theme.accentColor || "#d97706" }}
                    className="w-5 h-5 rounded-full text-white text-[10px] font-black flex items-center justify-center"
                  >
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* DYNAMIC SECTIONS IN CONFIG ORDER */}
        {sections
          .filter((sec: any) => sec.enabled !== false)
          .map((sec: any) => {
            switch (sec.type) {
              case "hero": {
                const layout = sec.data?.layout || "split";

                // Variation 1: Centered Hero
                if (layout === "centered") {
                  return renderSectionWrapper(
                    sec,
                    <section className="relative py-16 sm:py-24 px-4 sm:px-6 text-center border-b border-slate-200 overflow-hidden bg-slate-50/50">
                      <div className="max-w-4xl mx-auto space-y-6">
                        {sec.data?.badgeText && (
                          <span
                            style={{ color: theme.accentColor || "#d97706" }}
                            className="inline-block text-xs font-black tracking-wider uppercase px-3.5 py-1 rounded-full bg-white border border-slate-200 shadow-2xs"
                          >
                            {sec.data.badgeText}
                          </span>
                        )}
                        <h1
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.08]"
                        >
                          {sec.data?.headline || "Curated Products for Modern Living"}
                        </h1>
                        <p className="text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                          {sec.data?.subheadline ||
                            "Discover premium craftsmanship with worldwide insured delivery."}
                        </p>
                        <div className="pt-2 flex justify-center items-center gap-3 flex-wrap">
                          <a
                            href={sec.data?.buttonLink || "#products"}
                            style={{ backgroundColor: theme.accentColor || "#d97706" }}
                            className="px-8 py-3.5 rounded-xl text-white font-bold text-xs shadow-md hover:opacity-95 transition-all inline-flex items-center gap-2"
                          >
                            <span>{sec.data?.buttonText || "Shop Collection"}</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                          {sec.data?.secondaryButtonText && (
                            <a
                              href={sec.data?.secondaryButtonLink || "#categories"}
                              className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 font-bold text-xs text-slate-700 transition-colors"
                            >
                              {sec.data.secondaryButtonText}
                            </a>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                }

                // Variation 2: Full-Width Image Hero with Overlay Card
                if (layout === "full_width") {
                  return renderSectionWrapper(
                    sec,
                    <section className="relative min-h-[460px] sm:min-h-[540px] flex items-center justify-center p-6 sm:p-12 border-b border-slate-200 overflow-hidden">
                      <img
                        src={
                          sec.data?.backgroundImage ||
                          "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1600&q=80"
                        }
                        alt={brand.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]" />
                      <div className="relative z-10 max-w-2xl bg-white/95 backdrop-blur-md p-8 sm:p-10 rounded-3xl border border-white/40 shadow-2xl space-y-4 text-center sm:text-left">
                        {sec.data?.badgeText && (
                          <span
                            style={{ color: theme.accentColor || "#d97706" }}
                            className="inline-block text-xs font-black tracking-wider uppercase px-3 py-0.5 rounded-full bg-slate-100"
                          >
                            {sec.data.badgeText}
                          </span>
                        )}
                        <h1
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight"
                        >
                          {sec.data?.headline || "Curated Products"}
                        </h1>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {sec.data?.subheadline}
                        </p>
                        <div className="pt-2">
                          <a
                            href={sec.data?.buttonLink || "#products"}
                            style={{ backgroundColor: theme.accentColor || "#d97706" }}
                            className="px-7 py-3.5 rounded-xl text-white font-bold text-xs shadow-md inline-flex items-center gap-2"
                          >
                            <span>{sec.data?.buttonText || "Shop Collection"}</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </section>
                  );
                }

                // Variation 3 (Default): Split-Screen Hero
                return renderSectionWrapper(
                  sec,
                  <section className="relative py-10 sm:py-20 px-4 sm:px-6 border-b border-slate-200 overflow-hidden">
                    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                      <div className="lg:col-span-6 space-y-5">
                        {sec.data?.badgeText && (
                          <span
                            style={{ color: theme.accentColor || "#d97706" }}
                            className="inline-block text-xs font-black tracking-wider uppercase px-3 py-1 rounded-full bg-slate-100 border border-slate-200"
                          >
                            {sec.data.badgeText}
                          </span>
                        )}
                        <h1
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.08]"
                        >
                          {sec.data?.headline || "Curated Products for Modern Living"}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                          {sec.data?.subheadline ||
                            "Discover premium quality craftsmanship with worldwide insured delivery."}
                        </p>
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          <a
                            href={sec.data?.buttonLink || "#products"}
                            style={{ backgroundColor: theme.accentColor || "#d97706" }}
                            className="px-7 py-3.5 rounded-xl text-white font-bold text-xs shadow-md hover:opacity-95 transition-all inline-flex items-center gap-2"
                          >
                            <span>{sec.data?.buttonText || "Shop Collection"}</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                          {sec.data?.secondaryButtonText && (
                            <a
                              href={sec.data?.secondaryButtonLink || "#categories"}
                              className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 font-bold text-xs text-slate-700 transition-colors shadow-2xs"
                            >
                              {sec.data.secondaryButtonText}
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="lg:col-span-6">
                        <div className="relative rounded-3xl overflow-hidden border border-slate-200/90 shadow-xl aspect-4/3 sm:aspect-16/10 bg-slate-100">
                          <img
                            src={
                              sec.data?.backgroundImage ||
                              "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1600&q=80"
                            }
                            alt={brand.name}
                            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                          />
                          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 shadow-sm flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-emerald-600" />
                              <span>100% Quality Inspected</span>
                            </span>
                            <span className="text-slate-500 font-medium">Free 30-Day Returns</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                );
              }

              case "categories": {
                return renderSectionWrapper(
                  sec,
                  <section
                    id="categories"
                    className="py-10 sm:py-16 px-4 sm:px-6 border-b border-slate-200 bg-slate-50/60"
                  >
                    <div className="max-w-7xl mx-auto space-y-8">
                      <div className="text-center max-w-xl mx-auto">
                        <h3
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight"
                        >
                          {sec.data?.title || "Explore Categories"}
                        </h3>
                        {sec.data?.subtitle && (
                          <p className="text-xs sm:text-sm text-slate-500 mt-1">
                            {sec.data.subtitle}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                        {(sec.data?.items || []).map((cat: any) => (
                          <a
                            key={cat.id}
                            href="#products"
                            className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-2xs hover:shadow-md transition-all h-52 sm:h-64 flex flex-col justify-end p-4 sm:p-5"
                          >
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                            <div className="relative text-white z-10">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                                {cat.itemCount || "Featured"}
                              </p>
                              <h4 className="text-lg sm:text-xl font-black text-white">
                                {cat.name}
                              </h4>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  </section>
                );
              }

              case "products": {
                const layout = sec.data?.layout || "grid";

                // Variation: Horizontal Carousel
                if (layout === "carousel") {
                  return renderSectionWrapper(
                    sec,
                    <section id="products" className="py-10 sm:py-16 px-4 sm:px-6 max-w-7xl mx-auto">
                      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
                        <div>
                          <h3
                            style={{ fontFamily: theme.headingFont || "inherit" }}
                            className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight"
                          >
                            {sec.data?.title || "Featured Carousel"}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">{sec.data?.subtitle}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCarouselIndex((prev) => Math.max(0, prev - 1))}
                            disabled={carouselIndex === 0}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 border border-slate-200"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCarouselIndex((prev) =>
                                Math.min(filteredProducts.length - 1, prev + 1)
                              )
                            }
                            disabled={carouselIndex >= filteredProducts.length - 2}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 border border-slate-200"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 scroll-smooth">
                        {filteredProducts.map((p: any) => (
                          <div
                            key={p.id}
                            className="w-64 sm:w-72 shrink-0 rounded-2xl bg-white border border-slate-200 p-4 shadow-xs"
                          >
                            <img
                              src={p.images?.[0]}
                              alt={p.title}
                              className="w-full h-48 object-cover rounded-xl mb-3"
                            />
                            <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                              {p.title}
                            </h4>
                            <p className="font-black text-sm text-slate-900 mt-1">
                              {formatCurrency(p.price)}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleAdd(p)}
                              style={{ backgroundColor: theme.primaryColor || "#0f172a" }}
                              className="w-full mt-3 py-2 rounded-xl text-white font-bold text-xs"
                            >
                              Add to Cart
                            </button>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                }

                // Default: Responsive Grid
                return renderSectionWrapper(
                  sec,
                  <section id="products" className="py-10 sm:py-16 px-4 sm:px-6 max-w-7xl mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8 pb-4 border-b border-slate-200">
                      <div>
                        <h3
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight"
                        >
                          {sec.data?.title || "Featured Products"}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {sec.data?.subtitle ||
                            "Direct-from-supplier inventory with verified stock sync."}
                        </p>
                      </div>

                      <div className="text-xs font-semibold text-slate-500">
                        Showing <strong className="text-slate-900">{filteredProducts.length}</strong>{" "}
                        items
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                      {filteredProducts.map((p: any) => {
                        const discount =
                          p.compareAtPrice && p.compareAtPrice > p.price
                            ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)
                            : null;

                        return (
                          <div
                            key={p.id}
                            className="group relative rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                          >
                            <div className="relative aspect-square overflow-hidden bg-slate-100">
                              <img
                                src={
                                  p.images?.[0] ||
                                  "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80"
                                }
                                alt={p.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              {p.badge && (
                                <span
                                  style={{ backgroundColor: theme.primaryColor || "#0f172a" }}
                                  className="absolute top-2.5 left-2.5 text-[10px] font-black text-white px-2 py-0.5 rounded-md shadow-xs"
                                >
                                  {p.badge}
                                </span>
                              )}
                              {discount && (
                                <span className="absolute top-2.5 right-2.5 text-[10px] font-black bg-rose-600 text-white px-2 py-0.5 rounded-md shadow-xs">
                                  Save {discount}%
                                </span>
                              )}
                            </div>

                            <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                              <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                  {p.category || "Authentic Spec"}
                                </span>
                                <h4 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 mt-0.5">
                                  {p.title}
                                </h4>
                              </div>

                              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                                <div>
                                  <span className="text-sm font-black text-slate-900">
                                    {formatCurrency(p.price)}
                                  </span>
                                  {p.compareAtPrice && (
                                    <span className="text-xs text-slate-400 line-through ml-1.5">
                                      {formatCurrency(p.compareAtPrice)}
                                    </span>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleAdd(p)}
                                  style={{ backgroundColor: theme.accentColor || "#d97706" }}
                                  className="px-3 py-1.5 rounded-xl text-white font-bold text-xs shadow-xs hover:opacity-95 transition-all flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Add</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              }

              case "promo_banner": {
                return renderSectionWrapper(
                  sec,
                  <section className="py-8 px-4 sm:px-6">
                    <div
                      style={{ backgroundColor: theme.primaryColor || "#0f172a" }}
                      className="max-w-7xl mx-auto rounded-3xl p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6"
                    >
                      <div className="space-y-2 text-center md:text-left">
                        {sec.data?.code && (
                          <span
                            style={{ color: theme.accentColor || "#d97706" }}
                            className="inline-block text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-full bg-white/10 border border-white/10"
                          >
                            CODE: {sec.data.code}
                          </span>
                        )}
                        <h3
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-2xl sm:text-4xl font-black tracking-tight"
                        >
                          {sec.data?.headline || "Limited Promotional Offer"}
                        </h3>
                      </div>

                      <a
                        href={sec.data?.buttonLink || "#products"}
                        style={{ backgroundColor: theme.accentColor || "#d97706" }}
                        className="px-8 py-3.5 rounded-2xl text-white font-bold text-xs shadow-md hover:opacity-95 transition-all shrink-0 inline-flex items-center gap-2"
                      >
                        <span>{sec.data?.buttonText || "Claim Discount"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </section>
                );
              }

              case "reviews":
              case "testimonials": {
                return renderSectionWrapper(
                  sec,
                  <section
                    id="reviews"
                    className="py-10 sm:py-16 px-4 sm:px-6 border-b border-slate-200 bg-white"
                  >
                    <div className="max-w-7xl mx-auto space-y-8">
                      <div className="text-center max-w-xl mx-auto">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block mb-1">
                          Community Proof
                        </span>
                        <h3
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight"
                        >
                          {sec.data?.title || "Customer Reviews"}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">{sec.data?.subtitle}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                        {(sec.data?.reviews || sec.data?.items || []).map(
                          (rev: any, idx: number) => (
                            <div
                              key={rev.id || idx}
                              className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                            >
                              <div className="flex items-center gap-1 text-amber-400">
                                {[...Array(rev.rating || 5)].map((_, i) => (
                                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                                ))}
                                <span className="text-[11px] font-bold text-slate-500 ml-2">
                                  Verified Purchase
                                </span>
                              </div>
                              {rev.title && (
                                <h5 className="font-bold text-slate-900 text-sm">{rev.title}</h5>
                              )}
                              <p className="text-xs text-slate-600 leading-relaxed italic">
                                “{rev.comment || rev.text}”
                              </p>
                              <div className="pt-1 flex items-center justify-between text-xs text-slate-500">
                                <span className="font-bold text-slate-800">{rev.author}</span>
                                <span className="text-[11px]">{rev.date || "Verified Customer"}</span>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </section>
                );
              }

              case "image_text":
              case "about": {
                return renderSectionWrapper(
                  sec,
                  <section className="py-12 sm:py-20 px-4 sm:px-6 border-b border-slate-200">
                    <div className="max-w-4xl mx-auto space-y-6 text-center">
                      <span
                        style={{ color: theme.accentColor || "#d97706" }}
                        className="inline-block text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full bg-slate-100 border border-slate-200"
                      >
                        OUR HERITAGE
                      </span>
                      <h2
                        style={{ fontFamily: theme.headingFont || "inherit" }}
                        className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight"
                      >
                        {sec.data?.title || `About ${brand.name}`}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
                        {sec.data?.content || brand.description}
                      </p>
                      {Array.isArray(sec.data?.highlights) && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
                          {sec.data.highlights.map((h: string, i: number) => (
                            <div
                              key={i}
                              className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-3"
                            >
                              <CheckCircle2
                                style={{ color: theme.accentColor || "#d97706" }}
                                className="w-5 h-5 shrink-0"
                              />
                              <span className="text-xs font-bold text-slate-800">{h}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                );
              }

              case "faq": {
                const items = sec.data?.items || [
                  {
                    q: "How are the products packaged for shipping?",
                    a: "All items are packed in multi-layered, vacuum-sealed containers to preserve freshness during transit.",
                  },
                  {
                    q: "What is your return policy?",
                    a: "We offer a 30-day satisfaction guarantee on unopened items.",
                  },
                  {
                    q: "How long does delivery take?",
                    a: "Standard shipping takes 3-5 business days. Express shipping arrives in 48 hours.",
                  },
                ];

                return renderSectionWrapper(
                  sec,
                  <section className="py-12 sm:py-20 px-4 sm:px-6 border-b border-slate-200 bg-slate-50/50">
                    <div className="max-w-3xl mx-auto space-y-8">
                      <div className="text-center space-y-2">
                        <span
                          style={{ color: theme.accentColor || "#d97706" }}
                          className="text-xs font-black uppercase tracking-wider"
                        >
                          Questions & Answers
                        </span>
                        <h3
                          style={{ fontFamily: theme.headingFont || "inherit" }}
                          className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight"
                        >
                          {sec.data?.title || "Frequently Asked Questions"}
                        </h3>
                      </div>

                      <div className="space-y-3">
                        {items.map((item: any, idx: number) => {
                          const isOpen = openFaqIndex === idx;
                          return (
                            <div
                              key={idx}
                              className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xs"
                            >
                              <button
                                type="button"
                                onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                                className="w-full p-5 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-4 cursor-pointer"
                              >
                                <span>{item.q || item.question}</span>
                                {isOpen ? (
                                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                              </button>
                              {isOpen && (
                                <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                                  {item.a || item.answer}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                );
              }

              case "contact": {
                return renderSectionWrapper(
                  sec,
                  <section className="py-12 sm:py-20 px-4 sm:px-6 bg-slate-50/50 border-b border-slate-200">
                    <div className="max-w-4xl mx-auto text-center space-y-6">
                      <span
                        style={{ color: theme.accentColor || "#d97706" }}
                        className="inline-block text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full bg-white border border-slate-200"
                      >
                        CONCIERGE & SUPPORT
                      </span>
                      <h2
                        style={{ fontFamily: theme.headingFont || "inherit" }}
                        className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight"
                      >
                        {sec.data?.title || "Get In Touch"}
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
                        <div className="p-5 rounded-2xl bg-white border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Email
                          </span>
                          <span className="font-bold text-xs text-slate-900 break-all">
                            {sec.data?.email || `support@${brand.slug || "store"}.com`}
                          </span>
                        </div>
                        <div className="p-5 rounded-2xl bg-white border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Hours
                          </span>
                          <span className="font-bold text-xs text-slate-900">
                            {sec.data?.supportHours || "24/7 Dedicated Support"}
                          </span>
                        </div>
                        <div className="p-5 rounded-2xl bg-white border border-slate-200">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Headquarters
                          </span>
                          <span className="font-bold text-xs text-slate-900">
                            {sec.data?.address || "Global Fulfillment Network"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </section>
                );
              }

              case "newsletter": {
                return renderSectionWrapper(
                  sec,
                  <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-4xl mx-auto text-center space-y-5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h3
                        style={{ fontFamily: theme.headingFont || "inherit" }}
                        className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight"
                      >
                        {sec.data?.title || "Join the Circle"}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                        {sec.data?.description ||
                          "Receive secret drops, private discounts, and seasonal releases."}
                      </p>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newsletterEmail) setNewsletterSubmitted(true);
                      }}
                      className="max-w-md mx-auto flex gap-2"
                    >
                      <input
                        type="email"
                        required
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder="Enter your email address..."
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:bg-white focus:border-emerald-600 transition-all"
                      />
                      <button
                        type="submit"
                        style={{ backgroundColor: theme.primaryColor || "#0f172a" }}
                        className="px-6 py-3 rounded-xl text-white font-bold text-xs shadow-sm hover:opacity-95 transition-all shrink-0 cursor-pointer"
                      >
                        {newsletterSubmitted ? "Subscribed!" : "Subscribe"}
                      </button>
                    </form>
                  </section>
                );
              }

              default:
                return null;
            }
          })}

        {/* FOOTER */}
        <footer
          style={{ backgroundColor: theme.primaryColor || "#0f172a" }}
          className="text-white py-12 px-4 sm:px-6 border-t border-slate-800"
        >
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <span
                style={{ fontFamily: theme.headingFont || "inherit" }}
                className="text-lg font-black tracking-tight"
              >
                {brand.name}
              </span>
              <p className="text-xs text-slate-400 mt-1 max-w-md">{brand.tagline}</p>
            </div>

            <div className="text-xs text-slate-400">
              © {new Date().getFullYear()} {brand.name}. Powered by DropPilot Autonomous SaaS.
            </div>
          </div>
        </footer>
      </div>

      {/* SLIDE-OUT CART DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
              {/* Header */}
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag
                    style={{ color: theme.accentColor || "#d97706" }}
                    className="w-5 h-5"
                  />
                  <h3 className="font-black text-slate-900 text-sm">Shopping Cart</h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {cartItemCount}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-500">Your shopping cart is empty.</p>
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <div
                      key={item.product.id || idx}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200"
                    >
                      <img
                        src={
                          item.product.images?.[0] ||
                          "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200&q=80"
                        }
                        alt={item.product.title}
                        className="w-14 h-14 rounded-xl object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h5 className="font-bold text-xs text-slate-900 truncate">
                          {item.product.title}
                        </h5>
                        <p className="text-xs font-black text-slate-800 mt-0.5">
                          {formatCurrency(item.product.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 border rounded-lg bg-white px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQty(idx, -1)}
                          className="text-slate-500 hover:text-slate-900"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(idx, 1)}
                          className="text-slate-500 hover:text-slate-900"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Checkout Footer */}
              {cart.length > 0 && (
                <div className="p-5 border-t border-slate-200 bg-slate-50/60 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>Subtotal</span>
                    <span className="text-slate-900 font-black text-sm">
                      {formatCurrency(cartTotal)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      alert("Demo Checkout: Powered by DropPilot Multi-Tenant Razorpay Gateway.");
                    }}
                    style={{ backgroundColor: theme.primaryColor || "#0f172a" }}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-xs shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Proceed to Express Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}