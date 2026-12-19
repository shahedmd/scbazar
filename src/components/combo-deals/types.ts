export type ComboDealItem = {
  productId: string;
  name: string;
  categoryId: string;
  quantity: number;
  unitPrice: number;
  imageUrl: string | null;
};

export type ComboDeal = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string;
  comboPrice: number;
  comparisonTotal: number;
  savings: number;
  items: ComboDealItem[];
};
