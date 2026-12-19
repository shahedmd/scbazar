import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { TopSellingProduct } from "@/components/homepage-top-selling-products/types";

const storageBucket = "product-images";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
type ProductShelf = "top-selling" | "hot-deals";

async function getProductsForShelf(
  shelf: ProductShelf,
): Promise<TopSellingProduct[]> {
  const supabase = createClient();
  const query = supabase
    .from("products")
    .select("id, name, slug, image_path, price, offer_price")
    .eq("is_active", true)
    .not("image_path", "is", null);
  const shelfQuery =
    shelf === "top-selling"
      ? query.eq("is_top_selling", true)
      : query.not("offer_price", "is", null);
  const { data, error } = await shelfQuery
    .order("created_at", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Unable to load ${shelf} products.`, {
      cause: error,
    });
  }

  return data.map((product) => {
    const imagePath = product.image_path?.trim();

    if (
      !imagePath ||
      imagePath.startsWith("/") ||
      imagePath.includes("..") ||
      !slugPattern.test(product.slug)
    ) {
      throw new Error("Storefront product has an invalid image path or slug.");
    }

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      imageUrl: supabase.storage
        .from(storageBucket)
        .getPublicUrl(imagePath).data.publicUrl,
      price: product.price,
      offerPrice: product.offer_price,
    };
  });
}

export function getHomepageTopSellingProducts() {
  return getProductsForShelf("top-selling");
}

export function getHotDealsProducts() {
  return getProductsForShelf("hot-deals");
}
