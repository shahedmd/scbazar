"use client";

import { useMemo, useState } from "react";
import TopSellingProductCard from "@/components/homepage-top-selling-products/top-selling-product-card";
import type { TopSellingProduct } from "@/components/homepage-top-selling-products/types";
import styles from "./top-selling-products-page.module.css";

type SortOption = "featured" | "name-asc" | "price-asc" | "price-desc";
const productsPerPage = 6;

function isSortOption(value: string): value is SortOption {
  return (
    value === "featured" ||
    value === "name-asc" ||
    value === "price-asc" ||
    value === "price-desc"
  );
}

export default function TopSellingProductsPage({
  products,
  title = "Top Selling Products",
  eyebrow = "Customer favourites",
  description = "Our most-loved picks, selected for you.",
  pageLabel = "Top-selling",
  emptyMessage = "No top-selling products are available right now.",
  showTopSellerBadge = true,
}: {
  products: TopSellingProduct[];
  title?: string;
  eyebrow?: string;
  description?: string;
  pageLabel?: string;
  emptyMessage?: string;
  showTopSellerBadge?: boolean;
}) {
  const [sortOption, setSortOption] = useState<SortOption>("featured");
  const [currentPage, setCurrentPage] = useState(1);

  const sortedProducts = useMemo(() => {
    const result = [...products];

    switch (sortOption) {
      case "name-asc":
        return result.sort((first, second) =>
          first.name.localeCompare(second.name),
        );
      case "price-asc":
        return result.sort(
          (first, second) =>
            (first.offerPrice ?? first.price) -
            (second.offerPrice ?? second.price),
        );
      case "price-desc":
        return result.sort(
          (first, second) =>
            (second.offerPrice ?? second.price) -
            (first.offerPrice ?? first.price),
        );
      case "featured":
        return result;
    }
  }, [products, sortOption]);

  const pageCount = Math.max(1, Math.ceil(sortedProducts.length / productsPerPage));
  const pageProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * productsPerPage;

    return sortedProducts.slice(startIndex, startIndex + productsPerPage);
  }, [currentPage, sortedProducts]);

  function changePage(page: number) {
    setCurrentPage(Math.min(pageCount, Math.max(1, page)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 className={styles.heading}>{title}</h1>
          <p className={styles.description}>{description}</p>
        </div>
        <label className={styles.sortControl}>
          <span>Sort by</span>
          <select
            onChange={(event) => {
              const value = event.currentTarget.value;

              if (isSortOption(value)) {
                setSortOption(value);
                setCurrentPage(1);
              }
            }}
            value={sortOption}
          >
            <option value="featured">Featured</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </label>
      </header>

      <p aria-live="polite" className={styles.resultCount}>
        Showing{" "}
        {sortedProducts.length === 0
          ? 0
          : (currentPage - 1) * productsPerPage + 1}
        {"–"}
        {Math.min(currentPage * productsPerPage, sortedProducts.length)} of{" "}
        {sortedProducts.length}{" "}
        {sortedProducts.length === 1 ? "product" : "products"}
      </p>

      {pageProducts.length > 0 ? (
        <div className={styles.productGrid}>
          {pageProducts.map((product) => (
            <TopSellingProductCard
              key={product.id}
              product={product}
              showTopSellerBadge={showTopSellerBadge}
            />
          ))}
        </div>
      ) : (
        <p className={styles.emptyState}>{emptyMessage}</p>
      )}

      <nav
        aria-label={`${pageLabel} product pages`}
        className={styles.pagination}
      >
        <button
          aria-label="Go to previous page"
          className={styles.pageArrow}
          disabled={currentPage === 1}
          onClick={() => changePage(currentPage - 1)}
          type="button"
        >
          <span aria-hidden="true">←</span>
          <span className={styles.arrowLabel}>Previous</span>
        </button>
        <div aria-label="Page numbers" className={styles.pageNumbers}>
          {Array.from({ length: pageCount }, (_, index) => {
            const page = index + 1;

            return (
              <button
                aria-current={page === currentPage ? "page" : undefined}
                aria-label={`Page ${page}`}
                className={
                  page === currentPage
                    ? `${styles.pageNumber} ${styles.activePage}`
                    : styles.pageNumber
                }
                key={page}
                onClick={() => changePage(page)}
                type="button"
              >
                {page}
              </button>
            );
          })}
        </div>
        <button
          aria-label="Go to next page"
          className={styles.pageArrow}
          disabled={currentPage === pageCount}
          onClick={() => changePage(currentPage + 1)}
          type="button"
        >
          <span className={styles.arrowLabel}>Next</span>
          <span aria-hidden="true">→</span>
        </button>
      </nav>
    </main>
  );
}
