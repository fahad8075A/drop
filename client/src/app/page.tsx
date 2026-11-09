"use client";

import React from "react";
import { Navbar } from "@/components/navigation/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProofSection } from "@/components/landing/SocialProofSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { AiStoreBuilderSection } from "@/components/landing/AiStoreBuilderSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { DashboardPreviewSection } from "@/components/landing/DashboardPreviewSection";
import { MultiStoreSection } from "@/components/landing/MultiStoreSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-[#635BFF] selection:text-white overflow-x-hidden antialiased">
      {/* 4. Professional Sticky Navigation Bar */}
      <Navbar />

      <main>
        {/* 5. Hero Section with Floating Ecommerce Dashboard Preview */}
        <HeroSection />

        {/* 6. Social Proof / Core Architectural Trust Pillars */}
        <SocialProofSection />

        {/* 7. 6 Premium Features Cards */}
        <FeaturesSection />

        {/* 8. AI Store Builder Showcase (Prompt Studio & Generated Storefront) */}
        <AiStoreBuilderSection />

        {/* 9. How It Works (4 Connected Steps) */}
        <HowItWorksSection />

        {/* 10. Dashboard Preview Section (SaaS Analytics & Demo Data) */}
        <DashboardPreviewSection />

        {/* 11. Multi-Store Management Section (Fashion, Tech, Skincare) */}
        <MultiStoreSection />

        {/* 12. Pricing Section (Monthly/Yearly Toggle, Starter/Growth/Pro) */}
        <PricingSection />

        {/* 13. Testimonials Section (Clearly Labeled Sample Entrepreneur Feedback) */}
        <TestimonialsSection />

        {/* 14. Interactive FAQ Accordion (8 Specific In-Depth Questions) */}
        <FaqSection />

        {/* 15. Final Gradient CTA Section */}
        <FinalCtaSection />
      </main>

      {/* 16. Comprehensive SaaS Footer */}
      <Footer />
    </div>
  );
}
