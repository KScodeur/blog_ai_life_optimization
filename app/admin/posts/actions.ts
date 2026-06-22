"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { slugify, calculateReadTime } from "@/lib/utils";

export async function deletePost(id: string) {
  if (!id) return { error: "Post ID is required" };

  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin/posts");
  return { success: true };
}

export async function savePost(
  postId: string | null,
  formData: FormData,
  content: string,
  faqJson: string, // JSON stringified FAQs array
  seoKeywordsStr: string // comma-separated keywords
) {
  // Security: Log only in development to prevent sensitive data exposure in Vercel production logs
  const isDev = process.env.NODE_ENV === 'development';
  const logContext = isDev ? 'savePost' : undefined;
  
  const title = formData.get("title") as string;
  const slugInput = formData.get("slug") as string;
  const metaDescription = formData.get("meta_description") as string;
  const categoryId = formData.get("category_id") as string;
  const featuredImage = formData.get("featured_image") as string;
  const status = formData.get("status") as "draft" | "scheduled" | "published";
  const scheduledAtStr = formData.get("scheduled_at") as string;

  if (!title || !content || !metaDescription) {
    return { error: "Title, content, and meta description are required" };
  }

  const slug = slugify(slugInput || title);
  const readTimeMinutes = calculateReadTime(content);
  const faq = JSON.parse(faqJson || "[]");
  const seoKeywords = seoKeywordsStr
    ? seoKeywordsStr.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  let scheduled_at = null;
  let published_at = null;
  let existingPostStatus: string | null = null;

  const supabase = await createClient();

  if (postId) {
    const { data: existingPost, error: existingError } = await supabase
      .from("posts")
      .select("status, published_at")
      .eq("id", postId)
      .maybeSingle();

    if (existingError) {
      return { error: existingError.message };
    }

    existingPostStatus = existingPost?.status || null;
  }

  if (status === "scheduled" && scheduledAtStr) {
    scheduled_at = new Date(scheduledAtStr).toISOString();
  }

  if (status === "published") {
    if (!postId || existingPostStatus !== "published") {
      published_at = new Date().toISOString();
    }
  }

  // Get current authenticated user to assign as author
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Utilisateur non authentifié" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    return { error: `Impossible de lire le profil : ${profileError.message}` };
  }

  if (!profile) {
    return { error: "Profil introuvable pour cet utilisateur" };
  }

  if (!['admin', 'editor'].includes(profile.role)) {
    return { error: `Rôle non autorisé : ${profile.role ?? 'inconnu'}` };
  }

  const author_id = user.id;

  const payload: any = {
    title,
    slug,
    content,
    meta_description: metaDescription,
    status,
    category_id: categoryId || null,
    featured_image: featuredImage || null,
    read_time_minutes: readTimeMinutes,
    faq,
    seo_keywords: seoKeywords,
    updated_at: new Date().toISOString(),
  };

  payload.scheduled_at = scheduled_at;
  if (published_at) payload.published_at = published_at;
  if (author_id && !postId) payload.author_id = author_id;

  let resultError = null;
  let savedId = postId;

  if (postId) {
    // Update existing
    const { error } = await supabase
      .from("posts")
      .update(payload)
      .eq("id", postId);
    resultError = error;
  } else {
    // Insert new
    const { data, error } = await supabase
      .from("posts")
      .insert([payload])
      .select("id")
      .single();
    resultError = error;
    if (data) savedId = data.id;
  }

  if (resultError) {
    // Log error details in development only
    if (isDev) {
      console.error(`[${logContext}] Error saving post:`, resultError.message);
    } else {
      console.error(`[Production] Post save failed - Check server logs for details`);
    }
    return { error: resultError.message };
  }
  
  // Log success in development only
  if (isDev) {
    console.log(`[${logContext}] Post saved successfully:`, { id: savedId, title, slug });
  }

  // Revalidate public routes
  revalidatePath("/");
  revalidatePath(`/blog/${slug}`);
  if (categoryId) {
    const { data: cat } = await supabase.from("categories").select("slug").eq("id", categoryId).single();
    if (cat) revalidatePath(`/categories/${cat.slug}`);
  }
  revalidatePath("/admin/posts");

  return { success: true, id: savedId };
}
