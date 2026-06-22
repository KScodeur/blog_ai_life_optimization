"use client";

import { useState, useEffect, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { savePost } from "@/app/admin/posts/actions";
import {
  ArrowLeft,
  Save,
  Eye,
  Edit3,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Sparkles,
  FileText,
  HelpCircle,
  TrendingUp,
  Loader2,
  Image as ImageIcon
} from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface FAQItem {
  question: string;
  answer: string;
}

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  meta_description: string;
  status: "draft" | "scheduled" | "published";
  scheduled_at: string | null;
  category_id: string | null;
  featured_image: string | null;
  seo_keywords: string[];
  faq: FAQItem[];
}

interface PostEditorProps {
  post?: Post | null;
  categories: Category[];
}

export default function PostEditor({ post, categories }: PostEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [metaDesc, setMetaDesc] = useState(post?.meta_description || "");
  const [content, setContent] = useState(post?.content || "");
  const [categoryId, setCategoryId] = useState(post?.category_id || "");
  const [featuredImage, setFeaturedImage] = useState(post?.featured_image || "");
  const [status, setStatus] = useState<"draft" | "scheduled" | "published">(post?.status || "draft");
  const [scheduledAt, setScheduledAt] = useState(
    post?.scheduled_at ? new Date(post.scheduled_at).toISOString().slice(0, 16) : ""
  );

  // SEO tags
  const [keywords, setKeywords] = useState(post?.seo_keywords?.join(", ") || "");
  const [primaryKeyword, setPrimaryKeyword] = useState("");

  // FAQ
  const [faq, setFaq] = useState<FAQItem[]>(post?.faq || []);

  // Editor mode: edit vs preview
  const [editorMode, setEditorMode] = useState<"edit" | "preview">("edit");

  // Real-time SEO analysis states
  const [seoScore, setSeoScore] = useState(0);
  const [seoCriteria, setSeoCriteria] = useState<{ [key: string]: boolean }>({
    titleKeyword: false,
    metaKeyword: false,
    metaLength: false,
    wordCount: false,
    headings: false,
    faqExists: false,
  });

  // Auto-slug generation from title
  useEffect(() => {
    if (!post && title) {
      const generatedSlug = title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, "-")
        .replace(/[^\w\-]+/g, "")
        .replace(/\-\-+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
      setSlug(generatedSlug);
    }
  }, [title, post]);

  // Set default primary keyword (first keyword from array)
  useEffect(() => {
    if (keywords) {
      const first = keywords.split(",")[0].trim();
      setPrimaryKeyword(first);
    } else {
      setPrimaryKeyword("");
    }
  }, [keywords]);

  // Perform SEO calculations
  useEffect(() => {
    const kw = primaryKeyword.toLowerCase();
    const wordCount = content.split(/\s+/).filter(Boolean).length;

    const criteria = {
      titleKeyword: kw ? title.toLowerCase().includes(kw) : false,
      metaKeyword: kw ? metaDesc.toLowerCase().includes(kw) : false,
      metaLength: metaDesc.length >= 120 && metaDesc.length <= 160,
      wordCount: wordCount >= 600,
      headings: content.toLowerCase().includes("## "),
      faqExists: faq.length > 0,
    };

    setSeoCriteria(criteria);

    // Calculate score
    let score = 0;
    if (criteria.titleKeyword) score += 20;
    if (criteria.metaKeyword) score += 15;
    if (criteria.metaLength) score += 15;
    if (wordCount >= 800) score += 20;
    else if (wordCount >= 400) score += 10;
    if (criteria.headings) score += 15;
    if (criteria.faqExists) score += 15;

    setSeoScore(score);
  }, [title, metaDesc, content, faq, primaryKeyword]);

  const imagePreviewUrl = useMemo(() => {
    if (!featuredImage) return "";
    const normalized = featuredImage.trim();
    if (/^https?:\/\//i.test(normalized)) return normalized;
    return "";
  }, [featuredImage]);

  const previewContentHtml = useMemo(() => {
    if (!content) return "";

    const normalized = content
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    return normalized
      .replace(/###\s+(.*)/g, "<h3 class='text-lg font-semibold mt-4 mb-2'>$1</h3>")
      .replace(/##\s+(.*)/g, "<h2 class='text-2xl font-bold mt-6 mb-3'>$1</h2>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/^\s*-\s+(.*)$/gm, "<li class='ml-6 list-disc'>$1</li>")
      .replace(/^\s*&gt;\s+(.*)$/gm, "<blockquote class='border-l-4 border-primary pl-4 italic my-3'>$1</blockquote>")
      .split(/\n{2,}/g)
      .map((block) => {
        if (block.startsWith("<h2") || block.startsWith("<h3") || block.startsWith("<li") || block.startsWith("<blockquote")) {
          return block;
        }
        return `<p class='mb-4 leading-7 text-zinc-700 dark:text-zinc-300'>${block.replace(/\n/g, "<br/>")}</p>`;
      })
      .join("");
  }, [content]);

  const handleAddFaq = () => {
    setFaq([...faq, { question: "", answer: "" }]);
  };

  const handleRemoveFaq = (index: number) => {
    setFaq(faq.filter((_, idx) => idx !== index));
  };

  const handleFaqChange = (index: number, field: "question" | "answer", value: string) => {
    const updated = [...faq];
    updated[index][field] = value;
    setFaq(updated);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.append("status", status);
    if (status === "scheduled" && scheduledAt) {
      formData.append("scheduled_at", scheduledAt);
    }

    startTransition(async () => {
      const result = await savePost(
        post?.id || null,
        formData,
        content,
        JSON.stringify(faq),
        keywords
      );

      if (result && result.error) {
        setError(result.error);
      } else {
        router.push("/admin/posts");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/posts"
            className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card hover:bg-zinc-50 dark:hover:bg-zinc-800/40 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              {post ? "Edit Blueprint" : "Create Blueprint"}
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs">
              Configure content blocks, structure SEO variables, and schedule publishings.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 text-red-800 dark:bg-red-950/20 dark:text-red-400 border border-red-200/40 dark:border-red-900/35 text-sm">
          <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Editor & Sidebar Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          {/* Title & Slug */}
          <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="title" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Blueprint Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Save 15 Hours Weekly with this AI meeting transcription pipeline"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-bold"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Slug */}
              <div className="space-y-1.5">
                <label htmlFor="slug" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                  Slug URL path
                </label>
                <input
                  type="text"
                  id="slug"
                  name="slug"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="reclaim-15-hours-with-ai"
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label htmlFor="category_id" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                  Category
                </label>
                <select
                  id="category_id"
                  name="category_id"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Featured Image */}
            <div className="space-y-1.5 pt-2">
              <label htmlFor="featured_image" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Featured Image URL
              </label>
              <div className="relative flex items-center">
                <ImageIcon className="absolute left-3 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  id="featured_image"
                  name="featured_image"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Content Editor */}
          <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200/50 dark:border-zinc-800/40 pb-3">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Article Body (Markdown Supported)
              </label>

              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setEditorMode("edit")}
                  className={`px-3 py-1 rounded-md flex items-center gap-1 transition-all ${editorMode === "edit" ? "bg-card text-foreground shadow-sm" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("preview")}
                  className={`px-3 py-1 rounded-md flex items-center gap-1 transition-all ${editorMode === "preview" ? "bg-card text-foreground shadow-sm" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {editorMode === "edit" ? (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={16}
                required
                placeholder="Write your optimization blueprint here... Use ## for H2 headers, ### for H3 headers, **bold** text, lists, and blockquotes."
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-mono"
              />
            ) : (
              <div className="blog-prose min-h-[350px] p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 bg-zinc-50/50 dark:bg-zinc-900/10 overflow-y-auto">
                <div className="space-y-4">
                  {imagePreviewUrl ? (
                    <div className="overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
                      <img
                        src={imagePreviewUrl}
                        alt="Featured preview"
                        className="w-full object-cover max-h-72"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.src = "";
                        }}
                      />
                      <div className="p-4">
                        <p className="text-xs text-zinc-500">Featured image preview</p>
                        <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">{imagePreviewUrl}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950/40 p-4 text-sm text-zinc-500">
                      Entrez une URL d'image valide pour voir sa prévisualisation.
                    </div>
                  )}

                  {content ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: previewContentHtml,
                      }}
                    />
                  ) : (
                    <p className="text-zinc-400 italic">No content written yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* FAQs Builder */}
          <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                SEO FAQs Schema
              </label>
              <button
                type="button"
                onClick={handleAddFaq}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            {faq.length === 0 ? (
              <div className="p-6 border border-dashed rounded-xl text-center text-zinc-400 text-sm">
                <HelpCircle className="w-6 h-6 mx-auto mb-2 text-zinc-300 stroke-[1.5]" />
                <span>No FAQs created. Add some to boost Google snippet visibility.</span>
              </div>
            ) : (
              <div className="space-y-4">
                {faq.map((item, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 bg-background relative group">
                    <div className="flex-1 space-y-3">
                      <input
                        type="text"
                        placeholder="Question"
                        value={item.question}
                        onChange={(e) => handleFaqChange(idx, "question", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                      <textarea
                        placeholder="Answer"
                        rows={2}
                        value={item.answer}
                        onChange={(e) => handleFaqChange(idx, "answer", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(idx)}
                      className="text-zinc-400 hover:text-red-650 p-1 self-start"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar settings */}
        <div className="space-y-6">
          {/* SEO Score Card */}
          <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400 flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span>Real-time SEO Score</span>
            </h2>

            {/* Score Ring */}
            <div className="flex items-center gap-4 py-2">
              <div className="relative w-16 h-16 flex items-center justify-center">
                {/* SVG Ring */}
                <svg className="absolute w-full h-full -rotate-90">
                  <circle cx="32" cy="32" r="28" fill="transparent" stroke="var(--border)" strokeWidth="4.5" />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="transparent"
                    stroke={seoScore >= 80 ? "#10b981" : seoScore >= 50 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="4.5"
                    strokeDasharray={2 * Math.PI * 28}
                    strokeDashoffset={2 * Math.PI * 28 * (1 - seoScore / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="text-lg font-extrabold">{seoScore}</span>
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                  {seoScore >= 80 ? "Perfect SEO" : seoScore >= 50 ? "Needs Polish" : "Weak Indexation"}
                </p>
                <p className="text-[10px] text-zinc-500">Based on Google crawler tags</p>
              </div>
            </div>

            {/* Criteria checklist */}
            <div className="space-y-2 text-xs border-t border-zinc-100 dark:border-zinc-850 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Title contains keyword</span>
                {seoCriteria.titleKeyword ? (
                  <Check className="w-4 h-4 text-emerald-600 font-bold" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-zinc-300" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Meta description contains keyword</span>
                {seoCriteria.metaKeyword ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-zinc-300" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Meta description length (120-160)</span>
                {seoCriteria.metaLength ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-zinc-300" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Article word count (&gt;800 words)</span>
                {seoCriteria.wordCount ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-zinc-300" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">At least one H2 heading</span>
                {seoCriteria.headings ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-zinc-300" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">FAQ Section configured</span>
                {seoCriteria.faqExists ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-zinc-300" />
                )}
              </div>
            </div>
          </div>

          {/* Publishing Settings */}
          <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
              Publishing Settings
            </h2>

            {/* Status Selector */}
            <div className="space-y-1.5">
              <label htmlFor="status" className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Publish Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Publish Immediately</option>
              </select>
            </div>

            {/* Scheduled Date */}
            {status === "scheduled" && (
              <div className="space-y-1.5 animate-fade-in">
                <label htmlFor="scheduled_at" className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Publication Date & Time
                </label>
                <input
                  type="datetime-local"
                  id="scheduled_at"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            )}

            {/* Keywords */}
            <div className="space-y-1.5 border-t border-zinc-100 dark:border-zinc-850 pt-4">
              <label htmlFor="keywords" className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                SEO Keywords (comma separated)
              </label>
              <input
                type="text"
                id="keywords"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="AI tools, Zapier summarize"
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <p className="text-[9px] text-zinc-450 italic">The first keyword acts as primary check</p>
            </div>

            {/* Meta Description */}
            <div className="space-y-1.5 border-t border-zinc-100 dark:border-zinc-850 pt-4">
              <div className="flex items-center justify-between">
                <label htmlFor="meta_description" className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Meta Description
                </label>
                <span className={`text-[9px] font-semibold ${metaDesc.length >= 120 && metaDesc.length <= 160 ? "text-emerald-600" : "text-amber-600"}`}>
                  {metaDesc.length} chars
                </span>
              </div>
              <textarea
                id="meta_description"
                name="meta_description"
                rows={3}
                required
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
                placeholder="Short summary for Google search snippet results..."
                className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-zinc-900 hover:bg-zinc-850 text-white dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 rounded-xl text-xs font-semibold shadow flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99] mt-6 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving Blueprint...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Blueprint</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
