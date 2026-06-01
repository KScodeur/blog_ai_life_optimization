import { MetadataRoute } from "next";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://optimizedlife.ai";

  const staticUrls = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/categories/ai-productivity`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/categories/money-making`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/categories/learning-optimization`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
  ];

  let postUrls: MetadataRoute.Sitemap = [];

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      const supabase = createSupabaseClient(supabaseUrl, supabaseKey);
      const nowStr = new Date().toISOString();
      
      const { data: posts } = await supabase
        .from("posts")
        .select("slug, updated_at")
        .eq("status", "published")
        .or(`scheduled_at.is.null,scheduled_at.lte.${nowStr}`);

      if (posts && posts.length > 0) {
        postUrls = posts.map((post) => ({
          url: `${baseUrl}/blog/${post.slug}`,
          lastModified: new Date(post.updated_at || Date.now()),
          changeFrequency: "monthly" as const,
          priority: 0.6,
        }));
      }
    }
  } catch (err) {
    console.warn("Could not generate sitemap from database:", err);
  }

  return [...staticUrls, ...postUrls];
}
