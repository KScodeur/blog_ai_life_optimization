"use client";

import { useState, useEffect, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";
import { savePost } from "@/app/admin/posts/actions";
import { useRouter } from "next/navigation";
import { 
  Sparkles, 
  Loader2, 
  AlertCircle, 
  Check, 
  HelpCircle, 
  FileText, 
  Calendar, 
  Layers, 
  ChevronRight,
  PenTool,
  Save,
  BookOpen
} from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface FAQItem {
  question: string;
  answer: string;
}

interface GeneratedArticle {
  title: string;
  slug: string;
  meta_description: string;
  content: string;
  faq: FAQItem[];
  seo_keywords: string[];
}

export default function AIGeneratorPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Playground Options
  const [prompt, setPrompt] = useState("");
  const [keywords, setKeywords] = useState("");
  const [wordCount, setWordCount] = useState("1000");
  const [model, setModel] = useState("gpt-4o-mini");
  const [tone, setTone] = useState("actionable");
  const [categoryId, setCategoryId] = useState("");

  // Result state
  const [result, setResult] = useState<GeneratedArticle | null>(null);
  const [isSaving, startSaving] = useTransition();

  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/admin/login";
        return;
      }
      
      const { data: catData } = await supabase.from("categories").select("id, name");
      setCategories(catData || []);
      setLoading(false);
    };
    checkAuth();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !categoryId) {
      setError("Veuillez préciser un sujet et une catégorie cible.");
      return;
    }

    setGenerating(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          keywords,
          wordCount: parseInt(wordCount),
          model,
          tone,
          categoryName: categories.find(c => c.id === categoryId)?.name || ""
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Échec de la génération de l'article");
      }

      setResult(data.article);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue pendant la génération de contenu.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = (status: "draft" | "published") => {
    if (!result) return;

    startSaving(async () => {
      const formData = new FormData();
      formData.append("title", result.title);
      formData.append("slug", result.slug);
      formData.append("meta_description", result.meta_description);
      formData.append("category_id", categoryId);
      formData.append("status", status);

      // Fetch a relevant default featured image if not provided
      const unsplashThemes: { [key: string]: string } = {
        "ai-productivity": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
        "money-making": "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=800&auto=format&fit=crop",
        "learning-optimization": "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=800&auto=format&fit=crop",
      };
      
      const catSlug = categories.find(c => c.id === categoryId)?.id === "1" ? "ai-productivity" : 
                       categories.find(c => c.id === categoryId)?.id === "2" ? "money-making" : "learning-optimization";
                       
      formData.append("featured_image", unsplashThemes[catSlug] || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop");

      const saveResult = await savePost(
        null,
        formData,
        result.content,
        JSON.stringify(result.faq),
        result.seo_keywords.join(", ")
      );

      if (saveResult && saveResult.error) {
        setError(saveResult.error);
      } else {
        router.push("/admin/posts");
      }
    });
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-zinc-500 gap-2">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="text-sm">Chargement de l'espace de travail...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Générateur de contenu IA
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Utilisez des modèles LLM pour générer des plans optimisés SEO avec FAQ en quelques secondes.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 text-red-800 dark:bg-red-950/20 dark:text-red-400 border border-red-200/40 dark:border-red-900/35 text-sm animate-fade-in">
          <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Generator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Controls (2 cols) */}
        <div className="lg:col-span-2 bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm h-max space-y-6">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <PenTool className="w-5 h-5 text-indigo-650" />
             <span>Paramètres de génération</span>
          </h2>

          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Topic Prompt */}
            <div className="space-y-1.5">
              <label htmlFor="prompt" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                 Sujet principal / Plan
              </label>
              <textarea
                id="prompt"
                rows={3}
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="ex : 5 astuces ChatGPT pour augmenter la productivité des étudiants en informatique"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Mots-clés */}
            <div className="space-y-1.5">
              <label htmlFor="keywords" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                 Mots-clés cibles (séparés par des virgules)
              </label>
              <input
                type="text"
                id="keywords"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="ex : prompt engineering, astuces dev"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Category */}
              <div className="space-y-1.5">
                <label htmlFor="categoryId" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                  Catégorie cible
                </label>
                <select
                  id="categoryId"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Word Count */}
              <div className="space-y-1.5">
                <label htmlFor="wordCount" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                   Longueur cible
                </label>
                <select
                  id="wordCount"
                  value={wordCount}
                  onChange={(e) => setWordCount(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="600">600 mots</option>
                  <option value="1000">1000 mots</option>
                  <option value="1500">1500 mots</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Model */}
              <div className="space-y-1.5">
                <label htmlFor="model" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                   Moteur LLM
                </label>
                <select
                  id="model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="gpt-4o-mini">GPT-4o Mini (Rapide)</option>
                  <option value="gpt-4o">GPT-4o (Audit approfondi)</option>
                </select>
              </div>

              {/* Tone */}
              <div className="space-y-1.5">
                <label htmlFor="tone" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                   Ton d'écriture
                </label>
                <select
                  id="tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="actionable">Actionnable & pratique</option>
                  <option value="conversational">Conversationnel</option>
                  <option value="professional">Professionnel</option>
                  <option value="educational">Pédagogique</option>
                </select>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={generating}
              className="w-full py-3.5 bg-indigo-655 hover:bg-indigo-600 text-white bg-indigo-600 rounded-xl text-sm font-semibold transition-all shadow shadow-indigo-650/30 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed hover:scale-[1.01]"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                    <span>L'IA génère l'article (20–30s)...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                    <span>Générer l'article</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Panel (3 cols) */}
        <div className="lg:col-span-3 bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm min-h-[450px] flex flex-col justify-between">
          {!result && !generating && (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-zinc-400 p-8 space-y-4">
              <Sparkles className="w-12 h-12 text-zinc-300 dark:text-zinc-650 stroke-[1.2] animate-pulse" />
              <div>
                <h3 className="font-bold text-zinc-700 dark:text-zinc-300">Aire de jeu IA prête</h3>
                <p className="text-xs max-w-sm mx-auto mt-1 leading-relaxed">
                  Fournissez des mots-clés et des plans à gauche, puis laissez la plateforme générer un article formaté.
                </p>
              </div>
            </div>
          )}

          {generating && (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-zinc-400 p-8 space-y-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <div>
                <h3 className="font-bold text-zinc-700 dark:text-zinc-300">Génération du plan en cours...</h3>
                <p className="text-xs max-w-xs mx-auto mt-1 leading-relaxed">
                  L'IA structure les titres, intègre les mots-clés et génère le schéma FAQ en JSON.
                </p>
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-6 flex-1 flex flex-col justify-between animate-fade-in">
              {/* Output review */}
              <div className="space-y-5 flex-1">
                {/* Meta details */}
                <div className="p-4 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200/50 dark:border-zinc-800/60 rounded-2xl space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-zinc-400 uppercase tracking-wider">Titre SEO</span>
                    <span className="font-semibold text-emerald-650">Optimisé</span>
                  </div>
                  <p className="font-bold text-sm text-zinc-800 dark:text-zinc-150">{result.title}</p>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-200/50 dark:border-zinc-800/40">
                    <span className="font-bold text-zinc-400 uppercase tracking-wider">Méta description</span>
                    <span className="font-semibold text-zinc-500">{result.meta_description.length} caractères</span>
                  </div>
                  <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">{result.meta_description}</p>
                  
                  <div className="flex items-center gap-4 pt-2 border-t border-zinc-200/50 dark:border-zinc-800/40">
                    <div>
                      <span className="font-bold text-zinc-400 uppercase tracking-wider mr-1.5">Slug :</span>
                      <code className="bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-zinc-600 dark:text-zinc-300">/{result.slug}</code>
                    </div>
                    <div>
                      <span className="font-bold text-zinc-400 uppercase tracking-wider mr-1.5">Mots-clés :</span>
                      <span className="text-zinc-500">{result.seo_keywords.join(", ")}</span>
                    </div>
                  </div>
                </div>

                {/* Body Text */}
                <div className="border border-zinc-150 dark:border-zinc-850 rounded-2xl p-5 max-h-[350px] overflow-y-auto bg-zinc-50/20 dark:bg-zinc-900/5 blog-prose text-sm leading-relaxed">
                  <h2 className="text-lg font-bold border-b pb-1 mb-3">Plan généré</h2>
                  <div
                    dangerouslySetInnerHTML={{
                      __html: result.content
                        .replace(/## (.*)/g, "<h3 class='text-base font-extrabold text-zinc-900 dark:text-zinc-100 mt-4 mb-1.5'>$1</h3>")
                        .replace(/\*\*(.*)\*\*/g, "<strong>$1</strong>")
                        .replace(/^\s*-\s+(.*)/gm, "<li class='list-disc ml-4'>$1</li>")
                        .replace(/^\s*&gt;\s+(.*)/gm, "<blockquote class='border-l-4 border-indigo-500 pl-3 italic text-zinc-500 my-2'>$1</blockquote>")
                        .split("\n\n")
                        .map(p => {
                          if (p.includes("<h") || p.includes("<li") || p.includes("<bl")) return p;
                          return `<p class='mb-2.5'>${p}</p>`;
                        })
                        .join("")
                    }}
                  />
                </div>

                {/* FAQs */}
                {result.faq && result.faq.length > 0 && (
                  <div className="space-y-2 border-t border-zinc-200/50 dark:border-zinc-800/40 pt-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400 flex items-center gap-1">
                      <HelpCircle className="w-4 h-4 text-zinc-400" />
                      <span>FAQ générées</span>
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {result.faq.map((f, i) => (
                        <div key={i} className="p-3 bg-zinc-50 dark:bg-zinc-900/40 rounded-xl border border-zinc-200/50 dark:border-zinc-800/40 space-y-1">
                          <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{f.question}</p>
                          <p className="text-[11px] text-zinc-500 leading-normal">{f.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-zinc-200/50 dark:border-zinc-800/40 pt-4 mt-6">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveDraft("draft")}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Enregistrer comme brouillon</span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSaveDraft("published")}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 hover:bg-zinc-850 dark:hover:bg-zinc-100 text-xs font-semibold shadow transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {isSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Publier immédiatement</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
