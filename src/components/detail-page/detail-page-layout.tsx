import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { StorefrontProduct } from "@/components/product-details/types";
import RelatedProducts from "./related-products";
import styles from "./detail-page-layout.module.css";

export type DetailBreadcrumb = {
  label: string;
  href?: string;
  isCurrent?: boolean;
};

export default function DetailPageLayout({
  breadcrumbs,
  title,
  imageUrl,
  summary,
  beforePurchase,
  purchasePanel,
  detailsTitle,
  details,
  relatedProducts,
}: {
  breadcrumbs: DetailBreadcrumb[];
  title: string;
  imageUrl: string;
  summary: ReactNode;
  beforePurchase?: ReactNode;
  purchasePanel: ReactNode;
  detailsTitle: string;
  details: ReactNode;
  relatedProducts: StorefrontProduct[];
}) {
  return (
    <main className={styles.page}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
        <ol>
          {breadcrumbs.map((breadcrumb, index) => (
            <li key={`${breadcrumb.label}-${index}`}>
              {index > 0 && (
                <span aria-hidden="true" className={styles.breadcrumbDivider}>
                  ›
                </span>
              )}
              {breadcrumb.href ? (
                <Link href={breadcrumb.href}>{breadcrumb.label}</Link>
              ) : (
                <span
                  aria-current={breadcrumb.isCurrent ? "page" : undefined}
                >
                  {breadcrumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <section aria-labelledby="detail-title" className={styles.hero}>
        <div className={styles.imageFrame}>
          <Image
            alt={title}
            className={styles.image}
            fill
            priority
            sizes="(max-width: 760px) 100vw, 52vw"
            src={imageUrl}
            unoptimized
          />
        </div>

        <div className={styles.summary}>
          <h1 className={styles.title} id="detail-title">
            {title}
          </h1>
          {summary}
          {beforePurchase}
          {purchasePanel}
        </div>
      </section>

      <section aria-labelledby="detail-section-title" className={styles.details}>
        <h2 className={styles.detailsTitle} id="detail-section-title">
          {detailsTitle}
        </h2>
        <div className={styles.detailsContent}>{details}</div>
      </section>
      <RelatedProducts products={relatedProducts} />
    </main>
  );
}
