import "server-only";

import { connection } from "next/server";
import { getComboDeals } from "@/lib/combo-deals";
import ComboDealsShelf from "./combo-deals-shelf";
import styles from "./combo-deals.module.css";

export function HomepageComboDealsFallback() {
  return (
    <section aria-hidden="true" className={styles.fallbackSection}>
      <div className={styles.fallbackHeader} />
      <div className={styles.fallbackGrid}>
        {Array.from({ length: 4 }, (_, index) => (
          <div className={styles.fallbackCard} key={index}>
            <div className={styles.fallbackImage} />
            <div className={styles.fallbackName} />
            <div className={styles.fallbackItem} />
            <div className={styles.fallbackPrice} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function HomepageComboDeals() {
  await connection();
  const deals = await getComboDeals();

  if (deals.length === 0) {
    return null;
  }

  return <ComboDealsShelf deals={deals} />;
}
