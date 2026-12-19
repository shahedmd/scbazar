"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import TopSellingProductCard from "./top-selling-product-card";
import type { TopSellingProductCardVariant } from "./top-selling-product-card";
import type { TopSellingProduct } from "./types";
import styles from "./top-selling-product-shelf.module.css";

const autoScrollIntervalMs = 3500;
const productsPerMosaicPage = 6;

function getCardVariant(
  productIndex: number,
  pageProductCount: number,
): TopSellingProductCardVariant {
  if (pageProductCount !== productsPerMosaicPage) {
    return "standard";
  }

  if (productIndex === 0 || productIndex === 1) {
    return "featured";
  }

  if (productIndex >= 2) {
    return "compact";
  }

  return "standard";
}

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

function getScrollStep(track: HTMLDivElement) {
  const firstCard = track.firstElementChild;
  const cardWidth =
    firstCard instanceof HTMLElement
      ? firstCard.getBoundingClientRect().width
      : track.clientWidth;
  const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;

  return cardWidth + gap;
}

export default function TopSellingProductShelf({
  products,
}: {
  products: TopSellingProduct[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const productPages = Array.from(
    { length: Math.ceil(products.length / productsPerMosaicPage) },
    (_, pageIndex) =>
      products.slice(
        pageIndex * productsPerMosaicPage,
        (pageIndex + 1) * productsPerMosaicPage,
      ),
  );

  const scrollProducts = useCallback((direction: -1 | 1) => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const maxScroll = track.scrollWidth - track.clientWidth;

    if (maxScroll <= 1) {
      return;
    }

    const step = getScrollStep(track);
    const target = track.scrollLeft + direction * step;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";

    if (direction > 0 && target > maxScroll + 1) {
      track.scrollTo({ left: 0, behavior });
    } else if (direction < 0 && target < 0) {
      track.scrollTo({ left: maxScroll, behavior });
    } else {
      track.scrollBy({ left: direction * step, behavior });
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const updateScrollAvailability = () => {
      setCanScroll(track.scrollWidth > track.clientWidth + 1);
    };

    updateScrollAvailability();
    const resizeObserver = new ResizeObserver(updateScrollAvailability);
    resizeObserver.observe(track);

    return () => resizeObserver.disconnect();
  }, [products.length]);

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
      const track = trackRef.current;

      if (!track) {
        return;
      }

      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
        ? "auto"
        : "smooth";

      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) {
        track.scrollTo({ left: 0, behavior });
        return;
      }

      track.scrollBy({ left: getScrollStep(track), behavior });
    }, autoScrollIntervalMs);

    return () => window.clearInterval(timer);
  }, [canScroll, isFocused, isHovered, isPageVisible, isPlaying]);

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scrollProducts(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  return (
    <section
      aria-labelledby="top-selling-heading"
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
          <div>
            <p className={styles.eyebrow}>Customer favourites</p>
            <h2 className={styles.heading} id="top-selling-heading">
              Top Selling Products
            </h2>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Link className={styles.viewAllLink} href="/top-selling">
            View all
            <span aria-hidden="true">→</span>
          </Link>
          {canScroll && (
            <div aria-label="Top-selling product controls" className={styles.controls}>
            <button
              aria-label="Scroll products left"
              className={styles.controlButton}
              onClick={() => scrollProducts(-1)}
              type="button"
            >
              <ArrowIcon direction="previous" />
            </button>
            <button
              aria-label="Scroll products right"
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
        aria-label={`${productPages.length} top-selling product layouts`}
        aria-live={isPlaying && !isHovered ? "off" : "polite"}
        className={styles.track}
        onKeyDown={handleTrackKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        ref={trackRef}
        role="group"
        tabIndex={0}
      >
        {productPages.map((pageProducts, pageIndex) => (
          <div
            aria-label={`Top-selling products ${pageIndex + 1} of ${productPages.length}`}
            className={styles.productPage}
            key={pageProducts[0]?.id ?? pageIndex}
            role="group"
          >
            <div
              className={
                pageProducts.length === productsPerMosaicPage
                  ? styles.productMosaic
                  : styles.productGrid
              }
            >
              {pageProducts.map((product, productIndex) => (
                <TopSellingProductCard
                  key={product.id}
                  product={product}
                  variant={getCardVariant(productIndex, pageProducts.length)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
