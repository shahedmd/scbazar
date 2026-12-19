import { Suspense } from "react";
import { connection } from "next/server";
import ComboDealsPage from "@/components/combo-deals/combo-deals-page";
import styles from "@/components/combo-deals/combo-deals-page.module.css";
import { getComboDeals } from "@/lib/combo-deals";

async function ComboDealsContent() {
  await connection();
  const deals = await getComboDeals();

  return <ComboDealsPage deals={deals} />;
}

function ComboDealsFallback() {
  return (
    <main aria-busy="true" className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>More value in every bundle</p>
          <h1 className={styles.heading}>Loading combo deals...</h1>
        </div>
      </header>
    </main>
  );
}

export default function ComboDealsRoute() {
  return (
    <Suspense fallback={<ComboDealsFallback />}>
      <ComboDealsContent />
    </Suspense>
  );
}
