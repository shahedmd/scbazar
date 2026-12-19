import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { CategoryDirectoryItem } from "@/components/category-directory/types";

const storageBucket = "category-images";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function getActiveMainCategories(): Promise<
  CategoryDirectoryItem[]
> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, image_path")
    .eq("is_active", true)
    .is("parent_id", null)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Unable to load the category directory.", { cause: error });
  }

  return data.map((category) => {
    if (!slugPattern.test(category.slug)) {
      throw new Error("Category directory contains an invalid category slug.");
    }

    const imagePath = category.image_path?.trim() || null;

    if (
      imagePath &&
      (imagePath.startsWith("/") || imagePath.includes(".."))
    ) {
      throw new Error("Category directory contains an invalid image path.");
    }

    return {
      id: category.id,
      name: category.name,
      imageUrl: imagePath
        ? supabase.storage
            .from(storageBucket)
            .getPublicUrl(imagePath).data.publicUrl
        : null,
      href: `/category/${category.slug}`,
    };
  });
}
