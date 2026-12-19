"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ProductSearchBox from "./product-search-box";
import styles from "./site-header.module.css";

const primaryLinks = [
  { label: "Home", href: "/", current: true },
  { label: "Hot Deals", href: "/offers", sale: true },
  { label: "Combo Package", href: "/combo-deals" },
  { label: "Top Selling Product", href: "/top-selling" },
  { label: "Contact", href: "/contact" },
];

const serviceLinks = [
  { label: "Get Support", href: "/support", icon: "support" as const },
];

type IconName =
  | "bag"
  | "close"
  | "grid"
  | "heart"
  | "menu"
  | "support";

function Icon({ name }: { name: IconName }) {
  const sharedProps = {
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "bag":
      return (
        <svg {...sharedProps}>
          <path d="M5 8h14l1 13H4L5 8Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        </svg>
      );
    case "close":
      return (
        <svg {...sharedProps}>
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      );
    case "grid":
      return (
        <svg {...sharedProps}>
          <rect x="4" y="4" width="6" height="6" rx="1" />
          <rect x="14" y="4" width="6" height="6" rx="1" />
          <rect x="4" y="14" width="6" height="6" rx="1" />
          <rect x="14" y="14" width="6" height="6" rx="1" />
        </svg>
      );
    case "heart":
      return (
        <svg {...sharedProps}>
          <path d="M20.8 8.7c0 5.2-8.8 10.1-8.8 10.1S3.2 13.9 3.2 8.7A4.2 4.2 0 0 1 11 6.4l1 1 1-1a4.2 4.2 0 0 1 7.8 2.3Z" />
        </svg>
      );
    case "menu":
      return (
        <svg {...sharedProps}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      );
    case "support":
      return (
        <svg {...sharedProps}>
          <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
          <path d="M4 13h3v6H6a2 2 0 0 1-2-2v-4ZM20 13h-3v6h1a2 2 0 0 0 2-2v-4Z" />
          <path d="M17 19a5 5 0 0 1-5 2" />
        </svg>
      );
  }
}

function BrandLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      aria-label="SC Bazar home"
      className={styles.brand}
      href="/"
      onClick={onClick}
    >
      <Image
        alt="SC Bazar — Smart Community Bazar"
        className={styles.brandImage}
        height={80}
        priority
        src="/brand/sc-bazar-navbar.webp"
        width={218}
      />
    </Link>
  );
}

export default function SiteHeader() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDrawerOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab") {
        const focusableElements =
          drawerRef.current?.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled])',
          );
        const firstElement = focusableElements?.[0];
        const lastElement = focusableElements?.[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    };

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen]);

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <div className={styles.headerInner}>
          <button
            aria-controls="mobile-navigation"
            aria-expanded={isDrawerOpen}
            aria-label={isDrawerOpen ? "Close navigation menu" : "Open navigation menu"}
            className={styles.menuButton}
            onClick={() => setIsDrawerOpen(true)}
            ref={menuButtonRef}
            type="button"
          >
            <Icon name="menu" />
          </button>

          <BrandLogo />
          <ProductSearchBox className={styles.searchBox} />

          <div className={styles.actions}>
            <Link
              aria-label="Wishlist"
              className={styles.iconLink}
              href="/wishlist"
            >
              <Icon name="heart" />
            </Link>
            <Link aria-label="Shopping cart" className={styles.iconLink} href="/cart">
              <Icon name="bag" />
            </Link>
            <Link className={styles.signUpButton} href="/account">
              Sign Up
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.desktopNavigation}>
        <div className={`${styles.headerInner} ${styles.navigationInner}`}>
          <Link className={styles.categoryLink} href="/categories">
            <Icon name="grid" />
            <span>Browse Categories</span>
          </Link>

          <nav aria-label="Main navigation" className={styles.primaryLinks}>
            {primaryLinks.map((link) => (
              <Link
                aria-current={link.current ? "page" : undefined}
                className={link.sale ? styles.saleLink : styles.navLink}
                href={link.href}
                key={link.label}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Customer services" className={styles.serviceLinks}>
            {serviceLinks.map((link) => (
              <Link className={styles.serviceLink} href={link.href} key={link.label}>
                <Icon name={link.icon} />
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {isDrawerOpen && (
        <div className={styles.mobileNavigation}>
          <button
            aria-label="Close navigation menu"
            className={styles.backdrop}
            onClick={closeDrawer}
            type="button"
          />
          <aside
            aria-label="Mobile navigation"
            aria-modal="true"
            className={styles.drawer}
            id="mobile-navigation"
            ref={drawerRef}
            role="dialog"
          >
            <div className={styles.drawerHeader}>
              <BrandLogo onClick={closeDrawer} />
              <button
                aria-label="Close navigation menu"
                className={styles.closeButton}
                onClick={closeDrawer}
                ref={closeButtonRef}
                type="button"
              >
                <Icon name="close" />
              </button>
            </div>

            <Link
              className={styles.drawerCategoryLink}
              href="/categories"
              onClick={closeDrawer}
            >
              <Icon name="grid" />
              <span>Browse Categories</span>
            </Link>

            <nav aria-label="Mobile main navigation" className={styles.drawerLinks}>
              {primaryLinks.map((link) => (
                <Link
                  aria-current={link.current ? "page" : undefined}
                  className={link.sale ? styles.drawerSaleLink : styles.drawerLink}
                  href={link.href}
                  key={link.label}
                  onClick={closeDrawer}
                >
                  {link.label}
                  {link.sale && <span className={styles.saleDot} />}
                </Link>
              ))}
            </nav>

            <nav aria-label="Mobile customer services" className={styles.drawerServices}>
              {serviceLinks.map((link) => (
                <Link
                  className={styles.drawerServiceLink}
                  href={link.href}
                  key={link.label}
                  onClick={closeDrawer}
                >
                  <Icon name={link.icon} />
                  <span>{link.label}</span>
                </Link>
              ))}
              <Link
                className={styles.drawerServiceLink}
                href="/wishlist"
                onClick={closeDrawer}
              >
                <Icon name="heart" />
                <span>Wishlist</span>
              </Link>
              <Link
                className={styles.drawerServiceLink}
                href="/account"
                onClick={closeDrawer}
              >
                <Icon name="bag" />
                <span>Sign Up</span>
              </Link>
            </nav>
          </aside>
        </div>
      )}
    </header>
  );
}
