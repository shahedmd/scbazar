"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import type { ComboDeal } from "@/components/combo-deals/types";
import type { StorefrontProduct } from "@/components/product-details/types";
import { useCommerce } from "@/components/commerce/commerce-provider";
import styles from "./cart-page.module.css";

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function CartItemRow({
  href,
  name,
  imageUrl,
  description,
  price,
  quantity,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  href: string;
  name: string;
  imageUrl: string;
  description: string;
  price: number;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  return (
    <article className={styles.line}>
      <Link
        aria-label={`View ${name} details`}
        className={styles.imageLink}
        href={href}
      >
        <Image
          alt={name}
          className={styles.image}
          fill
          sizes="112px"
          src={imageUrl}
          unoptimized
        />
      </Link>
      <div className={styles.lineInfo}>
        <Link className={styles.lineNameLink} href={href}>
          <h3 className={styles.lineName}>{name}</h3>
        </Link>
        <p className={styles.lineDescription}>{description}</p>
        <p className={styles.unitPrice}>{formatPrice(price)} per item</p>
      </div>
      <div aria-label={`Quantity of ${name}`} className={styles.quantityControl}>
        <button
          aria-label={`Decrease ${name} quantity`}
          disabled={quantity === 1}
          onClick={onDecrease}
          type="button"
        >
          −
        </button>
        <span aria-live="polite">{quantity}</span>
        <button
          aria-label={`Increase ${name} quantity`}
          onClick={onIncrease}
          type="button"
        >
          +
        </button>
      </div>
      <div className={styles.lineTotal}>{formatPrice(price * quantity)}</div>
      <button
        aria-label={`Remove ${name} from cart`}
        className={styles.removeButton}
        onClick={onRemove}
        type="button"
      >
        Remove
      </button>
    </article>
  );
}

function UnavailableCartItem({
  name,
  onRemove,
}: {
  name: string;
  onRemove: () => void;
}) {
  return (
    <section className={styles.unavailableLine}>
      <div>
        <h3 className={styles.lineName}>{name} is no longer available</h3>
        <p className={styles.lineDescription}>
          Remove this item from your cart to continue.
        </p>
      </div>
      <button
        className={styles.removeButton}
        onClick={onRemove}
        type="button"
      >
        Remove
      </button>
    </section>
  );
}

export default function CartPage({
  deals,
  products,
}: {
  deals: ComboDeal[];
  products: StorefrontProduct[];
}) {
  const {
    cartLines,
    isReady,
    productCartLines,
    removeComboFromCart,
    removeProductFromCart,
    setComboQuantity,
    setProductQuantity,
  } = useCommerce();
  const dealsById = useMemo(
    () => new Map(deals.map((deal) => [deal.id, deal])),
    [deals],
  );
  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );
  const subtotal =
    cartLines.reduce((total, line) => {
      const deal = dealsById.get(line.comboDealId);
      return total + (deal ? deal.comboPrice * line.quantity : 0);
    }, 0) +
    productCartLines.reduce((total, line) => {
      const product = productsById.get(line.productId);
      return total + (product ? product.currentPrice * line.quantity : 0);
    }, 0);

  if (!isReady) {
    return (
      <main className={styles.page}>
        <h1 className={styles.heading}>Your cart</h1>
        <p aria-live="polite" className={styles.emptyState}>
          Loading your saved cart...
        </p>
      </main>
    );
  }

  const isEmpty = cartLines.length === 0 && productCartLines.length === 0;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Your selected items</p>
          <h1 className={styles.heading}>Your cart</h1>
        </div>
        <Link className={styles.continueLink} href="/combo-deals">
          Continue shopping
        </Link>
      </header>

      {isEmpty ? (
        <p className={styles.emptyState}>
          Your cart is empty. Explore products and combo deals to get started.
        </p>
      ) : (
        <div className={styles.cartLayout}>
          <div className={styles.lines}>
            {cartLines.length > 0 && (
              <section aria-labelledby="cart-combos-heading">
                <h2 className={styles.sectionHeading} id="cart-combos-heading">
                  Combo packages
                </h2>
                <div className={styles.lineGroup}>
                  {cartLines.map((line) => {
                    const deal = dealsById.get(line.comboDealId);

                    if (!deal) {
                      return (
                        <UnavailableCartItem
                          key={`combo-${line.comboDealId}`}
                          name="Combo"
                          onRemove={() => removeComboFromCart(line.comboDealId)}
                        />
                      );
                    }

                    return (
                      <CartItemRow
                        description={deal.items
                          .map((item) => `${item.name} × ${item.quantity}`)
                          .join(" · ")}
                        href={`/combo-deals/${deal.slug}`}
                        imageUrl={deal.imageUrl}
                        key={`combo-${deal.id}`}
                        name={deal.name}
                        onDecrease={() =>
                          setComboQuantity(deal.id, line.quantity - 1)
                        }
                        onIncrease={() =>
                          setComboQuantity(deal.id, line.quantity + 1)
                        }
                        onRemove={() => removeComboFromCart(deal.id)}
                        price={deal.comboPrice}
                        quantity={line.quantity}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {productCartLines.length > 0 && (
              <section aria-labelledby="cart-products-heading">
                <h2 className={styles.sectionHeading} id="cart-products-heading">
                  Products
                </h2>
                <div className={styles.lineGroup}>
                  {productCartLines.map((line) => {
                    const product = productsById.get(line.productId);

                    if (!product) {
                      return (
                        <UnavailableCartItem
                          key={`product-${line.productId}`}
                          name="Product"
                          onRemove={() =>
                            removeProductFromCart(line.productId)
                          }
                        />
                      );
                    }

                    return (
                      <CartItemRow
                        description={product.name}
                        href={`/product/${product.slug}`}
                        imageUrl={product.imageUrl}
                        key={`product-${product.id}`}
                        name={product.name}
                        onDecrease={() =>
                          setProductQuantity(product.id, line.quantity - 1)
                        }
                        onIncrease={() =>
                          setProductQuantity(product.id, line.quantity + 1)
                        }
                        onRemove={() => removeProductFromCart(product.id)}
                        price={product.currentPrice}
                        quantity={line.quantity}
                      />
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          <aside aria-label="Cart summary" className={styles.summary}>
            <h2 className={styles.summaryHeading}>Order summary</h2>
            <div className={styles.subtotalRow}>
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <p className={styles.summaryNote}>
              Product and combo prices are refreshed from the catalog. Checkout
              and order placement are not available yet.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
