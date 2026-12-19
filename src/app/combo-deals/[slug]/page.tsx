import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ComboDetailPage from "@/components/combo-details/combo-detail-page";
import { getComboDeals } from "@/lib/combo-deals";
import { getRelatedStorefrontProducts } from "@/lib/product-details";

async function ComboDealDetailsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const [{ slug }, deals] = await Promise.all([params, getComboDeals()]);
  const deal = deals.find((entry) => entry.slug === slug);

  if (!deal) {
    notFound();
  }

  const relatedProducts = await getRelatedStorefrontProducts(
    deal.items.map((item) => item.categoryId),
    deal.items.map((item) => item.productId),
  );

  return <ComboDetailPage deal={deal} relatedProducts={relatedProducts} />;
}

export default function ComboDealDetailsRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main>
          <p>Loading combo details...</p>
        </main>
      }
    >
      <ComboDealDetailsContent params={params} />
    </Suspense>
  );
}
