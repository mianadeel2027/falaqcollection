export const PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu and Kashmir",
] as const;

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;
export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "UNPAID",
  "AWAITING_VERIFICATION",
  "PAID",
  "REFUNDED",
  "FAILED",
] as const;

export const PAYMENT_METHODS = ["COD", "BANK_TRANSFER", "EASYPAISA", "JAZZCASH", "ONLINE"] as const;
export type PaymentMethodValue = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_LABELS: Record<PaymentMethodValue, string> = {
  COD: "Cash on Delivery",
  BANK_TRANSFER: "Bank Transfer",
  EASYPAISA: "Easypaisa",
  JAZZCASH: "JazzCash",
  ONLINE: "Online Payment (Card)",
};

export const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  UNPAID: "Unpaid",
  AWAITING_VERIFICATION: "Awaiting verification",
  PAID: "Paid",
  REFUNDED: "Refunded",
  FAILED: "Failed",
};

export const CATEGORY_KIND_LABELS: Record<string, string> = {
  LADIES: "Ladies suits (size + colour)",
  GENTS: "Gents suits (size + colour)",
  BEDDING: "Bedding (dimensions, fabric, pieces, colour)",
  RAZAI: "Razai & comforters (size, filling, thickness)",
  BED_COVER: "Bed covers (dimensions, colour)",
  HOME: "Other home textiles",
};

/** Attribute fields shown in the admin product form per category kind. */
export const KIND_ATTRIBUTES: Record<string, { key: string; label: string }[]> = {
  LADIES: [
    { key: "pieces", label: "Pieces (e.g. 3-piece: shirt, dupatta, trouser)" },
    { key: "stitching", label: "Stitching (Stitched / Unstitched)" },
  ],
  GENTS: [
    { key: "pieces", label: "Pieces (e.g. 2-piece)" },
    { key: "stitching", label: "Stitching (Stitched / Unstitched)" },
  ],
  BEDDING: [
    { key: "dimensions", label: "Dimensions" },
    { key: "pieces", label: "Pieces per set" },
    { key: "threadCount", label: "Thread count" },
  ],
  RAZAI: [
    { key: "filling", label: "Filling / material" },
    { key: "thickness", label: "Thickness / weight" },
    { key: "dimensions", label: "Dimensions" },
  ],
  BED_COVER: [
    { key: "dimensions", label: "Dimensions" },
    { key: "pieces", label: "Pieces" },
  ],
  HOME: [{ key: "dimensions", label: "Dimensions" }],
};

export const ATTRIBUTE_LABELS: Record<string, string> = {
  pieces: "Pieces",
  stitching: "Stitching",
  dimensions: "Dimensions",
  threadCount: "Thread count",
  filling: "Filling",
  thickness: "Thickness",
};

export const PAGE_SIZE = 12;
