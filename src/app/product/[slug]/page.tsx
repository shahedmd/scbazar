import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductDetailPage from "@/components/product-details/product-detail-page";
import {
  getProductDetail,
  getRelatedStorefrontProducts,
} from "@/lib/product-details";

async function ProductDetailsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const product = await getProductDetail(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedStorefrontProducts(
    [product.categoryId],
    [product.id],
  );

  return (
    <ProductDetailPage
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

export default function ProductDetailsRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main>
          <p>Loading product details...</p>
        </main>
      }
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
