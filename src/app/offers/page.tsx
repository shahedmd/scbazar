import { Suspense } from "react";
import { connection } from "next/server";
import TopSellingProductsPage from "@/components/top-selling-products-page/top-selling-products-page";
import styles from "@/components/top-selling-products-page/top-selling-products-page.module.css";
import { getHotDealsProducts } from "@/lib/homepage-top-selling-products";

async function HotDealsContent() {
  await connection();
  const products = await getHotDealsProducts();

  return (
    <TopSellingProductsPage
      description="Save on selected products while these offers last."
      emptyMessage="There are no discounted products available right now."
      eyebrow="Limited-time offers"
      pageLabel="Hot deals"
      products={products}
      showTopSellerBadge={false}
      title="Hot Deals"
    />
  );
}

function HotDealsFallback() {
  return (
    <main aria-busy="true" className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Limited-time offers</p>
          <h1 className={styles.heading}>Loading hot deals...</h1>
        </div>
      </header>
    </main>
  );
}

export default function OffersPage() {
  return (
    <Suspense fallback={<HotDealsFallback />}>
      <HotDealsContent />
    </Suspense>
  );
}
