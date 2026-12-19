"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { HomepageCategory } from "./types";
import styles from "./category-carousel.module.css";

const autoScrollIntervalMs = 3500;

function getScrollStep(track: HTMLDivElement) {
  const firstCard = track.firstElementChild;
  const cardWidth =
    firstCard instanceof HTMLElement
      ? firstCard.getBoundingClientRect().width
      : track.clientWidth;
  const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;

  return cardWidth + gap;
}

function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

function getCarouselItems(categories: HomepageCategory[]) {
  const repeatCount =
    categories.length > 0 && categories.length < 7
      ? Math.ceil(9 / categories.length)
      : 1;

  return Array.from({ length: repeatCount }, (_, cycle) =>
    categories.map((category) => ({ category, cycle })),
  ).flat();
}

export default function CategoryCarousel({
  categories,
}: {
  categories: HomepageCategory[];
}) {
  const carouselItems = getCarouselItems(categories);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);

  const scrollCategories = useCallback((direction: -1 | 1) => {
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
    const behavior = getScrollBehavior();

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
    window.addEventListener("resize", updateScrollAvailability);

    return () => {
      window.removeEventListener("resize", updateScrollAvailability);
    };
  }, [categories.length]);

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

      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) {
        track.scrollTo({ left: 0, behavior: getScrollBehavior() });
        return;
      }

      track.scrollBy({
        left: getScrollStep(track),
        behavior: getScrollBehavior(),
      });
    }, autoScrollIntervalMs);

    return () => window.clearInterval(timer);
  }, [canScroll, isFocused, isHovered, isPageVisible, isPlaying]);

  function handleTrackKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scrollCategories(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  return (
    <section
      aria-label="Our Categories"
      aria-roledescription="carousel"
      className={styles.section}
      onBlurCapture={(event) => {
        if (!(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      onFocusCapture={() => setIsFocused(true)}
      role="region"
    >
      <div className={styles.header}>
        <h2 className={styles.heading}>Our Categories</h2>
        <div className={styles.headerActions}>
          <Link className={styles.viewAllLink} href="/categories">
            View all
            <span aria-hidden="true">→</span>
          </Link>
          {canScroll && (
            <div aria-label="Category carousel controls" className={styles.controls}>
            <button
              aria-label="Scroll categories left"
              className={styles.controlButton}
              onClick={() => scrollCategories(-1)}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              aria-label="Scroll categories right"
              className={styles.controlButton}
              onClick={() => scrollCategories(1)}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            </div>
          )}
        </div>
      </div>

      <div
        aria-live={isPlaying && !isHovered ? "off" : "polite"}
        className={styles.track}
        onKeyDown={handleTrackKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        ref={trackRef}
        tabIndex={0}
      >
        {carouselItems.map(({ category, cycle }, index) => (
          <Link
            aria-hidden={cycle > 0}
            aria-label={
              cycle === 0
                ? `${category.name}, category ${index + 1} of ${categories.length}`
                : undefined
            }
            className={styles.card}
            href={category.href}
            key={`${category.id}-${cycle}`}
            tabIndex={cycle === 0 ? undefined : -1}
          >
            <span className={styles.imageFrame}>
              <Image
                alt={category.name}
                className={styles.image}
                fill
                sizes="(max-width: 700px) 42vw, (max-width: 1100px) 20vw, 188px"
                src={category.imageUrl}
                unoptimized
              />
            </span>
            <span className={styles.categoryName}>{category.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
