"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string;
  const slug = formData.get("slug") as string;
  const description = formData.get("description") as string;
  const color = formData.get("color") as string;
  const icon = formData.get("icon") as string;

  if (!name || !slug) {
    return { error: "Name and Slug are required" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert([
    {
      name,
      slug: slug.toLowerCase().replace(/\s+/g, "-"),
      description,
      color: color || "indigo",
      icon: icon || "BookOpen",
    },
  ]);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function deleteCategory(id: string) {
  if (!id) return { error: "Category ID is required" };

  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function updateCategory(id: string, formData: FormData) {
  if (!id) return { error: "Category ID is required" };

  const name = formData.get("name") as string;
  const slug = formData.get("slug") as string;
  const description = formData.get("description") as string;
  const color = formData.get("color") as string;
  const icon = formData.get("icon") as string;

  const supabase = await createClient();

  const { error } = await supabase
    .from("categories")
    .update({
      name,
      slug: slug ? slug.toLowerCase().replace(/\s+/g, "-") : undefined,
      description,
      color: color || "indigo",
      icon: icon || "BookOpen",
    })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
  return { success: true };
}
