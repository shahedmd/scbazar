"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { StorefrontProduct } from "@/components/product-details/types";
import styles from "./related-products.module.css";

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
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

export default function RelatedProducts({
  products,
}: {
  products: StorefrontProduct[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);
  const [productsPerPage, setProductsPerPage] = useState(4);

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 760px)");
    const updatePageSize = () => {
      setProductsPerPage(mobileViewport.matches ? 2 : 4);
    };

    updatePageSize();
    mobileViewport.addEventListener("change", updatePageSize);

    return () => {
      mobileViewport.removeEventListener("change", updatePageSize);
    };
  }, []);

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
      const page = track?.children.item(pageIndex);
      const firstPage = track?.children.item(0);

      if (
        !track ||
        !(page instanceof HTMLElement) ||
        !(firstPage instanceof HTMLElement)
      ) {
        return;
      }

      const behavior = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches
        ? "auto"
        : "smooth";

      track.scrollTo({
        left: page.offsetLeft - firstPage.offsetLeft,
        behavior,
      });
    },
    [],
  );

  function scrollProducts(direction: -1 | 1) {
    const nextPage =
      (activePage + direction + productPages.length) % productPages.length;
    goToPage(nextPage);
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

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scrollProducts(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-products-heading" className={styles.section}>
      <header className={styles.header}>
        <div className={styles.titleGroup}>
          <span aria-hidden="true" className={styles.titleAccent} />
          <h2 className={styles.heading} id="related-products-heading">
            Related Products
          </h2>
        </div>
        {canScroll && (
          <div aria-label="Related product controls" className={styles.controls}>
            <button
              aria-label="Scroll related products left"
              className={styles.controlButton}
              onClick={() => scrollProducts(-1)}
              type="button"
            >
              <ArrowIcon direction="previous" />
            </button>
            <button
              aria-label="Scroll related products right"
              className={styles.controlButton}
              onClick={() => scrollProducts(1)}
              type="button"
            >
              <ArrowIcon direction="next" />
            </button>
          </div>
        )}
      </header>

      <div
        aria-label={`${productPages.length} pages of related products`}
        className={styles.track}
        onKeyDown={handleTrackKeyDown}
        onScroll={updateActivePage}
        ref={trackRef}
        role="group"
        tabIndex={canScroll ? 0 : undefined}
      >
        {productPages.map((pageProducts, pageIndex) => (
          <div
            aria-label={`Related products ${pageIndex + 1} of ${productPages.length}`}
            className={styles.productPage}
            key={pageProducts[0]?.id ?? pageIndex}
            role="group"
          >
            <div className={styles.productGrid}>
              {pageProducts.map((product) => {
                const hasOffer = product.currentPrice < product.price;

                return (
                  <Link
                    className={styles.productCard}
                    href={`/product/${product.slug}`}
                    key={product.id}
                  >
                    <span className={styles.imageFrame}>
                      <Image
                        alt={product.name}
                        className={styles.image}
                        fill
                        sizes="(max-width: 760px) 44vw, 22vw"
                        src={product.imageUrl}
                        unoptimized
                      />
                    </span>
                    <span className={styles.productName}>{product.name}</span>
                    <span className={styles.priceRow}>
                      <span className={styles.currentPrice}>
                        {formatPrice(product.currentPrice)}
                      </span>
                      {hasOffer && (
                        <span className={styles.originalPrice}>
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {canScroll && (
        <nav
          aria-label="Related products pagination"
          className={styles.pageIndicators}
        >
          {productPages.map((pageProducts, pageIndex) => (
            <button
              aria-current={activePage === pageIndex ? "page" : undefined}
              aria-label={`Go to related products page ${pageIndex + 1}`}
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
