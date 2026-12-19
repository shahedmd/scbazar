"use client";

import { useState } from "react";
import { useCommerce } from "@/components/commerce/commerce-provider";
import styles from "./detail-purchase-panel.module.css";

const orderPhone = "8801913483915";

function ActionIcon({ name }: { name: "bag" | "whatsapp" | "phone" }) {
  const sharedProps = {
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  if (name === "bag") {
    return (
      <svg {...sharedProps}>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </svg>
    );
  }

  if (name === "whatsapp") {
    return (
      <svg {...sharedProps}>
        <path d="M20 11.6a8 8 0 0 1-11.8 7l-4.2 1.2 1.3-4A8 8 0 1 1 20 11.6Z" />
        <path d="M9 8.5c.3-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.6.7c-.2.2-.2.4-.1.6.4.7 1.1 1.4 1.8 1.8.2.1.4.1.6-.1l.7-.7c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5v.5c0 .3-.1.6-.4.8-.4.4-1.1.6-1.8.5-1.1-.2-2.4-.9-3.6-2.1-1.2-1.2-1.9-2.5-2.1-3.6-.1-.7.1-1.4.4-1.8Z" />
      </svg>
    );
  }

  return (
    <svg {...sharedProps}>
      <path d="M7.5 3.8 10 3.2l2 4.7-2 1.5a15 15 0 0 0 4.6 4.6l1.5-2 4.7 2-.6 2.5a3 3 0 0 1-3 2.3A14.5 14.5 0 0 1 5.2 6.8a3 3 0 0 1 2.3-3Z" />
    </svg>
  );
}

export default function DetailPurchasePanel({
  itemType,
  itemId,
  itemName,
}: {
  itemType: "product" | "combo";
  itemId: string;
  itemName: string;
}) {
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState("");
  const {
    addComboToCart,
    addProductToCart,
    isReady,
    toggleComboWishlist,
    toggleProductWishlist,
    wishlistIds,
    productWishlistIds,
  } = useCommerce();
  const isWishlisted =
    itemType === "combo"
      ? wishlistIds.includes(itemId)
      : productWishlistIds.includes(itemId);
  const message = encodeURIComponent(
    `Hello, I would like to order ${quantity} ${itemName}.`,
  );
  const whatsappUrl = `https://wa.me/${orderPhone}?text=${message}`;

  function addToCart() {
    const added =
      itemType === "combo"
        ? addComboToCart(itemId, quantity)
        : addProductToCart(itemId, quantity);
    setFeedback(
      added
        ? `${quantity} ${itemName} added to your cart.`
        : "Your item could not be saved to the cart.",
    );
  }

  function toggleWishlist() {
    const result =
      itemType === "combo"
        ? toggleComboWishlist(itemId)
        : toggleProductWishlist(itemId);
    setFeedback(
      result === null
        ? "Your wishlist could not be saved."
        : result
          ? `${itemName} added to your wishlist.`
          : `${itemName} removed from your wishlist.`,
    );
  }

  return (
    <div className={styles.panel}>
      <div
        aria-label={`Quantity of ${itemName}`}
        className={styles.quantity}
      >
        <span>Quantity:</span>
        <div className={styles.quantityControl}>
          <button
            aria-label="Decrease quantity"
            disabled={quantity === 1}
            onClick={() => setQuantity((current) => current - 1)}
            type="button"
          >
            −
          </button>
          <span aria-live="polite">{quantity}</span>
          <button
            aria-label="Increase quantity"
            onClick={() => setQuantity((current) => current + 1)}
            type="button"
          >
            +
          </button>
        </div>
      </div>

      <div className={styles.actions}>
        <button
          className={styles.addButton}
          disabled={!isReady}
          onClick={addToCart}
          type="button"
        >
          <ActionIcon name="bag" />
          Add to Cart
        </button>
        <button
          className={styles.buyButton}
          disabled
          title="Checkout will be available in a later step."
          type="button"
        >
          Buy Now
        </button>
        <a
          className={styles.whatsappButton}
          href={whatsappUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          <ActionIcon name="whatsapp" />
          Order on WhatsApp
        </a>
        <a className={styles.callButton} href={`tel:+${orderPhone}`}>
          <ActionIcon name="phone" />
          Call for Order
        </a>
      </div>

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
      <p aria-live="polite" className={styles.feedback} role="status">
        {feedback}
      </p>
      <p className={styles.checkoutNote}>
        Buy Now will be available when checkout is ready.
      </p>
    </div>
  );
}
