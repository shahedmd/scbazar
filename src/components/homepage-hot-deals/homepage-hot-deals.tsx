import "server-only";

import { connection } from "next/server";
import { getHotDealsProducts } from "@/lib/homepage-top-selling-products";
import HotDealsShelf from "./hot-deals-shelf";
import styles from "@/components/homepage-top-selling-products/top-selling-product-shelf.module.css";

export function HomepageHotDealsFallback() {
  return (
    <section aria-hidden="true" className={styles.section}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.titleAccent} />
          <div className={styles.skeletonHeading} />
        </div>
      </div>
      <div className={styles.track}>
        {Array.from({ length: 4 }, (_, index) => (
          <div className={styles.skeletonCard} key={index}>
            <div className={styles.skeletonImage} />
            <div className={styles.skeletonName} />
            <div className={styles.skeletonPrice} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function HomepageHotDeals() {
  await connection();
  const products = await getHotDealsProducts();

  if (products.length === 0) {
    return null;
  }

  return <HotDealsShelf products={products} />;
}
