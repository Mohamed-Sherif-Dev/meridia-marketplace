export const SUPPORTED_LOCALES = ["ar", "en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];
export type Direction = "rtl" | "ltr";

export const DEFAULT_LOCALE: Locale = "ar";

export const LOCALE_META: Record<
  Locale,
  { label: string; nativeName: string; dir: Direction; htmlLang: string }
> = {
  ar: {
    label: "Arabic",
    nativeName: "العربية",
    dir: "rtl",
    htmlLang: "ar",
  },
  en: {
    label: "English",
    nativeName: "English",
    dir: "ltr",
    htmlLang: "en",
  },
};

export function isValidLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): Direction {
  return LOCALE_META[locale].dir;
}