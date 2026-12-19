import { Suspense } from "react";
import { connection } from "next/server";
import CartPage from "@/components/cart/cart-page";
import { getComboDeals } from "@/lib/combo-deals";
import { getActiveStorefrontProducts } from "@/lib/product-details";

async function CartContent() {
  await connection();
  const [deals, products] = await Promise.all([
    getComboDeals(),
    getActiveStorefrontProducts(),
  ]);

  return <CartPage deals={deals} products={products} />;
}

export default function CartRoute() {
  return (
    <Suspense
      fallback={
        <main>
          <p>Loading your cart...</p>
        </main>
      }
    >
      <CartContent />
    </Suspense>
  );
}
