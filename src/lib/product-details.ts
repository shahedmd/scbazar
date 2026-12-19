import "server-only";

import type { StorefrontProduct } from "@/components/product-details/types";
import { createClient } from "@/lib/supabase/server";

const storageBucket = "product-images";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function mapProduct(
  supabase: ReturnType<typeof createClient>,
  product: {
    id: string;
    name: string;
    slug: string;
    category_id: string;
    image_path: string | null;
    price: number;
    offer_price: number | null;
    description: string | null;
    usage: string | null;
    health_benefits: string | null;
  },
): StorefrontProduct {
  const imagePath = product.image_path?.trim();

  if (
    !imagePath ||
    imagePath.startsWith("/") ||
    imagePath.includes("..") ||
    !slugPattern.test(product.slug)
  ) {
    throw new Error("Storefront product has an invalid image path or slug.");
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
    categoryId: product.category_id,
    imageUrl: supabase.storage
      .from(storageBucket)
      .getPublicUrl(imagePath).data.publicUrl,
    price: product.price,
    offerPrice: product.offer_price,
    currentPrice,
    description: product.description,
    usage: product.usage,
    healthBenefits: product.health_benefits,
  };
}

export async function getProductDetail(
  slug: string,
): Promise<StorefrontProduct | null> {
  if (!slugPattern.test(slug)) {
    return null;
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, category_id, image_path, price, offer_price, description, usage, health_benefits",
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load product details.", { cause: error });
  }

  return data ? mapProduct(supabase, data) : null;
}

export async function getActiveStorefrontProducts(): Promise<
  StorefrontProduct[]
> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, category_id, image_path, price, offer_price, description, usage, health_benefits",
    )
    .eq("is_active", true)
    .not("image_path", "is", null)
    .order("name", { ascending: true });

  if (error) {
    throw new Error("Unable to load active storefront products.", {
      cause: error,
    });
  }

  return data.map((product) => mapProduct(supabase, product));
}

export async function getRelatedStorefrontProducts(
  categoryIds: string[],
  excludedProductIds: string[],
): Promise<StorefrontProduct[]> {
  const uniqueCategoryIds = [...new Set(categoryIds)];

  if (uniqueCategoryIds.length === 0) {
    return [];
  }

  const supabase = createClient();
  let query = supabase
    .from("products")
    .select(
      "id, name, slug, category_id, image_path, price, offer_price, description, usage, health_benefits",
    )
    .eq("is_active", true)
    .not("image_path", "is", null)
    .in("category_id", uniqueCategoryIds);

  for (const productId of new Set(excludedProductIds)) {
    query = query.neq("id", productId);
  }

  const { data, error } = await query
    .order("is_top_selling", { ascending: false })
    .order("name", { ascending: true })
    .limit(12);

  if (error) {
    throw new Error("Unable to load related storefront products.", {
      cause: error,
    });
  }

  return data.map((product) => mapProduct(supabase, product));
}
