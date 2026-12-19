import styles from "@/components/category-products/category-products-page.module.css";

export default function CategoryProductsLoading() {
  return (
    <main aria-busy="true" className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={`${styles.skeleton} ${styles.skeletonTitle}`} />
        <div className={`${styles.skeleton} ${styles.skeletonBreadcrumb}`} />
      </header>
      <div className={styles.listingLayout}>
        <aside aria-hidden="true">
          <div className={`${styles.skeleton} ${styles.skeletonFilter}`} />
          <div className={`${styles.skeleton} ${styles.skeletonFilter}`} />
          <div className={`${styles.skeleton} ${styles.skeletonFilter}`} />
        </aside>
        <section aria-label="Loading products">
          <div className={`${styles.skeleton} ${styles.skeletonToolbar}`} />
          <div className={styles.productGrid}>
            {Array.from({ length: 8 }, (_, index) => (
              <div
                className={`${styles.skeleton} ${styles.skeletonCard}`}
                key={index}
              >
                <div className={styles.skeletonProductImage} />
                <div className={styles.skeletonProductName} />
                <div className={styles.skeletonProductPrice} />
                <div className={styles.skeletonProductAction} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
