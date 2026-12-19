"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import TopSellingProductCard from "@/components/homepage-top-selling-products/top-selling-product-card";
import type { TopSellingProduct } from "@/components/homepage-top-selling-products/types";
import styles from "@/components/homepage-top-selling-products/top-selling-product-shelf.module.css";

const autoScrollIntervalMs = 3500;
const productsPerPage = 4;

function ArrowIcon({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      {direction === "previous" ? (
        <path d="m15 18-6-6 6-6" />
      ) : (
        <path d="m9 18 6-6-6-6" />
      )}
    </svg>
  );
}

export default function HotDealsShelf({
  products,
}: {
  products: TopSellingProduct[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [activePage, setActivePage] = useState(0);
  const productPages = Array.from(
    { length: Math.ceil(products.length / productsPerPage) },
    (_, pageIndex) =>
      products.slice(
        pageIndex * productsPerPage,
        (pageIndex + 1) * productsPerPage,
      ),
  );
  const canScroll = productPages.length > 1;

  const goToPage = useCallback(
    (pageIndex: number) => {
      const track = trackRef.current;

      if (!track) {
        return;
      }

      const page = track.children.item(pageIndex);
      const firstPage = track.children.item(0);
      if (
        !(page instanceof HTMLElement) ||
        !(firstPage instanceof HTMLElement)
      ) {
        return;
      }

      const target = page.offsetLeft - firstPage.offsetLeft;
      const behavior = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches
        ? "auto"
        : "smooth";

      track.scrollTo({ left: target, behavior });
    },
    [],
  );

  const scrollProducts = useCallback(
    (direction: -1 | 1) => {
      const nextPage =
        (activePage + direction + productPages.length) % productPages.length;
      goToPage(nextPage);
    },
    [activePage, goToPage, productPages.length],
  );

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const updateAutoplay = () => setIsPlaying(!reducedMotion.matches);

    updateAutoplay();
    reducedMotion.addEventListener("change", updateAutoplay);

    return () => {
      reducedMotion.removeEventListener("change", updateAutoplay);
    };
  }, []);

  useEffect(() => {
    const updatePageVisibility = () => {
      setIsPageVisible(!document.hidden);
    };

    updatePageVisibility();
    document.addEventListener("visibilitychange", updatePageVisibility);

    return () => {
      document.removeEventListener("visibilitychange", updatePageVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || isFocused || isHovered || !isPageVisible || !canScroll) {
      return;
    }

    const timer = window.setInterval(() => {
      scrollProducts(1);
    }, autoScrollIntervalMs);

    return () => window.clearInterval(timer);
  }, [canScroll, isFocused, isHovered, isPageVisible, isPlaying, scrollProducts]);

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scrollProducts(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function updateActivePage() {
    const track = trackRef.current;
    const firstPage = track?.children.item(0);

    if (!track || !(firstPage instanceof HTMLElement)) {
      return;
    }

    let closestPage = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((page, pageIndex) => {
      if (!(page instanceof HTMLElement)) {
        return;
      }

      const distance = Math.abs(
        page.offsetLeft - firstPage.offsetLeft - track.scrollLeft,
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPage = pageIndex;
      }
    });

    setActivePage(closestPage);
  }

  return (
    <section
      aria-labelledby="hot-deals-heading"
      className={styles.section}
      onBlurCapture={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsFocused(false);
        }
      }}
      onFocusCapture={() => setIsFocused(true)}
    >
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span aria-hidden="true" className={styles.titleAccent} />
          <h2 className={styles.heading} id="hot-deals-heading">
            Hot Deals
          </h2>
        </div>
        <div className={styles.headerActions}>
          <Link className={styles.viewAllLink} href="/offers">
            View all
            <span aria-hidden="true">→</span>
          </Link>
          {canScroll && (
            <div aria-label="Hot deals controls" className={styles.controls}>
              <button
                aria-label="Scroll hot deals left"
                className={styles.controlButton}
                onClick={() => scrollProducts(-1)}
                type="button"
              >
                <ArrowIcon direction="previous" />
              </button>
              <button
                aria-label="Scroll hot deals right"
                className={styles.controlButton}
                onClick={() => scrollProducts(1)}
                type="button"
              >
                <ArrowIcon direction="next" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        aria-label={`${productPages.length} hot-deal pages`}
        aria-live={isPlaying && !isHovered ? "off" : "polite"}
        className={styles.track}
        onKeyDown={handleTrackKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onScroll={updateActivePage}
        ref={trackRef}
        role="group"
        tabIndex={0}
      >
        {productPages.map((pageProducts, pageIndex) => (
          <div
            aria-label={`Hot deals ${pageIndex + 1} of ${productPages.length}`}
            className={styles.productPage}
            key={pageProducts[0]?.id ?? pageIndex}
            role="group"
          >
            <div className={styles.productGrid}>
              {pageProducts.map((product) => (
                <TopSellingProductCard
                  key={product.id}
                  product={product}
                  showTopSellerBadge={false}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {canScroll && (
        <nav aria-label="Hot deals pagination" className={styles.pageIndicators}>
          {productPages.map((pageProducts, pageIndex) => (
            <button
              aria-current={activePage === pageIndex ? "page" : undefined}
              aria-label={`Go to hot deals page ${pageIndex + 1}`}
              className={
                activePage === pageIndex
                  ? `${styles.pageIndicator} ${styles.activePageIndicator}`
                  : styles.pageIndicator
              }
              key={pageProducts[0]?.id ?? pageIndex}
              onClick={() => goToPage(pageIndex)}
              type="button"
            />
          ))}
        </nav>
      )}
    </section>
  );
}
