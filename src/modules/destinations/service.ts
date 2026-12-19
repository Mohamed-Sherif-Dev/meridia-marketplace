import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n/config";

export interface DestinationSummary {
  id: string;
  slug: string;
  countryCode: string;
  name: string;
  tagline: string | null;
  heroImageUrl: string | null;
  isFeatured: boolean;
}

interface DestinationTranslationJoin {
  locale: string;
  name: string;
  tagline: string | null;
}

export async function getActiveDestinations(
  locale: Locale
): Promise<DestinationSummary[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("destinations")
    .select(
      "id, slug, country_code, hero_image_url, is_featured, featured_order, destination_translations(locale, name, tagline)"
    )
    .eq("is_active", true)
    .order("featured_order", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((row) => {
    const translations = (row.destination_translations ??
      []) as DestinationTranslationJoin[];
    const match =
      translations.find((t) => t.locale === locale) ?? translations[0];

    return {
      id: row.id,
      slug: row.slug,
      countryCode: row.country_code,
      name: match?.name ?? row.slug,
      tagline: match?.tagline ?? null,
      heroImageUrl: row.hero_image_url,
      isFeatured: row.is_featured,
    };
  });
}

export async function getLaunchCountries() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("countries")
    .select(
      "code, name_en, name_ar, default_currency, split_payments_supported, tax_rate_percent"
    )
    .eq("is_active", true)
    .order("name_en", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data;
}