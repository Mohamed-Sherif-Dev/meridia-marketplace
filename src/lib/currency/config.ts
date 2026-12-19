import type { Locale } from "@/lib/i18n/config";

export const SUPPORTED_CURRENCIES = [
  "USD",
  "EUR",
  "GBP",
  "AED",
  "SAR",
  "EGP",
] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

export const BASE_CURRENCY: CurrencyCode = "USD";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  nameEn: string;
  nameAr: string;
  decimals: number;
}

export const CURRENCY_META: Record<CurrencyCode, CurrencyMeta> = {
  USD: {
    code: "USD",
    symbol: "$",
    nameEn: "US Dollar",
    nameAr: "دولار أمريكي",
    decimals: 2,
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    nameEn: "Euro",
    nameAr: "يورو",
    decimals: 2,
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    nameEn: "British Pound",
    nameAr: "جنيه إسترليني",
    decimals: 2,
  },
  AED: {
    code: "AED",
    symbol: "د.إ",
    nameEn: "UAE Dirham",
    nameAr: "درهم إماراتي",
    decimals: 2,
  },
  SAR: {
    code: "SAR",
    symbol: "ر.س",
    nameEn: "Saudi Riyal",
    nameAr: "ريال سعودي",
    decimals: 2,
  },
  EGP: {
    code: "EGP",
    symbol: "ج.م",
    nameEn: "Egyptian Pound",
    nameAr: "جنيه مصري",
    decimals: 0,
  },
};

/**
 * Fallback reference rates relative to 1 USD for UI display only.
 * Live settlement rates are always fetched and locked server-side at booking time.
 */
export const DEFAULT_EXCHANGE_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.6725,
  SAR: 3.75,
  EGP: 49.5,
};

export function isValidCurrency(value: string): value is CurrencyCode {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value);
}

export function convertCurrencyAmount(
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  ratesFromUsd: Record<CurrencyCode, number> = DEFAULT_EXCHANGE_RATES_FROM_USD
): number {
  if (fromCurrency === toCurrency) {
    return amount;
  }

  const fromRate = ratesFromUsd[fromCurrency];
  const toRate = ratesFromUsd[toCurrency];
  const amountInUsd = amount / fromRate;
  const converted = amountInUsd * toRate;
  const decimals = CURRENCY_META[toCurrency].decimals;

  return Number(converted.toFixed(decimals));
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  locale: Locale = "en"
): string {
  const intlLocale = locale === "ar" ? "ar-EG" : "en-US";
  const decimals = CURRENCY_META[currency].decimals;

  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}