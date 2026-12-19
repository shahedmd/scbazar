"use client";

import Link from "next/link";
import { useMemo } from "react";
import ComboDealCard from "@/components/combo-deals/combo-deal-card";
import type { ComboDeal } from "@/components/combo-deals/types";
import { useCommerce } from "@/components/commerce/commerce-provider";
import type { StorefrontProduct } from "@/components/product-details/types";
import ProductWishlistCard from "./product-wishlist-card";
import styles from "./wishlist-page.module.css";

export default function WishlistPage({
  deals,
  products,
}: {
  deals: ComboDeal[];
  products: StorefrontProduct[];
}) {
  const {
    isReady,
    productWishlistIds,
    removeComboFromWishlist,
    removeProductFromWishlist,
    wishlistIds,
  } = useCommerce();
  const dealsById = useMemo(
    () => new Map(deals.map((deal) => [deal.id, deal])),
    [deals],
  );
  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );
  const savedDeals = wishlistIds.flatMap((id) => {
    const deal = dealsById.get(id);
    return deal ? [deal] : [];
  });
  const savedProducts = productWishlistIds.flatMap((id) => {
    const product = productsById.get(id);
    return product ? [product] : [];
  });
  const unavailableCombos = wishlistIds.filter((id) => !dealsById.has(id));
  const unavailableProducts = productWishlistIds.filter(
    (id) => !productsById.has(id),
  );
  const hasSavedItems = savedDeals.length > 0 || savedProducts.length > 0;
  const hasUnavailableItems =
    unavailableCombos.length > 0 || unavailableProducts.length > 0;

  if (!isReady) {
    return (
      <main className={styles.page}>
        <h1 className={styles.heading}>Your wishlist</h1>
        <p aria-live="polite" className={styles.emptyState}>
          Loading your saved wishlist...
        </p>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Your saved items</p>
          <h1 className={styles.heading}>Your wishlist</h1>
        </div>
        <Link className={styles.continueLink} href="/combo-deals">
          Browse combo deals
        </Link>
      </header>

      {!hasSavedItems && !hasUnavailableItems ? (
        <p className={styles.emptyState}>
          Your wishlist is empty. Save a product or combo deal to find it here.
        </p>
      ) : (
        <>
          {savedProducts.length > 0 && (
            <section aria-labelledby="wishlist-products-heading">
              <h2 className={styles.sectionHeading} id="wishlist-products-heading">
                Products
              </h2>
              <div className={styles.dealGrid}>
                {savedProducts.map((product) => (
                  <ProductWishlistCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {savedDeals.length > 0 && (
            <section
              aria-labelledby="wishlist-combos-heading"
              className={styles.section}
            >
              <h2 className={styles.sectionHeading} id="wishlist-combos-heading">
                Combo deals
              </h2>
              <div className={styles.dealGrid}>
                {savedDeals.map((deal) => (
                  <ComboDealCard deal={deal} key={deal.id} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {hasUnavailableItems && (
        <section aria-labelledby="unavailable-heading" className={styles.unavailable}>
          <h2 className={styles.unavailableHeading} id="unavailable-heading">
            Unavailable saved items
          </h2>
          <p>
            {unavailableCombos.length + unavailableProducts.length} saved{" "}
            {unavailableCombos.length + unavailableProducts.length === 1
              ? "item is"
              : "items are"}{" "}
            no longer available.
          </p>
          <div className={styles.unavailableActions}>
            {unavailableCombos.map((id) => (
              <button
                className={styles.removeButton}
                key={`combo-${id}`}
                onClick={() => removeComboFromWishlist(id)}
                type="button"
              >
                Remove unavailable combo
              </button>
            ))}
            {unavailableProducts.map((id) => (
              <button
                className={styles.removeButton}
                key={`product-${id}`}
                onClick={() => removeProductFromWishlist(id)}
                type="button"
              >
                Remove unavailable product
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
