import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../hooks/useAuth";
import { PageTransitionProvider } from "../components/navigation/PageTransitionProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DropPilot — Launch Your Dropshipping Business. Without the Complexity.",
  description:
    "DropPilot is an all-in-one AI-powered dropshipping SaaS platform. Create storefronts from AI prompts, manage multiple stores, automate supplier fulfillment, and scale your business without coding.",
  keywords: [
    "dropshipping",
    "ecommerce website builder",
    "AI store builder",
    "multi-store management",
    "automated supplier fulfillment",
    "dropshipping SaaS",
    "DropPilot",
  ],
  authors: [{ name: "DropPilot Team" }],
  openGraph: {
    title: "DropPilot — Launch Your Dropshipping Business. Without the Complexity.",
    description:
      "Build your online store, discover products, automate operations, and grow your ecommerce business — all from one intelligent platform.",
    url: "https://droppilot.com",
    siteName: "DropPilot",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DropPilot — Autonomous Dropshipping SaaS",
    description:
      "Build your online store, discover products, automate operations, and grow your ecommerce business — all from one intelligent platform.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable}`}>
      <body className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans antialiased selection:bg-indigo-600 selection:text-white">
        <AuthProvider>
          <PageTransitionProvider>{children}</PageTransitionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
