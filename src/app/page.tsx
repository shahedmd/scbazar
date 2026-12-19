import { Suspense } from "react";
import HomepagePromotions, {
  HomepagePromotionsFallback,
} from "@/components/homepage-promotions/homepage-promotions";
import HomepageCategories, {
  HomepageCategoriesFallback,
} from "@/components/homepage-categories/homepage-categories";
import HomepageHotDeals, {
  HomepageHotDealsFallback,
} from "@/components/homepage-hot-deals/homepage-hot-deals";
import HomepageTopSellingProducts, {
  HomepageTopSellingProductsFallback,
} from "@/components/homepage-top-selling-products/homepage-top-selling-products";
import HomepageBenefits from "@/components/homepage-benefits/homepage-benefits";
import HomepageProductBanners, {
  HomepageProductBannersFallback,
} from "@/components/homepage-product-banners/homepage-product-banners";
import HomepageComboDeals, {
  HomepageComboDealsFallback,
} from "@/components/combo-deals/homepage-combo-deals";

export default function Home() {
  return (
    <main aria-label="Home page" className="homePageStage">
      <Suspense fallback={<HomepagePromotionsFallback />}>
        <HomepagePromotions />
      </Suspense>
      <Suspense fallback={<HomepageCategoriesFallback />}>
        <HomepageCategories />
      </Suspense>
      <Suspense fallback={<HomepageTopSellingProductsFallback />}>
        <HomepageTopSellingProducts />
      </Suspense>
      <HomepageBenefits />
      <Suspense fallback={<HomepageHotDealsFallback />}>
        <HomepageHotDeals />
      </Suspense>
      <Suspense fallback={<HomepageProductBannersFallback />}>
        <HomepageProductBanners />
      </Suspense>
      <Suspense fallback={<HomepageComboDealsFallback />}>
        <HomepageComboDeals />
      </Suspense>
    </main>
  );
}
