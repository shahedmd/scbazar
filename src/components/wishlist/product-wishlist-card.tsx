"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCommerce } from "@/components/commerce/commerce-provider";
import type { StorefrontProduct } from "@/components/product-details/types";
import styles from "./product-wishlist-card.module.css";

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export default function ProductWishlistCard({
  product,
}: {
  product: StorefrontProduct;
}) {
  const { addProductToCart, isReady, toggleProductWishlist } = useCommerce();
  const [feedback, setFeedback] = useState("");

  function addToCart() {
    setFeedback(
      addProductToCart(product.id)
        ? `${product.name} added to your cart.`
        : "Your product could not be saved to the cart.",
    );
  }

  function removeFromWishlist() {
    const removed = toggleProductWishlist(product.id);
    setFeedback(
      removed === null
        ? "Your wishlist could not be saved."
        : "Removed from your wishlist.",
    );
  }

  return (
    <article className={styles.card}>
      <Link
        aria-label={`View ${product.name} details`}
        className={styles.productLink}
        href={`/product/${product.slug}`}
      >
        <span className={styles.imageFrame}>
          <Image
            alt={product.name}
            className={styles.image}
            fill
            sizes="(max-width: 700px) 44vw, 23vw"
            src={product.imageUrl}
            unoptimized
          />
        </span>
        <span className={styles.name}>{product.name}</span>
      </Link>
      <span className={styles.price}>{formatPrice(product.currentPrice)}</span>
      <div className={styles.actions}>
        <button
          className={styles.addButton}
          disabled={!isReady}
          onClick={addToCart}
          type="button"
        >
          Add to Cart
        </button>
        <button
          aria-pressed="true"
          className={styles.wishlistButton}
          disabled={!isReady}
          onClick={removeFromWishlist}
          type="button"
        >
          Wishlist
        </button>
      </div>
      <span aria-live="polite" className={styles.feedback} role="status">
        {feedback}
      </span>
    </article>
  );
}
