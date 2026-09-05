// Single shared list of business tables included in every snapshot backup.
// Ordered parents -> children so restores can replay them in dependency order.
// Backup, restore and verification all read this same constant.
export const BACKUP_TABLES = [
  "brands",
  "categories",
  "collections",
  "article_categories",
  "profiles",
  "user_roles",
  "addresses",
  "products",
  "product_images",
  "product_specifications",
  "price_tiers",
  "collection_products",
  "promotions",
  "promotion_products",
  "promotion_categories",
  "articles",
  "exchange_rates",
  "carts",
  "cart_items",
  "wishlists",
  "wishlist_items",
  "orders",
  "order_items",
  "order_status_history",
  "payments",
  "payment_proofs",
  "order_receipts",
  "receipts",
  "receipt_items",
  "inventory_transactions",
  "ai_knowledge",
  "contact_settings",
  "kbz_pay_settings",
  "seo_settings",
  "admin_settings",
  "settings",
] as const;

export type BackupTableName = (typeof BACKUP_TABLES)[number];

export const BACKUP_VERSION = "1";
