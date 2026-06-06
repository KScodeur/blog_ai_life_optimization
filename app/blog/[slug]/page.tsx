import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Eye, Cpu, Coins, GraduationCap, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import FAQClient from "@/components/FAQClient";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { Metadata } from "next";
import ShareButton from "@/components/ShareButton";

interface BlogPostProps {
  params: Promise<{ slug: string }>;
}

// Mock fallback post data
const MOCK_POSTS = [
  {
    id: "mock-1",
    title: "The Ultimate AI Workflow: How to Reclaim 15 Hours Every Single Week",
    slug: "ultimate-ai-workflow-save-hours",
    meta_description: "Discover the step-by-step automation blueprint using ChatGPT and Zapier to automate email, meeting summaries, and report generation.",
    content: `## Introduction: The Cost of Information Overload

We live in a world where productivity is defined by how fast we process, synthesise, and action information. Yet, the average professional spends **over 4 hours a day** on administrative tasks, email triage, and formatting reports.

By implementing standard AI automations, you can recover this time. This blueprint details how to chain ChatGPT APIs and Zapier triggers to create an autonomous productivity stack.

## Phase 1: The Automated Meeting Synthesizer

Meetings are usually where productive time goes to die. Let's build a pipeline that listens for meetings, transcribes them, extracts actionable tasks, and notifies the team.

### Step-by-Step Configuration:
1. **Trigger**: Zoom/Google Meet recording uploads to Google Drive or OneDrive.
2. **Action**: Zapier sends the recording audio link to OpenAI Whisper API for high-accuracy transcription.
3. **Action**: The transcript text is piped to a GPT-4 Prompt designed to summarize key topics, separate action items by assignee, and highlight critical dates.
4. **Action**: The formatted summary is pushed to a Slack channel and appended to a Notion database page.

> **Prompt Template for Summarization:**
> "Analyze this meeting transcript. Create a concise summary. Create a Markdown table of action items containing: Owner, Task description, Due Date. Output in a professional tone."

## Phase 2: Inbox Zero in 10 Minutes with AI Categorization

 Triaging emails takes up to 2.5 hours of a professional's workday. You can configure an automated email system to triage your inbox.

1. Set up a Webhook trigger in Zapier when a new email arrives in Gmail.
2. Send the sender, subject, and snippet to GPT-4o-mini to categorize into one of: 'High Priority (Action Required)', 'Inquiry (Reply needed)', 'Update (FYI only)', or 'Spam'.
3. Based on the categorization, apply corresponding labels in Gmail and automatically draft replies for 'Inquiry' emails, waiting in your drafts folder for human sign-off.

## Phase 3: Measuring and Auditing Your Outputs

Automation is only as good as the time it saves. Audit your workflow quarterly. Keep track of how many hours your scripts run, and refine prompts that produce hallucinations or incomplete formats. You'll quickly see that you've reclaimed 15 hours or more.`,
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    category_id: "1",
    featured_image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
    views_count: 342,
    read_time_minutes: 6,
    seo_keywords: ["AI productivity", "Zapier automation", "Whisper transcription"],
    faq: [
      { question: "Do I need coding experience to set this up?", answer: "No, you do not. This pipeline can be built entirely using visual builders like Zapier or Make, connecting to OpenAI's pre-built actions." },
      { question: "What is the monthly cost of running these API pipelines?", answer: "On average, triaging 1000 emails and summarising 20 meetings costs less than $5 per month in OpenAI API tokens." }
    ],
    category: {
      name: "AI Productivity",
      slug: "ai-productivity",
      color: "emerald",
      icon: "Cpu"
    }
  },
  {
    id: "mock-2",
    title: "3 AI-Powered Side Hustles You Can Build and Launch This Weekend",
    slug: "ai-side-hustles-launch-weekend",
    meta_description: "No code, no budget, just AI. Learn how to launch a digital asset store, a newsletter agency, or localized voiceover service using AI tools.",
    content: `## The Zero-to-One AI Side Hustle Playbook

Getting a business off the ground historically required months of design and thousands in capital. With AI, a single person can build, package, and launch a functioning micro-enterprise in 48 hours.

Here are three validated side hustles you can construct this weekend.

## Side Hustle 1: Local Business Social Automation Agency

Many local business owners (plumbers, cafes, dental practices) understand they need a social media presence, but lack the time to write, design, and schedule posts.

### The Stack:
- **Copywriting**: Claude 3.5 Sonnet to draft local SEO captions.
- **Visuals**: Midjourney or DALL-E 3 for custom images.
- **Scheduling**: Buffer or Hootsuite.

### How to execute:
1. Prospect 10 local businesses with outdated social media feeds.
2. Generate 10 demo posts for each using AI, tailored to their branding.
3. Cold email them the templates, offering a 1-month trial of 15 scheduled posts for $200.
4. Scale by setting up template pipelines.

## Side Hustle 2: SEO Niche Site with AI Editorial Workflow

Niche authority websites generate passive income through affiliate links, sponsorships, and ad displays. With structured AI writing, you can publish optimized content at scale.

*Warning: Google penalizes low-quality AI spam. Focus on human-in-the-loop editing and original insights.*

1. Select a high-intent micro-niche (e.g. 'ergonomic setups for home office developers').
2. Generate structured outlines.
3. Write posts with AI containing custom screenshots, step-by-step guides, and actionable checklists.
4. Insert Amazon Associate or affiliate links.

## Side Hustle 3: Custom GPT and Prompt Auditing Consulting

Enterprise companies are desperate to integrate AI, but don't know how to write instructions. You can offer prompt engineering services.

1. Learn how to write advanced System Instructions (specifying guidelines, data outputs, constraints).
2. Package custom GPTs for specific business departments (e.g., HR resume screener, Marketing copy validator).
3. Charge local firms a project fee ($500-$1500) to train their staff and configure their workspace GPTs.`,
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    category_id: "2",
    featured_image: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=800&auto=format&fit=crop",
    views_count: 512,
    read_time_minutes: 8,
    seo_keywords: ["AI business", "side hustle", "social automation"],
    faq: [
      { question: "Is it legal to sell content written by AI?", answer: "Yes, it is entirely legal. However, you should disclose if requested and ensure your output does not violate copyright of existing brands." }
    ],
    category: {
      name: "Money-Making",
      slug: "money-making",
      color: "amber",
      icon: "Coins"
    }
  },
  {
    id: "mock-3",
    title: "Ultralearning with LLMs: How I Mastered Advanced Economics in 30 Days",
    slug: "ultralearning-with-llms-30-days",
    meta_description: "An optimization protocol using prompt engineering and active recall simulators to absorb college-level textbooks in record time.",
    content: `## The Learning Revolution: Interactive Socratic Agents

Traditional learning is passive. We read chapters, highlight sentences, and hope the concepts stick. Psychology shows this is the least effective way to study.

Instead, we can use LLMs as active, adaptive, Socratic study partners. This guide details the exact prompt structures to accelerate your learning.

## Step 1: Concept Deconstruction (Feynman Technique)

Before memorising, you must understand. Ask the AI to explain a complex topic using simple metaphors.

> **System Prompt:**
> "You are a Socratic tutor. Explain the concept of [insert topic, e.g. marginal utility] to a 10-year-old using a food metaphor. Once done, ask a simple concept question to check my understanding."

By answering the tutor's questions, you engage active recall instantly.

## Step 2: The AI-Powered Flashcard Generator

Once you grasp the core concepts, you must move them into long-term memory.
1. Copy-paste sections of text or books into the LLM.
2. Ask it to output a list of high-impact Q&As.
3. Import these questions directly into study software like Anki.

## Step 3: Simulating the Examination

Simulated exams prepare you for stress. Use AI to construct custom test batteries.

- Ask: "Generate a 5-question multiple choice exam on Keynesian economics. Provide one question at a time. After I answer, grade my input, explain any gaps, and provide the next question."
- This interactive feedback loop accelerates brain connections.`,
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 72).toISOString(),
    category_id: "3",
    featured_image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=800&auto=format&fit=crop",
    views_count: 289,
    read_time_minutes: 10,
    seo_keywords: ["learning optimization", "prompt engineering", "Feynman technique", "Socratic tutoring"],
    faq: [
      { question: "How do I verify the AI isn't hallucinating incorrect facts?", answer: "Always cross-reference the generated Q&As against your primary textbook or verified notes. Use AI to test yourself, not as the primary source of raw facts." }
    ],
    category: {
      name: "Learning Optimization",
      slug: "learning-optimization",
      color: "indigo",
      icon: "GraduationCap"
    }
  }
];

// Helper to query post from Supabase or Fallback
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

  // Fallback to mock data
  return MOCK_POSTS.find((p) => p.slug === slug) || null;
}

// Next.js 16 dynamic metadata builder
export async function generateMetadata(props: BlogPostProps): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Strategy Not Found | Kernoly Blog",
      description: "This life optimization blueprint was not found.",
    };
  }

  return {
    title: `${post.title} | Kernoly Blog`,
    description: post.meta_description,
    keywords: post.seo_keywords || [],
    openGraph: {
      title: post.title,
      description: post.meta_description,
      type: "article",
      url: `/blog/${post.slug}`,
      images: post.featured_image ? [{ url: post.featured_image }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.meta_description,
      images: post.featured_image ? [post.featured_image] : [],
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
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 w-0 transition-all duration-75"
        />
      </div>

      <div className="max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux plans</span>
        </Link>

        {/* Heading metadata */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {post.category && (
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(post.category.color)}`}>
                {getCategoryIcon(post.category.icon)}
                {post.category.name}
              </span>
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
