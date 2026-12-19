import "server-only";

import { connection } from "next/server";
import { getHomepagePromotions } from "@/lib/homepage-promotions";
import HomepagePromotionsCarousel from "./homepage-promotions-carousel";
import styles from "./homepage-promotions.module.css";

export function HomepagePromotionsFallback() {
  return (
    <div aria-hidden="true" className={styles.skeletonGrid}>
      <div className={styles.skeletonSlide} />
      <div className={styles.skeletonSide} />
    </div>
  );
}

export default async function HomepagePromotions() {
  await connection();
  const { slides, sidePromotion } = await getHomepagePromotions();

  if (slides.length === 0 && !sidePromotion) {
    return null;
  }

  return (
    <HomepagePromotionsCarousel
      sidePromotion={sidePromotion}
      slides={slides}
    />
  );
}
