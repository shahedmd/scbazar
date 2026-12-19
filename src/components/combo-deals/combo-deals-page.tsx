"use client";

import { useMemo, useState } from "react";
import ComboDealCard from "./combo-deal-card";
import type { ComboDeal } from "./types";
import styles from "./combo-deals-page.module.css";

const dealsPerPage = 6;

export default function ComboDealsPage({ deals }: { deals: ComboDeal[] }) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(deals.length / dealsPerPage));
  const pageDeals = useMemo(() => {
    const startIndex = (currentPage - 1) * dealsPerPage;
    return deals.slice(startIndex, startIndex + dealsPerPage);
  }, [currentPage, deals]);

  function changePage(page: number) {
    setCurrentPage(Math.min(pageCount, Math.max(1, page)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>More value in every bundle</p>
          <h1 className={styles.heading}>COMBO PACKAGE DEALS</h1>
          <p className={styles.description}>
            Choose a ready-made bundle and save on your everyday essentials.
          </p>
        </div>
      </header>

      <p aria-live="polite" className={styles.resultCount}>
        Showing{" "}
        {deals.length === 0 ? 0 : (currentPage - 1) * dealsPerPage + 1}
        {"–"}
        {Math.min(currentPage * dealsPerPage, deals.length)} of {deals.length}{" "}
        {deals.length === 1 ? "combo deal" : "combo deals"}
      </p>

      {pageDeals.length > 0 ? (
        <div className={styles.dealGrid}>
          {pageDeals.map((deal) => (
            <ComboDealCard deal={deal} key={deal.id} />
          ))}
        </div>
      ) : (
        <p className={styles.emptyState}>
          No combo package deals are available right now.
        </p>
      )}

      <nav aria-label="Combo deal pages" className={styles.pagination}>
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
