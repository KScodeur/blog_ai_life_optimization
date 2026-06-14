import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ConditionalFooter from "@/components/ConditionalFooter";
import ThemeProvider from "@/components/ThemeProvider";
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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"), title: "Kernoly Blog - Productivité IA, richesses et apprentissage optimisé",
  description: "Découvrez des stratégies actionnables, des guides et des plans d’action pour utiliser l'intelligence artificielle afin d'optimiser votre vie, votre travail et vos finances.",
  keywords: ["Productivité IA", "Générer des revenus", "Apprentissage optimisé", "Flux de travail", "Automatisation"],
  authors: [{ name: "Équipe Kernoly Blog" }],
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: "Kernoly Blog - Productivité IA, richesses et apprentissage optimisé",
    description: "Découvrez des stratégies actionnables, des guides et des plans d’action pour utiliser l'intelligence artificielle afin d'optimiser votre vie, votre travail et vos finances.",
    type: "website",
    locale: "fr_FR",
    siteName: "Kernoly Blog",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Kernoly Blog"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Kernoly Blog - Productivité IA, richesses et apprentissage optimisé",
    description: "Découvrez des stratégies actionnables, des guides et des plans d’action pour utiliser l'intelligence artificielle afin d'optimiser votre vie, votre travail et vos finances.",
    images: ["/logo.png"]
  }
};

async function getCategories() {
  try {
    // categories are public and don't require cookies/auth during static prerender
    const supabase = await createClient({ useCookies: false });
    const { data } = await supabase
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
    { id: "1", name: "Productivité IA", slug: "ai-productivity", color: "emerald", icon: "Cpu" },
    { id: "2", name: "Générer des revenus", slug: "money-making", color: "amber", icon: "Coins" },
    { id: "3", name: "Apprentissage optimisé", slug: "learning-optimization", color: "indigo", icon: "GraduationCap" }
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
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-250 selection:bg-indigo-500/20">
        <ThemeProvider />
        <Navbar categories={categories} />
        <main className="flex-1 flex flex-col">{children}</main>
        <ConditionalFooter />
      </body>
    </html>
  );
}
