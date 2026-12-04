import type { Database } from "@/integrations/supabase/types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductImageRow = Database["public"]["Tables"]["product_images"]["Row"];
type BrandRow = Database["public"]["Tables"]["brands"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];

export type CatalogProductImage = Omit<
  Pick<ProductImageRow, "id" | "url" | "alt_text" | "display_order" | "sort_order">,
  "display_order"
> & {
  display_order?: number | null;
};

export type CatalogProduct = Pick<
  ProductRow,
  | "id"
  | "slug"
  | "name"
  | "base_price_usd"
  | "retail_price_usd"
  | "wholesale_price_usd"
  | "final_price_mmk"
  | "bottle_price_sgd"
  | "stock_quantity"
  | "is_new_arrival"
  | "featured"
  | "origin"
  | "abv"
  | "volume_ml"
  | "size"
> & {
  brand?: Pick<BrandRow, "name" | "slug"> | null;
  images?: CatalogProductImage[] | null;
};

export type CatalogCategory = Pick<CategoryRow, "id" | "name">;
export type CatalogBrand = Pick<BrandRow, "id" | "name">;

export interface CatalogFilterState {
  searchTerm?: string | undefined;
  brandId?: string | undefined;
  categoryId?: string | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  isFeatured?: boolean | undefined;
  isNewArrival?: boolean | undefined;
  availability?: "all" | "in_stock" | "out_of_stock" | undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isOptionalNumber(value: unknown): boolean {
  return value === undefined || value === null || typeof value === "number";
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || value === null || typeof value === "string";
}

function isOptionalBoolean(value: unknown): boolean {
  return value === undefined || value === null || typeof value === "boolean";
}

export function isCatalogProductImage(value: unknown): value is CatalogProductImage {
  return (
    isRecord(value) &&
    typeof value["id"] === "string" &&
    typeof value["url"] === "string" &&
    isOptionalString(value["alt_text"]) &&
    isOptionalNumber(value["display_order"]) &&
    isOptionalNumber(value["sort_order"])
  );
}

export function isCatalogProduct(value: unknown): value is CatalogProduct {
  if (
    !isRecord(value) ||
    typeof value["id"] !== "string" ||
    typeof value["slug"] !== "string" ||
    typeof value["name"] !== "string" ||
    typeof value["base_price_usd"] !== "number" ||
    !isOptionalNumber(value["retail_price_usd"]) ||
    !isOptionalNumber(value["wholesale_price_usd"]) ||
    !isOptionalNumber(value["final_price_mmk"]) ||
    !isOptionalNumber(value["bottle_price_sgd"]) ||
    !isOptionalNumber(value["stock_quantity"]) ||
    !isOptionalBoolean(value["is_new_arrival"]) ||
    !isOptionalBoolean(value["featured"]) ||
    !isOptionalString(value["origin"]) ||
    !isOptionalNumber(value["abv"]) ||
    !isOptionalNumber(value["volume_ml"]) ||
    !isOptionalString(value["size"])
  ) {
    return false;
  }

  if (
    value["brand"] !== undefined &&
    value["brand"] !== null &&
    (!isRecord(value["brand"]) ||
      typeof value["brand"]["name"] !== "string" ||
      typeof value["brand"]["slug"] !== "string")
  ) {
    return false;
  }

  return (
    value["images"] === undefined ||
    value["images"] === null ||
    (Array.isArray(value["images"]) && value["images"].every(isCatalogProductImage))
  );
}
