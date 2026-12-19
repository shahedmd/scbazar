import "server-only";

import { connection } from "next/server";
import { getHomepageTopSellingProducts } from "@/lib/homepage-top-selling-products";
import TopSellingProductShelf from "./top-selling-product-shelf";
import styles from "./top-selling-product-shelf.module.css";

export function HomepageTopSellingProductsFallback() {
  return (
    <section aria-hidden="true" className={styles.section}>
      <div className={styles.header}>
        <div className={styles.skeletonHeading} />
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

export default async function HomepageTopSellingProducts() {
  await connection();
  const products = await getHomepageTopSellingProducts();

  if (products.length === 0) {
    return null;
  }

  return <TopSellingProductShelf products={products} />;
}
