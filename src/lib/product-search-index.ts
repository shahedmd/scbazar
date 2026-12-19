import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export const productSearchIndexCacheTag = "storefront-product-search-index";

const storageBucket = "product-images";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type ProductSearchIndexItem = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  price: number;
  currentPrice: number;
};

export async function getProductSearchIndex(): Promise<
  ProductSearchIndexItem[]
> {
  "use cache";

  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  cacheTag(productSearchIndexCacheTag);

  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, image_path, price, offer_price")
    .eq("is_active", true)
    .not("image_path", "is", null)
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Unable to load the storefront product search index.", {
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
      throw new Error("Product search index contains an invalid product.");
    }

    const currentPrice =
      product.offer_price !== null &&
      product.offer_price > 0 &&
      product.offer_price < product.price
        ? product.offer_price
        : product.price;

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      imageUrl: supabase.storage
        .from(storageBucket)
        .getPublicUrl(imagePath).data.publicUrl,
      price: product.price,
      currentPrice,
    };
  });
}
