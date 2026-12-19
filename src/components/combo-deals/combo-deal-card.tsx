import Image from "next/image";
import Link from "next/link";
import ComboDealActions from "./combo-deal-actions";
import type { ComboDeal } from "./types";
import styles from "./combo-deal-card.module.css";

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export default function ComboDealCard({ deal }: { deal: ComboDeal }) {
  return (
    <article className={styles.card}>
      <Link
        aria-label={`View ${deal.name} details`}
        className={styles.cardLink}
        href={`/combo-deals/${deal.slug}`}
      >
        <div className={styles.imageFrame}>
          <Image
            alt={deal.name}
            className={styles.image}
            fill
            sizes="(max-width: 700px) 44vw, (max-width: 1000px) 30vw, 23vw"
            src={deal.imageUrl}
            unoptimized
          />
          {deal.savings > 0 && (
            <span className={styles.savingsBadge}>
              Save {formatPrice(deal.savings)}
            </span>
          )}
        </div>
        <div className={styles.content}>
          <h3 className={styles.name}>{deal.name}</h3>
          {deal.description && (
            <p className={styles.description}>{deal.description}</p>
          )}
          <ul aria-label="Items in this combo" className={styles.items}>
            {deal.items.map((item) => (
              <li className={styles.item} key={item.productId}>
                <span>{item.name}</span>
                <span className={styles.quantity}>× {item.quantity}</span>
              </li>
            ))}
          </ul>
          <div className={styles.priceBlock}>
            <span className={styles.priceLabel}>Combo price</span>
            <span className={styles.comboPrice}>
              {formatPrice(deal.comboPrice)}
            </span>
            {deal.savings > 0 && (
              <span className={styles.comparisonPrice}>
                Items total {formatPrice(deal.comparisonTotal)}
              </span>
            )}
          </div>
        </div>
      </Link>
      <ComboDealActions deal={deal} />
    </article>
  );
}
