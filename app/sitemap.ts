import { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const fallbackCategories = [
  { slug: "productivite-ia", updated_at: new Date().toISOString() },
  { slug: "generer-des-revenus", updated_at: new Date().toISOString() },
  { slug: "apprentissage-optimise", updated_at: new Date().toISOString() },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
  ];

  let categoryUrls: MetadataRoute.Sitemap = [];
  let postUrls: MetadataRoute.Sitemap = [];

  try {
    const supabase = await createClient({ useCookies: false });
    const nowStr = new Date().toISOString();

    const { data: categories } = await supabase
      .from("categories")
      .select("slug, updated_at")
      .order("name");

    const categoriesToUse = categories && categories.length > 0 ? categories : fallbackCategories;
    categoryUrls = categoriesToUse.map((category) => ({
      url: `${baseUrl}/categories/${category.slug}`,
      lastModified: new Date(category.updated_at || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    const { data: posts } = await supabase
      .from("posts")
      .select("slug, updated_at")
      .eq("status", "published")
      .or(`scheduled_at.is.null,scheduled_at.lte.${nowStr}`)
      .order("published_at", { ascending: false });

    if (posts && posts.length > 0) {
      postUrls = posts.map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: new Date(post.updated_at || Date.now()),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }));
    }
  } catch (err) {
    console.warn("Could not generate sitemap from database:", err);
    categoryUrls = fallbackCategories.map((category) => ({
      url: `${baseUrl}/categories/${category.slug}`,
      lastModified: new Date(category.updated_at || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  }

  return [...staticUrls, ...categoryUrls, ...postUrls];
}
