import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { HomepageCategory } from "@/components/homepage-categories/types";

const storageBucket = "category-images";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function getHomepageCategories(): Promise<HomepageCategory[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, image_path")
    .eq("is_active", true)
    .is("parent_id", null)
    .not("image_path", "is", null)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Unable to load homepage categories.", { cause: error });
  }

  return data.map((category) => {
    const imagePath = category.image_path?.trim();

    if (
      !imagePath ||
      imagePath.startsWith("/") ||
      imagePath.includes("..") ||
      !slugPattern.test(category.slug)
    ) {
      throw new Error("Homepage category has an invalid image path or slug.");
    }

    return {
      id: category.id,
      name: category.name,
      imageUrl: supabase.storage
        .from(storageBucket)
        .getPublicUrl(imagePath).data.publicUrl,
      href: `/category/${category.slug}`,
    };
  });
}
