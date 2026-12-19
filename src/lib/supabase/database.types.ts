export type PromotionTargetType = "category" | "product";

type TimestampFields = {
  created_at: string;
  updated_at: string;
};

type PromotionFields = TimestampFields & {
  image_path: string;
  alt_text: string;
  target_type: PromotionTargetType;
  target_slug: string | null;
  target_category_id: string | null;
  target_product_id: string | null;
  is_active: boolean;
};

type CategoryFields = TimestampFields & {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
};

type ProductFields = TimestampFields & {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  price: number;
  offer_price: number | null;
  description: string | null;
  usage: string | null;
  health_benefits: string | null;
  image_path: string | null;
  is_active: boolean;
  is_top_selling: boolean;
  is_premium: boolean;
};

type HomepageProductBannerFields = TimestampFields & {
  position: number;
  image_path: string;
  alt_text: string;
  target_product_id: string;
  is_active: boolean;
};

type ComboDealFields = TimestampFields & {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string;
  combo_price: number;
  sort_order: number;
  is_active: boolean;
};

type ComboDealItemFields = {
  combo_deal_id: string;
  product_id: string;
  quantity: number;
  sort_order: number;
};

type ProductInsert = Omit<
  ProductFields,
  | "id"
  | "created_at"
  | "updated_at"
  | "offer_price"
  | "description"
  | "usage"
  | "health_benefits"
  | "image_path"
  | "is_active"
  | "is_top_selling"
  | "is_premium"
> & {
  id?: string;
  offer_price?: number | null;
  description?: string | null;
  usage?: string | null;
  health_benefits?: string | null;
  image_path?: string | null;
  is_active?: boolean;
  is_top_selling?: boolean;
  is_premium?: boolean;
  created_at?: string;
  updated_at?: string;
};

type PromotionInsert = Omit<
  PromotionFields,
  "created_at" | "updated_at" | "is_active" | "target_slug"
> & {
  target_slug?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
};

type PromotionUpdate = Partial<
  Omit<PromotionFields, "created_at" | "updated_at">
> & {
  updated_at?: string;
};

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: CategoryFields;
        Insert: Omit<
          CategoryFields,
          "id" | "created_at" | "updated_at" | "image_path"
        > & {
          id?: string;
          created_at?: string;
          updated_at?: string;
          image_path?: string | null;
        };
        Update: Partial<CategoryFields>;
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: ProductFields;
        Insert: ProductInsert;
        Update: Partial<ProductFields>;
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      home_slider_slides: {
        Row: PromotionFields & {
          position: number;
        };
        Insert: PromotionInsert & {
          position: number;
        };
        Update: PromotionUpdate & {
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "home_slider_slides_target_category_id_fkey";
            columns: ["target_category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "home_slider_slides_target_product_id_fkey";
            columns: ["target_product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      home_side_promotion: {
        Row: PromotionFields & {
          slot: number;
        };
        Insert: PromotionInsert & {
          slot?: number;
        };
        Update: PromotionUpdate & {
          slot?: number;
        };
        Relationships: [
          {
            foreignKeyName: "home_side_promotion_target_category_id_fkey";
            columns: ["target_category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "home_side_promotion_target_product_id_fkey";
            columns: ["target_product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      home_product_banners: {
        Row: HomepageProductBannerFields;
        Insert: Omit<
          HomepageProductBannerFields,
          "created_at" | "updated_at" | "is_active"
        > & {
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<HomepageProductBannerFields>;
        Relationships: [
          {
            foreignKeyName: "home_product_banners_target_product_id_fkey";
            columns: ["target_product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      combo_deals: {
        Row: ComboDealFields;
        Insert: Omit<ComboDealFields, "id" | "created_at" | "updated_at"> & {
          id?: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ComboDealFields>;
        Relationships: [];
      };
      combo_deal_items: {
        Row: ComboDealItemFields;
        Insert: Omit<ComboDealItemFields, "quantity" | "sort_order"> & {
          quantity?: number;
          sort_order?: number;
        };
        Update: Partial<ComboDealItemFields>;
        Relationships: [
          {
            foreignKeyName: "combo_deal_items_combo_deal_id_fkey";
            columns: ["combo_deal_id"];
            isOneToOne: false;
            referencedRelation: "combo_deals";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "combo_deal_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
