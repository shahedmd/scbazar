import Image from "next/image";
import DetailPageLayout from "@/components/detail-page/detail-page-layout";
import DetailPurchasePanel from "@/components/detail-page/detail-purchase-panel";
import type { ComboDeal } from "@/components/combo-deals/types";
import type { StorefrontProduct } from "@/components/product-details/types";
import styles from "./combo-detail-page.module.css";

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export default function ComboDetailPage({
  deal,
  relatedProducts,
}: {
  deal: ComboDeal;
  relatedProducts: StorefrontProduct[];
}) {
  return (
    <DetailPageLayout
      beforePurchase={
        <section
          aria-labelledby="combo-includes-heading"
          className={styles.contents}
        >
          <header className={styles.contentsHeader}>
            <h2 className={styles.contentsTitle} id="combo-includes-heading">
              What&apos;s inside this combo
            </h2>
            <span className={styles.itemCount}>
              {deal.items.length} {deal.items.length === 1 ? "item" : "items"}
            </span>
          </header>
          <ul className={styles.itemList}>
            {deal.items.map((item) => (
              <li className={styles.item} key={item.productId}>
                <span className={styles.itemImage}>
                  {item.imageUrl ? (
                    <Image
                      alt=""
                      fill
                      sizes="52px"
                      src={item.imageUrl}
                      unoptimized
                    />
                  ) : (
                    <span aria-hidden="true" className={styles.itemInitial}>
                      {item.name.charAt(0)}
                    </span>
                  )}
                </span>
                <span className={styles.itemName}>{item.name}</span>
                <span className={styles.itemQuantity}>× {item.quantity}</span>
                <span className={styles.itemTotal}>
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      }
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Combo deals", href: "/combo-deals" },
        { label: deal.name, isCurrent: true },
      ]}
      details={
        <>
          {deal.description && <p>{deal.description}</p>}
          <h3>Package contents</h3>
          <ul>
            {deal.items.map((item) => (
              <li key={item.productId}>
                {item.name} × {item.quantity}
              </li>
            ))}
          </ul>
          <p>
            Package price: <strong>{formatPrice(deal.comboPrice)}</strong>
            {deal.savings > 0 && (
              <>
                {" "}
                — save <strong>{formatPrice(deal.savings)}</strong> compared
                with buying each item separately.
              </>
            )}
          </p>
        </>
      }
      detailsTitle="Combo Details"
      imageUrl={deal.imageUrl}
      relatedProducts={relatedProducts}
      purchasePanel={
        <DetailPurchasePanel
          itemId={deal.id}
          itemName={deal.name}
          itemType="combo"
        />
      }
      summary={
        <div className={styles.priceBlock}>
          <span className={styles.priceLabel}>Combo price</span>
          <span className={styles.price}>{formatPrice(deal.comboPrice)}</span>
          {deal.savings > 0 && (
            <span className={styles.savings}>
              Save {formatPrice(deal.savings)}{" "}
              <span className={styles.comparison}>
                (items total {formatPrice(deal.comparisonTotal)})
              </span>
            </span>
          )}
        </div>
      }
      title={deal.name}
    />
  );
}
