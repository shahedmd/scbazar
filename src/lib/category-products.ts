import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import type { TopSellingProduct } from "@/components/homepage-top-selling-products/types";
import { createClient } from "@/lib/supabase/server";

export const categoryProductsCacheTag = "storefront-category-products";

const storageBucket = "product-images";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type CategoryProduct = TopSellingProduct & {
  categoryId: string;
  createdAt: string;
  isTopSelling: boolean;
  isPremium: boolean;
};

export type CategoryProductListing = {
  category: {
    id: string;
    name: string;
    slug: string;
  };
  parentCategory: {
    name: string;
    slug: string;
  } | null;
  childCategories: {
    id: string;
    name: string;
  }[];
  products: CategoryProduct[];
};

export async function getCategoryProductListing(
  slugs: string[],
): Promise<CategoryProductListing | null> {
  "use cache";

  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  cacheTag(categoryProductsCacheTag);

  if (
    (slugs.length !== 1 && slugs.length !== 2) ||
    slugs.some((slug) => !slugPattern.test(slug))
  ) {
    return null;
  }

  const supabase = createClient();
  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("id, name, slug, parent_id, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (categoriesError) {
    throw new Error("Unable to load category product page categories.", {
      cause: categoriesError,
    });
  }

  const parentCategory =
    slugs.length === 2
      ? categories.find(
          (category) =>
            category.slug === slugs[0] && category.parent_id === null,
        )
      : null;
  const category =
    slugs.length === 1
      ? categories.find(
          (entry) => entry.slug === slugs[0] && entry.parent_id === null,
        )
      : categories.find(
          (entry) =>
            entry.slug === slugs[1] &&
            entry.parent_id === parentCategory?.id,
        );

  if (
    !category ||
    !slugPattern.test(category.slug) ||
    (slugs.length === 2 && !parentCategory)
  ) {
    return null;
  }

  const childCategories =
    category.parent_id === null
      ? categories
          .filter((entry) => entry.parent_id === category.id)
          .map(({ id, name }) => ({ id, name }))
      : [];
  const categoryIds =
    category.parent_id === null
      ? [category.id, ...childCategories.map((entry) => entry.id)]
      : [category.id];
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select(
      "id, name, slug, category_id, image_path, price, offer_price, created_at, is_top_selling, is_premium",
    )
    .eq("is_active", true)
    .not("image_path", "is", null)
    .in("category_id", categoryIds)
    .order("name", { ascending: true });

  if (productsError) {
    throw new Error("Unable to load category products.", {
      cause: productsError,
    });
  }

  const productItems = products.map((product) => {
    const imagePath = product.image_path?.trim();

    if (
      !imagePath ||
      imagePath.startsWith("/") ||
      imagePath.includes("..") ||
      !slugPattern.test(product.slug)
    ) {
      throw new Error("Category contains a product with an invalid image path or slug.");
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
      categoryId: product.category_id,
      createdAt: product.created_at,
      isTopSelling: product.is_top_selling,
      isPremium: product.is_premium,
    };
  });

  return {
    category: {
      id: category.id,
      name: category.name,
      slug: category.slug,
    },
    parentCategory: parentCategory
      ? {
          name: parentCategory.name,
          slug: parentCategory.slug,
        }
      : null,
    childCategories,
    products: productItems,
  };
}
