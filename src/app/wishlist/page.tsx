import { Suspense } from "react";
import { connection } from "next/server";
import WishlistPage from "@/components/wishlist/wishlist-page";
import { getComboDeals } from "@/lib/combo-deals";
import { getActiveStorefrontProducts } from "@/lib/product-details";

async function WishlistContent() {
  await connection();
  const [deals, products] = await Promise.all([
    getComboDeals(),
    getActiveStorefrontProducts(),
  ]);

  return <WishlistPage deals={deals} products={products} />;
}

export default function WishlistRoute() {
  return (
    <Suspense
      fallback={
        <main>
          <p>Loading your wishlist...</p>
        </main>
      }
    >
      <WishlistContent />
    </Suspense>
  );
}
