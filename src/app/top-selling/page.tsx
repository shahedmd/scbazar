import { Suspense } from "react";
import { connection } from "next/server";
import TopSellingProductsPage from "@/components/top-selling-products-page/top-selling-products-page";
import styles from "@/components/top-selling-products-page/top-selling-products-page.module.css";
import { getHomepageTopSellingProducts } from "@/lib/homepage-top-selling-products";

async function TopSellingProductsContent() {
  await connection();
  const products = await getHomepageTopSellingProducts();

  return <TopSellingProductsPage products={products} />;
}

function TopSellingProductsFallback() {
  return (
    <main aria-busy="true" className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Customer favourites</p>
          <h1 className={styles.heading}>Loading products...</h1>
        </div>
      </header>
    </main>
  );
}

export default function TopSellingPage() {
  return (
    <Suspense fallback={<TopSellingProductsFallback />}>
      <TopSellingProductsContent />
    </Suspense>
  );
}
