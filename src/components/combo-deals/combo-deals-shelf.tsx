"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import styles from "@/components/homepage-top-selling-products/top-selling-product-shelf.module.css";
import ComboDealCard from "./combo-deal-card";
import type { ComboDeal } from "./types";

const productsPerPage = 4;
const autoScrollIntervalMs = 3500;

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

export default function ComboDealsShelf({ deals }: { deals: ComboDeal[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const dealPages = Array.from(
    { length: Math.ceil(deals.length / productsPerPage) },
    (_, pageIndex) =>
      deals.slice(
        pageIndex * productsPerPage,
        (pageIndex + 1) * productsPerPage,
      ),
  );
  const canScroll = dealPages.length > 1;

  const goToPage = useCallback((pageIndex: number) => {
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

    const target = page.offsetLeft - firstPage.offsetLeft;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "auto"
      : "smooth";

    track.scrollTo({ left: target, behavior });
  }, []);

  const scrollPages = useCallback(
    (direction: -1 | 1) => {
      const nextPage =
        (activePage + direction + dealPages.length) % dealPages.length;
      goToPage(nextPage);
    },
    [activePage, dealPages.length, goToPage],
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
    const updateVisibility = () => {
      setIsPageVisible(document.visibilityState === "visible");
    };

    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || isFocused || isHovered || !isPageVisible || !canScroll) {
      return;
    }

    const timer = window.setInterval(
      () => scrollPages(1),
      autoScrollIntervalMs,
    );

    return () => window.clearInterval(timer);
  }, [canScroll, isFocused, isHovered, isPageVisible, isPlaying, scrollPages]);

  function updateActivePage() {
    const track = trackRef.current;
    const firstPage = track?.children.item(0);

    if (!track || !(firstPage instanceof HTMLElement)) {
      return;
    }

    let nearestPage = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((page, pageIndex) => {
      if (!(page instanceof HTMLElement)) {
        return;
      }

      const distance = Math.abs(
        page.offsetLeft - firstPage.offsetLeft - track.scrollLeft,
      );
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestPage = pageIndex;
      }
    });

    setActivePage(nearestPage);
  }

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scrollPages(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  return (
    <section
      aria-labelledby="combo-deals-heading"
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
          <h2 className={styles.heading} id="combo-deals-heading">
            COMBO PACKAGE DEALS
          </h2>
        </div>
        <div className={styles.headerActions}>
          <Link className={styles.viewAllLink} href="/combo-deals">
            View all
            <span aria-hidden="true">→</span>
          </Link>
          {canScroll && (
            <div aria-label="Combo deal controls" className={styles.controls}>
              <button
                aria-label="Scroll combo deals left"
                className={styles.controlButton}
                onClick={() => scrollPages(-1)}
                type="button"
              >
                <ArrowIcon direction="previous" />
              </button>
              <button
                aria-label="Scroll combo deals right"
                className={styles.controlButton}
                onClick={() => scrollPages(1)}
                type="button"
              >
                <ArrowIcon direction="next" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        aria-label={`${dealPages.length} combo deal pages`}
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
        {dealPages.map((pageDeals, pageIndex) => (
          <div
            aria-label={`Combo deals ${pageIndex + 1} of ${dealPages.length}`}
            className={styles.productPage}
            key={pageDeals[0]?.id ?? pageIndex}
            role="group"
          >
            <div className={styles.productGrid}>
              {pageDeals.map((deal) => (
                <ComboDealCard deal={deal} key={deal.id} />
              ))}
            </div>
          </div>
        ))}
      </div>
      {canScroll && (
        <nav
          aria-label="Combo deals pagination"
          className={styles.pageIndicators}
        >
          {dealPages.map((pageDeals, pageIndex) => (
            <button
              aria-current={activePage === pageIndex ? "page" : undefined}
              aria-label={`Go to combo deals page ${pageIndex + 1}`}
              className={
                activePage === pageIndex
                  ? `${styles.pageIndicator} ${styles.activePageIndicator}`
                  : styles.pageIndicator
              }
              key={pageDeals[0]?.id ?? pageIndex}
              onClick={() => goToPage(pageIndex)}
              type="button"
            />
          ))}
        </nav>
      )}
    </section>
  );
}
