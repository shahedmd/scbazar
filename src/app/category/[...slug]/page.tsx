import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import CategoryProductsPage from "@/components/category-products/category-products-page";
import { getCategoryProductListing } from "@/lib/category-products";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (slug.length !== 1 && slug.length !== 2) {
    notFound();
  }

  const listing = await getCategoryProductListing(slug);

  if (!listing) {
    notFound();
  }

  return {
    title: `${listing.category.name} | SC Bazar`,
    description: `Browse ${listing.category.name} products at SC Bazar.`,
  };
}

export default async function CategoryRoute({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;

  if (slug.length !== 1 && slug.length !== 2) {
    notFound();
  }

  await connection();
  const listing = await getCategoryProductListing(slug);

  if (!listing) {
    notFound();
  }

  return <CategoryProductsPage listing={listing} />;
}
