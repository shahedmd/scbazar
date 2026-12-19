import "server-only";

import type { ComboDeal } from "@/components/combo-deals/types";
import { createClient } from "@/lib/supabase/server";

const storageBucket = "combo-deal-images";
const productImageBucket = "product-images";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const localDemoImagePattern = /^\/combo-deals\/demo-[a-z0-9-]+\.svg$/;

export async function getComboDeals(): Promise<ComboDeal[]> {
  const supabase = createClient();
  const { data: deals, error: dealsError } = await supabase
    .from("combo_deals")
    .select(
      "id, name, slug, description, image_path, combo_price, sort_order",
    )
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (dealsError) {
    throw new Error("Unable to load combo package deals.", {
      cause: dealsError,
    });
  }

  if (deals.length === 0) {
    return [];
  }

  const dealIds = deals.map((deal) => deal.id);
  const { data: dealItems, error: itemsError } = await supabase
    .from("combo_deal_items")
    .select(
      "combo_deal_id, product_id, quantity, sort_order, product:products!combo_deal_items_product_id_fkey(id, name, category_id, price, offer_price, image_path, is_active)",
    )
    .in("combo_deal_id", dealIds)
    .order("sort_order", { ascending: true });

  if (itemsError) {
    throw new Error("Unable to load combo deal products.", {
      cause: itemsError,
    });
  }

  const itemsByDeal = new Map<
    string,
    {
      items: {
        productId: string;
        name: string;
        categoryId: string;
        quantity: number;
        unitPrice: number;
        imageUrl: string | null;
      }[];
      hasInactiveProduct: boolean;
    }
  >();

  for (const item of dealItems) {
    let group = itemsByDeal.get(item.combo_deal_id);

    if (!group) {
      group = { items: [], hasInactiveProduct: false };
      itemsByDeal.set(item.combo_deal_id, group);
    }

    if (!item.product || !item.product.is_active) {
      group.hasInactiveProduct = true;
      continue;
    }

    const productImagePath = item.product.image_path?.trim() ?? null;

    if (
      productImagePath &&
      (productImagePath.startsWith("/") || productImagePath.includes(".."))
    ) {
      throw new Error("Combo deal product has an invalid image path.");
    }

    const unitPrice =
      item.product.offer_price !== null &&
      item.product.offer_price > 0 &&
      item.product.offer_price < item.product.price
        ? item.product.offer_price
        : item.product.price;

    group.items.push({
      productId: item.product_id,
      name: item.product.name,
      categoryId: item.product.category_id,
      quantity: item.quantity,
      unitPrice,
      imageUrl: productImagePath
        ? supabase.storage
            .from(productImageBucket)
            .getPublicUrl(productImagePath).data.publicUrl
        : null,
    });
  }

  return deals.flatMap((deal) => {
    const imagePath = deal.image_path.trim();
    const group = itemsByDeal.get(deal.id);
    const isLocalDemoImage = localDemoImagePattern.test(imagePath);

    if (
      !imagePath ||
      (!isLocalDemoImage &&
        (imagePath.startsWith("/") || imagePath.includes(".."))) ||
      !slugPattern.test(deal.slug)
    ) {
      throw new Error("Combo deal has an invalid image path or slug.");
    }

    if (!group || group.hasInactiveProduct || group.items.length < 2) {
      return [];
    }

    const comparisonTotal = group.items.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0,
    );

    return [
      {
        id: deal.id,
        name: deal.name,
        slug: deal.slug,
        description: deal.description,
        imageUrl: isLocalDemoImage
          ? imagePath
          : supabase.storage.from(storageBucket).getPublicUrl(imagePath).data
              .publicUrl,
        comboPrice: deal.combo_price,
        comparisonTotal,
        savings: Math.max(0, comparisonTotal - deal.combo_price),
        items: group.items,
      },
    ];
  });
}
