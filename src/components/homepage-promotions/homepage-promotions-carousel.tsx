"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { HomepagePromotion } from "./types";
import styles from "./homepage-promotions.module.css";

const rotationIntervalMs = 2500;

type Slide = HomepagePromotion & {
  position: number;
};

function ArrowIcon({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      width="20"
      height="20"
    >
      {direction === "previous" ? (
        <path
          d="m15 18-6-6 6-6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      ) : (
        <path
          d="m9 18 6-6-6-6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

export default function HomepagePromotionsCarousel({
  slides,
  sidePromotion,
}: {
  slides: Slide[];
  sidePromotion: HomepagePromotion | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);

  useEffect(() => {
    if (slides.length < 2) {
      return;
    }

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const updateMotionPreference = () => {
      setIsAutoRotating(!motionPreference.matches);
    };

    updateMotionPreference();
    motionPreference.addEventListener("change", updateMotionPreference);

    return () => {
      motionPreference.removeEventListener("change", updateMotionPreference);
    };
  }, [slides.length]);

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
    if (
      !isAutoRotating ||
      isHovered ||
      isFocused ||
      !isPageVisible ||
      slides.length < 2
    ) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, rotationIntervalMs);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isAutoRotating, isFocused, isHovered, isPageVisible, slides.length]);

  if (slides.length > 3) {
    throw new Error("Homepage carousel supports no more than three slides.");
  }

  const activeSlide = slides[activeIndex];
  const hasMultipleSlides = slides.length > 1;

  function goToSlide(index: number) {
    setActiveIndex(index);
  }

  function showPreviousSlide() {
    setActiveIndex((index) => (index - 1 + slides.length) % slides.length);
  }

  function showNextSlide() {
    setActiveIndex((index) => (index + 1) % slides.length);
  }

  if (!activeSlide && !sidePromotion) {
    return null;
  }

  return (
    <section aria-label="Homepage promotions" className={styles.section}>
      <div
        className={
          slides.length > 0 && sidePromotion
            ? styles.promotionGrid
            : styles.singlePromotionGrid
        }
      >
        {activeSlide ? (
          <div
            aria-label="Featured promotions"
            aria-roledescription="carousel"
            className={styles.carousel}
            onBlurCapture={(event) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !event.currentTarget.contains(event.relatedTarget)
              ) {
                setIsFocused(false);
              }
            }}
            onFocusCapture={() => setIsFocused(true)}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                showPreviousSlide();
              } else if (event.key === "ArrowRight") {
                event.preventDefault();
                showNextSlide();
              }
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            role="region"
            tabIndex={0}
          >
            <div
              aria-live={
                isAutoRotating && !isHovered && !isFocused ? "off" : "polite"
              }
              className={styles.slide}
              key={activeSlide.position}
              role="group"
              aria-label={`${activeIndex + 1} of ${slides.length}`}
              aria-roledescription="slide"
            >
              <Link
                className={styles.slideLink}
                href={activeSlide.href}
              >
                <Image
                  alt={activeSlide.altText}
                  className={styles.image}
                  fill
                  priority={activeIndex === 0}
                  sizes="(max-width: 700px) calc(100vw - 32px), (max-width: 1328px) 67vw, 860px"
                  src={activeSlide.imageUrl}
                />
              </Link>
            </div>

            {hasMultipleSlides ? (
              <>
                <div className={styles.arrowControls}>
                  <button
                    aria-label="Previous slide"
                    className={styles.arrowButton}
                    onClick={showPreviousSlide}
                    type="button"
                  >
                    <ArrowIcon direction="previous" />
                  </button>
                  <button
                    aria-label="Next slide"
                    className={styles.arrowButton}
                    onClick={showNextSlide}
                    type="button"
                  >
                    <ArrowIcon direction="next" />
                  </button>
                </div>

                <div
                  aria-label="Choose a slide"
                  className={styles.slideIndicators}
                  role="group"
                >
                  {slides.map((slide, index) => (
                    <button
                      aria-label={`Show slide ${index + 1}`}
                      aria-pressed={index === activeIndex}
                      className={`${styles.indicator} ${
                        index === activeIndex ? styles.activeIndicator : ""
                      }`}
                      key={slide.position}
                      onClick={() => goToSlide(index)}
                      type="button"
                    />
                  ))}
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {sidePromotion ? (
          <Link
            aria-label={sidePromotion.altText}
            className={styles.sidePromotion}
            href={sidePromotion.href}
          >
            <Image
              alt={sidePromotion.altText}
              className={styles.image}
              fill
              sizes="(max-width: 700px) calc(100vw - 32px), (max-width: 1328px) 33vw, 420px"
              src={sidePromotion.imageUrl}
            />
          </Link>
        ) : null}
      </div>
    </section>
  );
}
