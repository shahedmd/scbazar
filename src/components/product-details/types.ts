export type StorefrontProduct = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  imageUrl: string;
  price: number;
  offerPrice: number | null;
  currentPrice: number;
  description: string | null;
  usage: string | null;
  healthBenefits: string | null;
};
