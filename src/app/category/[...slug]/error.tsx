"use client";

import { useEffect } from "react";
import styles from "@/components/category-products/category-products-page.module.css";

export default function CategoryProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Category product page failed to load.", error);
  }, [error]);

  return (
    <main className={styles.page}>
      <section aria-labelledby="category-error-heading" className={styles.pageError}>
        <h1 id="category-error-heading">We couldn&apos;t load these products</h1>
        <p>Please try again in a moment.</p>
        <button onClick={reset} type="button">
          Try again
        </button>
      </section>
    </main>
  );
}
