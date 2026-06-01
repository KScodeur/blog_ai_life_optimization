import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kernoly Blog - AI Productivity, Wealth & Learning Optimization",
  description: "Discover actionable strategies, guides, and insights to leverage artificial intelligence to optimize your life, work, and finances.",
  keywords: ["AI Productivity", "Money Making with AI", "Learning Optimization", "Life Hacks", "Workflow Automation"],
  authors: [{ name: "Kernoly Blog Editor" }],
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: "Kernoly Blog - AI Productivity, Wealth & Learning Optimization",
    description: "Discover actionable strategies, guides, and insights to leverage artificial intelligence to optimize your life, work, and finances.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kernoly Blog - AI Productivity, Wealth & Learning Optimization",
    description: "Discover actionable strategies, guides, and insights to leverage artificial intelligence to optimize your life, work, and finances.",
  }
};

async function getCategories() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name");

    if (data && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn("Could not load categories from DB, using defaults:", err);
  }

  // Default fallback categories
  return [
    { id: "1", name: "AI Productivity", slug: "ai-productivity", color: "emerald", icon: "Cpu" },
    { id: "2", name: "Money-Making", slug: "money-making", color: "amber", icon: "Coins" },
    { id: "3", name: "Learning Optimization", slug: "learning-optimization", color: "indigo", icon: "GraduationCap" }
  ];
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await getCategories();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-250 selection:bg-indigo-500/20">
        <Navbar categories={categories} />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
