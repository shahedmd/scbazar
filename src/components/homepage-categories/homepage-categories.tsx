import "server-only";

import { connection } from "next/server";
import { getHomepageCategories } from "@/lib/homepage-categories";
import CategoryCarousel from "./category-carousel";
import styles from "./category-carousel.module.css";

export function HomepageCategoriesFallback() {
  return (
    <section aria-hidden="true" className={styles.section}>
      <div className={styles.header}>
        <div className={styles.skeletonHeading} />
        <div className={styles.skeletonControl} />
      </div>
      <div className={styles.track}>
        {Array.from({ length: 6 }, (_, index) => (
          <div className={styles.skeletonCard} key={index}>
            <div className={styles.skeletonImage} />
            <div className={styles.skeletonLabel} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function HomepageCategories() {
  await connection();
  const categories = await getHomepageCategories();

  if (categories.length === 0) {
    return null;
  }

  return <CategoryCarousel categories={categories} />;
}
