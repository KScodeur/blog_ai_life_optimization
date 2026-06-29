import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Eye, Cpu, Coins, GraduationCap, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import ArticleCard from "@/components/ArticleCard";
import FAQClient from "@/components/FAQClient";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { Metadata } from "next";
import ShareButton from "@/components/ShareButton";

interface BlogPostProps {
  params: Promise<{ slug: string }>;
}

async function getPost(slug: string) {
  try {
    const supabase = await createClient();

    // Fetch post matching slug
    const { data: post } = await supabase
      .from("posts")
      .select("*, category:categories(*)")
      .eq("slug", slug)
      .single();

    if (post) {
      // Safe view increment in background
      try {
        await supabase.rpc("increment_post_views", { post_id: post.id });
      } catch (err) {
        console.warn("View counter increment error:", err);
      }
      return post;
    }
  } catch (err) {
    console.warn("Error loading post from DB:", err);
  }

  return null;
}

async function getRelatedPosts(categoryId: string, currentSlug: string) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("posts")
    .select("id, title, slug, meta_description, featured_image, category_id, category:categories(*), read_time_minutes, views_count, published_at, scheduled_at")
    .eq("category_id", categoryId)
    .neq("slug", currentSlug)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(3) as any;

  return (data || []) as Array<{
    id: string;
    title: string;
    slug: string;
    meta_description: string;
    featured_image: string | null;
    category: { name: string; slug: string; color: string; icon: string } | null;
    read_time_minutes: number;
    views_count: number;
    published_at: string | null;
    scheduled_at: string | null;
  }>;
}

// Next.js 16 dynamic metadata builder
export async function generateMetadata(props: BlogPostProps): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  if (!post) {
    return {
      title: "Strategy Not Found | Kernoly Blog",
      description: "This life optimization blueprint was not found.",
    };
  }

  const url = `${baseUrl}/blog/${post.slug}`;

  return {
    title: `${post.title} | Kernoly Blog`,
    description: post.meta_description,
    keywords: post.seo_keywords || [],
    openGraph: {
      title: post.title,
      description: post.meta_description,
      type: "article",
      url,
      images: post.featured_image ? [{ url: post.featured_image }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.meta_description,
      images: post.featured_image ? [post.featured_image] : [],
    },
    alternates: {
      canonical: url,
    },
  };
}

// Simple Markdown parser to output clean HTML
function parseMarkdown(markdown: string): string {
  if (!markdown) return "";

  let html = markdown;

  // Escaping basic HTML to prevent injection
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Blockquotes
  html = html.replace(/^\s*&gt;\s+(.+)$/gm, "<blockquote>$1</blockquote>");

  // Headings
  html = html.replace(/^\s*###\s+(.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^\s*##\s+(.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^\s*#\s+(.+)$/gm, "<h1>$1</h1>");

  // Lists (simplified)
  // Improved list parsing: handle unordered and ordered lists, emit valid HTML
  let inList = false;
  let listType: "ul" | "ol" | null = null;
  const lines = html.split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const uMatch = line.match(/^\s*[-\*]\s+(.+)$/);
    const oMatch = line.match(/^\s*(\d+)\.\s+(.+)$/);

    if (uMatch) {
      const content = uMatch[1];
      if (!inList) {
        out.push('<ul class="list-disc pl-5 mb-4">');
        inList = true;
        listType = "ul";
      }
      out.push(`<li>${content}</li>`);
      continue;
    }

    if (oMatch) {
      const content = oMatch[2];
      if (!inList) {
        out.push('<ol class="list-decimal pl-5 mb-4">');
        inList = true;
        listType = "ol";
      }
      out.push(`<li>${content}</li>`);
      continue;
    }

    // If we reach here and were inside a list, close it
    if (inList) {
      out.push(listType === "ul" ? "</ul>" : "</ol>");
      inList = false;
      listType = null;
    }

    out.push(line);
  }

  if (inList) {
    out.push(listType === "ul" ? "</ul>" : "</ol>");
  }

  html = out.join("\n");

  // Code blocks (pre/code)
  html = html.replace(/```([\s\S]*?)```/gm, (match, code) => {
    return `<pre><code>${code.trim()}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Bold / Strong
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // Paragraphs (split by double newlines)
  const paragraphs = html.split(/\n\n+/);
  html = paragraphs
    .map((p) => {
      p = p.trim();
      if (
        p.startsWith("<h") ||
        p.startsWith("<bl") ||
        p.startsWith("<ul") ||
        p.startsWith("<ol") ||
        p.startsWith("<li") ||
        p.startsWith("<pr")
      ) {
        return p;
      }
      return `<p>${p.replace(/\n/g, "<br />")}</p>`;
    })
    .join("\n");

  return html;
}

export default async function BlogPostPage(props: BlogPostProps) {
  // Await params in Next.js 16
  const { slug } = await props.params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const categoryId = post.category_id || post.category?.id || null;
  const relatedPosts = categoryId ? await getRelatedPosts(categoryId, post.slug) : [];

  const getCategoryColor = (colorName: string) => {
    switch (colorName) {
      case "emerald":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
      case "amber":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800";
      case "indigo":
        return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
      default:
        return "bg-zinc-50 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700";
    }
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Cpu":
        return <Cpu className="w-3.5 h-3.5" />;
      case "Coins":
        return <Coins className="w-3.5 h-3.5" />;
      case "GraduationCap":
        return <GraduationCap className="w-3.5 h-3.5" />;
      default:
        return <BookOpen className="w-3.5 h-3.5" />;
    }
  };

  const publishDate = post.published_at || post.scheduled_at || new Date().toISOString();

  // JSON-LD structured schema script
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "image": post.featured_image || "",
    "datePublished": publishDate,
    "dateModified": post.updated_at || publishDate,
    "description": post.meta_description,
    "author": {
      "@type": "Person",
      "name": "OptimizedLife Editor"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Kernoly Blog",
      "logo": {
        "@type": "ImageObject",
        "url": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop"
      }
    }
  };

  const htmlContent = parseMarkdown(post.content);

  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">
      {/* Analytics script */}
      <AnalyticsTracker postId={post.id} />

      {/* Structured SEO schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Reading progress bar */}
      <div className="fixed top-16 left-0 right-0 h-1 bg-zinc-200 dark:bg-zinc-700 z-50">
        <div
          id="reading-progress"
          className="h-full bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 w-0 transition-all duration-75"
        />
      </div>

      <div className="max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour aux plans</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <Link href="/" className="hover:text-indigo-600 transition-colors">
              Accueil
            </Link>
            <span>→</span>
            {post.category ? (
              <Link
                href={`/categories/${post.category.slug}`}
                className="hover:text-indigo-600 transition-colors"
              >
                {post.category.name}
              </Link>
            ) : (
              <span>Article</span>
            )}
          </div>
        </div>

        {/* Heading metadata */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {post.category && (
              <Link
                href={`/categories/${post.category.slug}`}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(post.category.color)}`}
              >
                {getCategoryIcon(post.category.icon)}
                {post.category.name}
              </Link>
            )}
            <span className="text-zinc-450 text-xs flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{post.read_time_minutes} min de lecture</span>
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-b border-zinc-200 dark:border-zinc-700 pb-6 text-sm text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(publishDate)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                <span>{post.views_count} vues</span>
              </div>
            </div>

            <ShareButton />
          </div>
        </div>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 relative">
            <img
              src={post.featured_image}
              alt={post.title}
              className="object-cover w-full h-full"
            />
          </div>
        )}

        {/* Content body */}
        <article
          className="blog-prose w-full animate-fade-in"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />

        {relatedPosts.length > 0 && (
          <section className="rounded-3xl border border-zinc-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-950/90 p-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
                  Découvrez aussi
                </p>
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Articles similaires
                </h2>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {relatedPosts.map((related) => (
                <ArticleCard key={related.id} post={related} />
              ))}
            </div>
          </section>
        )}

        {/* FAQ Section */}
        {post.faq && post.faq.length > 0 && (
          <FAQClient items={post.faq} />
        )}
      </div>

      {/* Script to animate reading progress indicator */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            window.addEventListener('scroll', () => {
              const progress = document.getElementById('reading-progress');
              if (!progress) return;
              const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
              const percentage = (window.scrollY / totalHeight) * 100;
              progress.style.width = percentage + '%';
            });
          `,
        }}
      />
    </div>
  );
}
