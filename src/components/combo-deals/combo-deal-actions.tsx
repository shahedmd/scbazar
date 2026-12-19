"use client";

import { useState } from "react";
import type { ComboDeal } from "./types";
import { useCommerce } from "@/components/commerce/commerce-provider";
import styles from "./combo-deal-actions.module.css";

export default function ComboDealActions({
  deal,
  variant = "card",
}: {
  deal: Pick<ComboDeal, "id" | "name">;
  variant?: "card" | "detail";
}) {
  const {
    addComboToCart,
    isReady,
    toggleComboWishlist,
    wishlistIds,
  } = useCommerce();
  const [feedback, setFeedback] = useState("");
  const isWishlisted = wishlistIds.includes(deal.id);

  function addToCart() {
    setFeedback(
      addComboToCart(deal.id)
        ? `${deal.name} added to your cart.`
        : "Your combo could not be saved to the cart.",
    );
  }

  function toggleWishlist() {
    const added = toggleComboWishlist(deal.id);
    setFeedback(
      added === null
        ? "Your combo wishlist could not be saved."
        : added
          ? `${deal.name} added to your wishlist.`
          : `${deal.name} removed from your wishlist.`,
    );
  }

  return (
    <div
      className={`${styles.actions} ${variant === "detail" ? styles.detail : ""}`}
    >
      <button
        className={styles.addButton}
        disabled={!isReady}
        onClick={addToCart}
        type="button"
      >
        Add to Cart
      </button>
      <button
        aria-pressed={isWishlisted}
        className={
          isWishlisted
            ? `${styles.wishlistButton} ${styles.wishlisted}`
            : styles.wishlistButton
        }
        disabled={!isReady}
        onClick={toggleWishlist}
        type="button"
      >
        Wishlist
      </button>
      <span aria-live="polite" className={styles.feedback} role="status">
        {feedback}
      </span>
    </div>
  );
}
