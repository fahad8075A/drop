"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Github,
  Twitter,
  Linkedin,
  Disc as Discord,
  Globe,
  Store,
} from "lucide-react";

export function Footer() {
  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-900 pt-16 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Main Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Column 1: Brand & Description (2 cols on large) */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#635BFF] to-[#3B82F6] flex items-center justify-center text-white shadow-md">
                <svg
                  className="w-5 h-5 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                  <path d="M12 2v4" strokeWidth="2.5" />
                </svg>
              </div>
              <span className="text-xl font-black text-white tracking-tight">DropPilot</span>
            </Link>

            <p className="text-sm font-semibold text-slate-300">
              Launch Your Dropshipping Business. Without the Complexity.
            </p>

            <p className="text-xs text-slate-400 leading-relaxed font-normal max-w-sm">
              DropPilot is an all-in-one AI-powered multi-tenant dropshipping SaaS platform that empowers entrepreneurs
              to create, customize, manage, and launch online stores without writing code.
            </p>

            {/* Live Status indicator */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-semibold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-white">Product</p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#features"
                  onClick={(e) => scrollTo(e, "#features")}
                  className="hover:text-white transition-colors"
                >
                  Features Overview
                </a>
              </li>
              <li>
                <a
                  href="#ai-builder"
                  onClick={(e) => scrollTo(e, "#ai-builder")}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <span>AI Store Builder</span>
                  <span className="px-1.5 py-0.2 rounded-sm bg-indigo-500/20 text-indigo-400 text-[9px] font-bold">
                    NEW
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="#multi-store"
                  onClick={(e) => scrollTo(e, "#multi-store")}
                  className="hover:text-white transition-colors"
                >
                  Multi-Store Management
                </a>
              </li>
              <li>
                <a
                  href="#dashboard-preview"
                  onClick={(e) => scrollTo(e, "#dashboard-preview")}
                  className="hover:text-white transition-colors"
                >
                  Merchant Console
                </a>
              </li>
              <li>
                <a
                  href="#pricing"
                  onClick={(e) => scrollTo(e, "#pricing")}
                  className="hover:text-white transition-colors"
                >
                  Pricing Plans
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Resources & Docs */}
          <div className="space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-white">Resources</p>
            <ul className="space-y-2.5">
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => scrollTo(e, "#how-it-works")}
                  className="hover:text-white transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => scrollTo(e, "#faq")}
                  className="hover:text-white transition-colors"
                >
                  FAQ & Support
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Contact Merchant Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Security */}
          <div className="space-y-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-white">Legal & Security</p>
            <ul className="space-y-2.5">
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <span className="text-slate-500">Security Architecture</span>
              </li>
              <li>
                <span className="text-slate-500">Cookie Preferences</span>
              </li>
              <li>
                <span className="text-slate-500">Multi-Tenant Compliance</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Social Links */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500">
            © 2026 DropPilot. All rights reserved.
          </p>

          {/* Social Icons */}
          <div className="flex items-center gap-4 text-slate-400">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href="https://discord.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Discord"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <Discord className="w-4 h-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
