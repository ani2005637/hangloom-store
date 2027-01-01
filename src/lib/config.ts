export const CURRENCY = "INR" as const;
export const CURRENCY_LOCALE = "en-IN" as const;
export const FREE_SHIPPING_THRESHOLD_INR = 4999;

export const COLLECTION_LABEL = "COLLECTION 01" as const;
export const HERO_WORDMARK = "NEW DROP" as const;
export const PLACEHOLDER_NOTE = "Prices & measurements are placeholders" as const;

export const TICKER_ITEMS = [
  "NEW DROP",
  "COLLECTION 01",
  "HOVER TO SHOP",
  "12 PIECES PER SECTION",
  "FREE SHIPPING OVER ₹4,999",
  "INR · PLACEHOLDER PRICING",
] as const;

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
}
