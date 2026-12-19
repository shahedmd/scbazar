import "server-only";

import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getHomepageProductBanners } from "@/lib/homepage-product-banners";
import styles from "./homepage-product-banners.module.css";

export function HomepageProductBannersFallback() {
  return (
    <div aria-hidden="true" className={styles.section}>
      <div className={styles.grid}>
        <div className={styles.skeletonBanner} />
        <div className={styles.skeletonBanner} />
      </div>
    </div>
  );
}

export default async function HomepageProductBanners() {
  await connection();
  const banners = await getHomepageProductBanners();

  if (banners.length === 0) {
    return null;
  }

  return (
    <section aria-label="Product promotions" className={styles.section}>
      <div className={styles.grid}>
        {banners.map((banner) => (
          <Link
            aria-label={banner.altText}
            className={styles.banner}
            href={banner.href}
            key={banner.position}
          >
            <Image
              alt={banner.altText}
              className={styles.image}
              fill
              loading="lazy"
              sizes="(max-width: 700px) calc(100vw - 32px), (max-width: 1488px) 50vw, 720px"
              src={banner.imageUrl}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
