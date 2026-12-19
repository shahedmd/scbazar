import "server-only";

import type { HomepageProductBanner } from "@/components/homepage-product-banners/types";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

const storageBucket = "homepage-promotions";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type BannerRow = Pick<
  Database["public"]["Tables"]["home_product_banners"]["Row"],
  "position" | "image_path" | "alt_text" | "target_product_id"
>;

type ProductLookup = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "slug"
>;

export async function getHomepageProductBanners(): Promise<
  HomepageProductBanner[]
> {
  const supabase = createClient();
  const { data: banners, error: bannersError } = await supabase
    .from("home_product_banners")
    .select("position, image_path, alt_text, target_product_id")
    .eq("is_active", true)
    .order("position", { ascending: true });

  if (bannersError) {
    throw new Error("Unable to load homepage product banners.", {
      cause: bannersError,
    });
  }

  if (banners.length > 2) {
    throw new Error("Homepage contains more than two product banner slots.");
  }

  if (banners.length === 0) {
    return [];
  }

  const productIds = [...new Set(banners.map((banner) => banner.target_product_id))];
  const productsResult = await supabase
    .from("products")
    .select("id, slug")
    .eq("is_active", true)
    .in("id", productIds);

  if (productsResult.error) {
    throw new Error("Unable to resolve homepage product banner targets.", {
      cause: productsResult.error,
    });
  }

  const products = new Map(
    productsResult.data.map((product: ProductLookup) => [
      product.id,
      product,
    ]),
  );

  return banners.map((banner: BannerRow) => {
    const imagePath = banner.image_path.trim();
    const product = products.get(banner.target_product_id);

    if (!imagePath || imagePath.startsWith("/") || imagePath.includes("..")) {
      throw new Error("Homepage product banner has an invalid Storage image path.");
    }

    if (!product || !slugPattern.test(product.slug)) {
      throw new Error(
        "Homepage product banner references a missing or inactive product.",
      );
    }

    return {
      position: banner.position,
      imageUrl: supabase.storage
        .from(storageBucket)
        .getPublicUrl(imagePath).data.publicUrl,
      altText: banner.alt_text,
      href: `/product/${product.slug}`,
    };
  });
}
