import "server-only";

import { createClient } from "@/lib/supabase/server";
import type {
  Database,
  PromotionTargetType,
} from "@/lib/supabase/database.types";
import type { HomepagePromotion } from "@/components/homepage-promotions/types";

const storageBucket = "homepage-promotions";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type PromotionRow = Pick<
  Database["public"]["Tables"]["home_slider_slides"]["Row"],
  | "image_path"
  | "alt_text"
  | "target_type"
  | "target_slug"
  | "target_category_id"
  | "target_product_id"
>;

type CategoryLookup = Pick<
  Database["public"]["Tables"]["categories"]["Row"],
  "id" | "slug" | "parent_id"
>;

type ProductLookup = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "slug"
>;

async function getActiveCategoriesById(
  supabase: ReturnType<typeof createClient>,
  ids: string[],
): Promise<CategoryLookup[]> {
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, parent_id")
    .eq("is_active", true)
    .in("id", ids);

  if (error) {
    throw new Error("Unable to resolve homepage category destinations.", {
      cause: error,
    });
  }

  return data;
}

async function getActiveCategoriesBySlug(
  supabase: ReturnType<typeof createClient>,
  slugs: string[],
): Promise<CategoryLookup[]> {
  if (slugs.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, parent_id")
    .eq("is_active", true)
    .in("slug", slugs);

  if (error) {
    throw new Error("Unable to resolve legacy category destinations.", {
      cause: error,
    });
  }

  return data;
}

async function getActiveProductsById(
  supabase: ReturnType<typeof createClient>,
  ids: string[],
): Promise<ProductLookup[]> {
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("products")
    .select("id, slug")
    .eq("is_active", true)
    .in("id", ids);

  if (error) {
    throw new Error("Unable to resolve homepage product destinations.", {
      cause: error,
    });
  }

  return data;
}

async function getActiveProductsBySlug(
  supabase: ReturnType<typeof createClient>,
  slugs: string[],
): Promise<ProductLookup[]> {
  if (slugs.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("products")
    .select("id, slug")
    .eq("is_active", true)
    .in("slug", slugs);

  if (error) {
    throw new Error("Unable to resolve legacy product destinations.", {
      cause: error,
    });
  }

  return data;
}

function assertValidSlug(slug: string) {
  if (!slugPattern.test(slug)) {
    throw new Error("Homepage promotion has an invalid destination slug.");
  }
}

function toHomepagePromotion(
  row: PromotionRow,
  categories: Map<string, CategoryLookup>,
  products: Map<string, ProductLookup>,
  supabase: ReturnType<typeof createClient>,
): HomepagePromotion {
  const imagePath = row.image_path.trim();

  if (!imagePath || imagePath.startsWith("/") || imagePath.includes("..")) {
    throw new Error("Homepage promotion has an invalid Storage image path.");
  }

  if (row.target_type === "category") {
    if (row.target_product_id) {
      throw new Error("Category promotion cannot reference a product.");
    }

    const category = row.target_category_id
      ? categories.get(row.target_category_id)
      : row.target_slug
        ? [...categories.values()].find(
            (entry) => entry.slug === row.target_slug,
          )
        : undefined;

    if (!category) {
      throw new Error("Homepage promotion references a missing or inactive category.");
    }

    assertValidSlug(category.slug);

    let href = `/category/${category.slug}`;

    if (category.parent_id) {
      const parent = categories.get(category.parent_id);

      if (!parent || parent.parent_id) {
        throw new Error("Homepage subcategory has a missing or invalid parent.");
      }

      assertValidSlug(parent.slug);
      href = `/category/${parent.slug}/${category.slug}`;
    }

    return {
      imageUrl: supabase.storage
        .from(storageBucket)
        .getPublicUrl(imagePath).data.publicUrl,
      altText: row.alt_text,
      href,
    };
  }

  if (row.target_type === "product") {
    if (row.target_category_id) {
      throw new Error("Product promotion cannot reference a category.");
    }

    const product = row.target_product_id
      ? products.get(row.target_product_id)
      : row.target_slug
        ? [...products.values()].find((entry) => entry.slug === row.target_slug)
        : undefined;

    if (!product) {
      throw new Error("Homepage promotion references a missing or inactive product.");
    }

    assertValidSlug(product.slug);

    return {
      imageUrl: supabase.storage
        .from(storageBucket)
        .getPublicUrl(imagePath).data.publicUrl,
      altText: row.alt_text,
      href: `/product/${product.slug}`,
    };
  }

  const invalidTargetType: PromotionTargetType = row.target_type;
  throw new Error(`Homepage promotion has an invalid target type: ${invalidTargetType}`);
}

export async function getHomepagePromotions(): Promise<{
  slides: (HomepagePromotion & { position: number })[];
  sidePromotion: HomepagePromotion | null;
}> {
  const supabase = createClient();
  const [slidesResult, sideResult] = await Promise.all([
    supabase
      .from("home_slider_slides")
      .select(
        "position, image_path, alt_text, target_type, target_slug, target_category_id, target_product_id",
      )
      .eq("is_active", true)
      .order("position", { ascending: true }),
    supabase
      .from("home_side_promotion")
      .select(
        "image_path, alt_text, target_type, target_slug, target_category_id, target_product_id",
      )
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  if (slidesResult.error) {
    throw new Error("Unable to load homepage slider slides.", {
      cause: slidesResult.error,
    });
  }

  if (sideResult.error) {
    throw new Error("Unable to load the homepage side promotion.", {
      cause: sideResult.error,
    });
  }

  if (slidesResult.data.length > 3) {
    throw new Error("Homepage slider contains more than three slide positions.");
  }

  const promotionRows: PromotionRow[] = [
    ...slidesResult.data,
    ...(sideResult.data ? [sideResult.data] : []),
  ];
  const categoryIds = [
    ...new Set(
      promotionRows.flatMap((row) =>
        row.target_type === "category" && row.target_category_id
          ? [row.target_category_id]
          : [],
      ),
    ),
  ];
  const categorySlugs = [
    ...new Set(
      promotionRows.flatMap((row) =>
        row.target_type === "category" &&
        !row.target_category_id &&
        row.target_slug
          ? [row.target_slug]
          : [],
      ),
    ),
  ];
  const productIds = [
    ...new Set(
      promotionRows.flatMap((row) =>
        row.target_type === "product" && row.target_product_id
          ? [row.target_product_id]
          : [],
      ),
    ),
  ];
  const productSlugs = [
    ...new Set(
      promotionRows.flatMap((row) =>
        row.target_type === "product" &&
        !row.target_product_id &&
        row.target_slug
          ? [row.target_slug]
          : [],
      ),
    ),
  ];

  const [
    categoriesById,
    categoriesBySlug,
    productsById,
    productsBySlug,
  ] = await Promise.all([
    getActiveCategoriesById(supabase, categoryIds),
    getActiveCategoriesBySlug(supabase, categorySlugs),
    getActiveProductsById(supabase, productIds),
    getActiveProductsBySlug(supabase, productSlugs),
  ]);
  const categoryEntries = new Map(
    [...categoriesById, ...categoriesBySlug].map((category) => [
      category.id,
      category,
    ]),
  );
  const parentIds = [
    ...new Set(
      [...categoryEntries.values()].flatMap((category) =>
        category.parent_id ? [category.parent_id] : [],
      ),
    ),
  ];
  const parentCategories = await getActiveCategoriesById(supabase, parentIds);
  const categories = new Map([
    ...categoryEntries,
    ...parentCategories.map((category) => [category.id, category] as const),
  ]);
  const products = new Map(
    [...productsById, ...productsBySlug].map((product) => [
      product.id,
      product,
    ]),
  );

  return {
    slides: slidesResult.data.map((row) => ({
      ...toHomepagePromotion(row, categories, products, supabase),
      position: row.position,
    })),
    sidePromotion: sideResult.data
      ? toHomepagePromotion(sideResult.data, categories, products, supabase)
      : null,
  };
}
