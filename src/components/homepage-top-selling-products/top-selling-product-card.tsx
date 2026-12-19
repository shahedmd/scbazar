import Image from "next/image";
import Link from "next/link";
import type { TopSellingProduct } from "./types";
import styles from "./top-selling-product-shelf.module.css";

export type TopSellingProductCardVariant =
  | "standard"
  | "featured"
  | "compact";

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function CartIcon() {
  return (
    <svg aria-hidden="true" className={styles.actionIcon} fill="none" viewBox="0 0 24 24">
      <path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.5L21.5 8H6" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </svg>
  );
}

function WishlistIcon() {
  return (
    <svg aria-hidden="true" className={styles.actionIcon} fill="none" viewBox="0 0 24 24">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </svg>
  );
}

function CompareIcon() {
  return (
    <svg aria-hidden="true" className={styles.actionIcon} fill="none" viewBox="0 0 24 24">
      <path d="M12 3v18M6 7h12M6 7l-3 6h6L6 7Zm12 0-3 6h6l-3-6ZM8 21h8" />
    </svg>
  );
}

export default function TopSellingProductCard({
  product,
  variant = "standard",
  showTopSellerBadge = true,
  imageSizes = "(max-width: 600px) 46vw, (max-width: 900px) 30vw, (max-width: 1300px) 22vw, 280px",
}: {
  product: TopSellingProduct;
  variant?: TopSellingProductCardVariant;
  showTopSellerBadge?: boolean;
  imageSizes?: string;
}) {
  const currentPrice =
    product.offerPrice !== null && product.offerPrice < product.price
      ? product.offerPrice
      : product.price;
  const hasOffer = currentPrice < product.price;
  const cardClassName =
    variant === "standard"
      ? styles.card
      : `${styles.card} ${styles[`${variant}Card`]}`;

  return (
    <article className={cardClassName}>
      {(showTopSellerBadge || hasOffer) && (
        <div className={styles.badgeGroup}>
          {showTopSellerBadge && (
            <span className={styles.topSellerBadge}>Top Seller</span>
          )}
          {hasOffer && <span className={styles.offerBadge}>Offer</span>}
        </div>
      )}
      <Link
        aria-label={`View ${product.name}`}
        className={styles.productLink}
        href={`/product/${product.slug}`}
      >
        <span className={styles.imageFrame}>
          <Image
            alt={product.name}
            className={styles.image}
            fill
            sizes={imageSizes}
            src={product.imageUrl}
          />
        </span>
      </Link>
      <div className={styles.productInfo}>
        <Link
          className={styles.productNameLink}
          href={`/product/${product.slug}`}
        >
          <span className={styles.productName}>{product.name}</span>
        </Link>
        <div aria-label="Price" className={styles.priceRow}>
          <span className={styles.currentPrice}>{formatPrice(currentPrice)}</span>
          {hasOffer && (
            <span className={styles.originalPrice}>
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        <div
          aria-label={`Actions for ${product.name}`}
          className={styles.cardActions}
          role="group"
        >
          <button
            className={styles.primaryAction}
            disabled
            title="Available in a later update"
            type="button"
          >
            <CartIcon />
            <span>Add to Cart</span>
          </button>
          <div className={styles.secondaryActions}>
            <button
              className={styles.secondaryAction}
              disabled
              title="Available in a later update"
              type="button"
            >
              <WishlistIcon />
              <span> Wishlist</span>
            </button>
            <button
              className={styles.secondaryAction}
              disabled
              title="Available in a later update"
              type="button"
            >
              <CompareIcon />
              <span>Compare</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
