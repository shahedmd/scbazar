import DetailPageLayout from "@/components/detail-page/detail-page-layout";
import DetailPurchasePanel from "@/components/detail-page/detail-purchase-panel";
import type { StorefrontProduct } from "./types";
import styles from "./product-detail-page.module.css";

function formatPrice(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function paragraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function benefitItems(text: string) {
  return text
    .split(/\r?\n|\s*\*\s*/)
    .map((item) => item.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}

export default function ProductDetailPage({
  product,
  relatedProducts,
}: {
  product: StorefrontProduct;
  relatedProducts: StorefrontProduct[];
}) {
  const hasOffer = product.currentPrice < product.price;
  const description =
    product.description &&
    !/\[(?:Product Name|item\/ingredient)\]/i.test(product.description)
      ? product.description
      : null;
  const usage =
    product.usage &&
    !/\[(?:Product Name|item\/ingredient)\]/i.test(product.usage)
      ? product.usage
      : null;
  const healthBenefits =
    product.healthBenefits &&
    !/\[(?:Product Name|item\/ingredient)\]/i.test(product.healthBenefits)
      ? product.healthBenefits
      : null;
  const benefitList = healthBenefits ? benefitItems(healthBenefits) : [];
  const usageList = usage ? benefitItems(usage) : [];
  const usageIsList = Boolean(usage && /[*\r\n]/.test(usage));

  return (
    <DetailPageLayout
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Products" },
        { label: product.name, isCurrent: true },
      ]}
      details={
        <>
          {description &&
            paragraphs(description).map((paragraph, index) => (
              <p key={`description-${index}`}>{paragraph}</p>
            ))}
          {usage && (
            <>
              <h3>How to Use</h3>
              {usageIsList ? (
                <ul>
                  {usageList.map((item, index) => (
                    <li key={`usage-${index}`}>{item}</li>
                  ))}
                </ul>
              ) : (
                paragraphs(usage).map((paragraph, index) => (
                  <p key={`usage-${index}`}>{paragraph}</p>
                ))
              )}
            </>
          )}
          {benefitList.length > 0 && (
            <>
              <h3>Benefits</h3>
              <ul>
                {benefitList.map((benefit, index) => (
                  <li key={`${benefit}-${index}`}>{benefit}</li>
                ))}
              </ul>
            </>
          )}
          {!description && !usage && benefitList.length === 0 && (
            <p>Product information will be added soon.</p>
          )}
        </>
      }
      detailsTitle="Product Details"
      imageUrl={product.imageUrl}
      relatedProducts={relatedProducts}
      purchasePanel={
        <DetailPurchasePanel
          itemId={product.id}
          itemName={product.name}
          itemType="product"
        />
      }
      summary={
        <div className={styles.priceBlock}>
          <span className={styles.price}>{formatPrice(product.currentPrice)}</span>
          {hasOffer && (
            <span className={styles.originalPrice}>
              {formatPrice(product.price)}
            </span>
          )}
        </div>
      }
      title={product.name}
    />
  );
}
