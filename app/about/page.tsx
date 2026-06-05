import Link from "next/link";
import { ArrowLeft, Sparkles, BookOpen, Cpu, Coins, GraduationCap } from "lucide-react";
import { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "À propos | Kernoly Blog",
  description: "Découvrez la mission, les valeurs et les piliers de Kernoly Blog.",
};

async function getData() {
  const supabase = await createClient();

  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("id, name, slug, description, color, icon")
    .order("created_at", { ascending: true });

  // Try to fetch an about page row if present (optional table)
  let aboutDescription: string | null = null;
  try {
    const { data: pageData } = await supabase
      .from("pages")
      .select("title, description, content")
      .eq("slug", "about")
      .maybeSingle();
    if (pageData) {
      aboutDescription = pageData.description || pageData.content || null;
    }
  } catch (e) {
    // Ignore if table doesn't exist
    aboutDescription = null;
  }

  return {
    categories: categories || [],
    aboutDescription,
    catError,
  };
}

const getCategoryColor = (colorName: string) => {
  switch (colorName) {
    case "emerald":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/30";
    case "amber":
      return "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/30";
    case "indigo":
      return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-900/30";
    default:
      return "bg-zinc-50 text-zinc-700 dark:bg-zinc-800/30 dark:text-zinc-400 border-zinc-200/50 dark:border-zinc-700/30";
  }
};

const getCategoryIcon = (iconName: string) => {
  switch (iconName) {
    case "Cpu":
      return <Cpu className="w-6 h-6" />;
    case "Coins":
      return <Coins className="w-6 h-6" />;
    case "GraduationCap":
      return <GraduationCap className="w-6 h-6" />;
    default:
      return <BookOpen className="w-6 h-6" />;
  }
};

export default async function AboutPage() {
  const { categories, aboutDescription } = await getData();

  const heroDescription =
    aboutDescription ||
    "Kernoly Blog est un laboratoire actif dédié à l'intersection entre cadres de productivité, méthodes d'apprentissage accéléré et workflows assistés par l'IA.";

  // Use first three categories as pillars (fallback to hardcoded if missing)
  const pillars = categories && categories.length >= 3
    ? categories.slice(0, 3)
    : [
      { id: "1", name: "Productivité IA", description: "Nous concevons des workflows autonomes...", color: "emerald", icon: "Cpu" },
      { id: "2", name: "Générer des revenus", description: "Nous construisons, validons et lançons...", color: "amber", icon: "Coins" },
      { id: "3", name: "Apprentissage optimisé", description: "Nous décomposons les courbes d'apprentissage...", color: "indigo", icon: "GraduationCap" },
    ];

  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden py-20 px-4 sm:px-6 lg:px-8 border-b border-zinc-200/50 dark:border-zinc-800/40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-background to-background">
        <div className="max-w-4xl mx-auto text-center space-y-6 animate-slide-up">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour aux plans</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-200/40 dark:border-indigo-900/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Notre mission</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-650 dark:from-zinc-50 dark:via-zinc-150 dark:to-zinc-300 bg-clip-text text-transparent">
            Réinventer la vie quotidienne.<br className="hidden sm:inline" /> Propulsé par l'intelligence.
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
            {heroDescription}
          </p>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Les trois piliers de l’optimisation de vie
          </h2>
          <p className="text-sm text-zinc-500 max-w-lg mx-auto">
            Nous nous concentrons sur les leviers où l’intelligence artificielle et la psychologie moderne offrent le meilleur rendement composé.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
          {pillars.map((p: any, idx: number) => (
            <div key={p.id || idx} className="flex flex-col p-6 rounded-2xl bg-card border border-zinc-200/60 dark:border-zinc-800/60 space-y-4 hover:shadow-lg transition-shadow">
              <div className={`p-3 rounded-xl ${getCategoryColor(p.color)} w-fit`}>
                {getCategoryIcon(p.icon)}
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">{p.name}</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>

        {/* Philosophy */}
        <div className="bg-card border border-zinc-200/50 dark:border-zinc-800/60 rounded-3xl p-8 max-w-3xl mx-auto space-y-4 text-center mt-12">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Notre philosophie : une science pratique et exécutable
          </h3>
          <p className="text-sm text-zinc-550 dark:text-zinc-400 leading-relaxed">
            Nous évitons les discours motivants théoriques. Chaque article publié est conçu comme un plan d’action strict et étape par étape. Nous écrivons les prompts, cartographions les webhooks d’automatisation et compilons les instructions pour exécuter immédiatement.
          </p>
        </div>
      </section>
    </div>
  );
}
