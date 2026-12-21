import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Compass,
  Globe,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { DEMO_PROPERTIES } from "@/modules/hotels/demo-data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";

export const dynamic = "force-dynamic";

interface DestinationDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

interface TranslationRow {
  locale: string;
  name: string;
  tagline: string | null;
}

export default async function DestinationDetailPage({
  params,
}: DestinationDetailPageProps) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const DirectionalArrow = isArabic ? ArrowLeft : ArrowRight;

  const supabase = await createSupabaseServerClient();
  const { data: destination, error } = await supabase
    .from("destinations")
    .select(
      "id, slug, country_code, hero_image_url, destination_translations(locale, name, tagline)"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !destination) {
    return (
      <div className="editorial-container py-20">
        <Card elevated className="mx-auto max-w-xl">
          <CardContent className="space-y-4 p-8">
            <Badge variant="navy">
              {isArabic ? "تشخيص الوجهة" : "Destination Lookup"}
            </Badge>
            <h1 className="font-serif text-2xl font-medium text-brand-navy">
              {isArabic
                ? `تعذّر تحميل الوجهة: ${slug}`
                : `Could not load destination: ${slug}`}
            </h1>
            <p className="rounded-md border border-border-subtle bg-brand-ivory p-3 font-mono text-xs text-brand-ink">
              {error
                ? `Supabase error: ${error.message}`
                : `No active row found in public.destinations with slug = "${slug}"`}
            </p>
            <Link href={`/${locale}/destinations`} className="inline-block">
              <Button variant="primary" size="sm">
                {isArabic ? "العودة إلى الوجهات" : "Back to Destinations"}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const translations = (destination.destination_translations ??
    []) as TranslationRow[];
  const localized =
    translations.find((t) => t.locale === locale) ?? translations[0];

  const name = localized?.name ?? destination.slug;
  const tagline = localized?.tagline ?? "";

  const matchingStays = DEMO_PROPERTIES.filter(
    (p) => p.destinationSlug === destination.slug
  );

  return (
    <div className="bg-brand-ivory">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-brand-navy text-brand-white">
        {destination.hero_image_url ? (
          <img
            src={destination.hero_image_url}
            alt={name}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/55 to-brand-navy/40"
        />

        <div className="editorial-container relative z-10 py-20 md:py-28">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-brand-white/75">
            <Link href={`/${locale}`} className="hover:text-brand-gold">
              {isArabic ? "الرئيسية" : "Home"}
            </Link>
            <span className="mx-2">/</span>
            <Link
              href={`/${locale}/destinations`}
              className="hover:text-brand-gold"
            >
              {isArabic ? "الوجهات" : "Destinations"}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-brand-gold">{name}</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <Badge
              variant="gold"
              className="border-brand-gold/60 bg-brand-navy/60 text-brand-gold"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {destination.country_code} ·{" "}
              {isArabic ? "متصل بقاعدة البيانات" : "Live from Supabase"}
            </Badge>
            <h1 className="font-serif text-4xl font-medium md:text-6xl">
              {name}
            </h1>
            {tagline ? (
              <p className="text-lg text-brand-white/85">{tagline}</p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="editorial-container space-y-14 py-14 md:py-20">
        {tagline ? (
          <section className="max-w-3xl space-y-3">
            <h2 className="font-serif text-2xl font-medium text-brand-navy">
              {isArabic ? `عن ${name}` : `About ${name}`}
            </h2>
            <p className="text-base leading-relaxed text-brand-ink">
              {tagline}
            </p>
          </section>
        ) : null}

        {/* Quick Category Links */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href={`/${locale}/hotels?destination=${encodeURIComponent(destination.slug)}`}
            className="flex items-center justify-between rounded-lg border border-border-subtle bg-brand-white p-5 transition-colors hover:border-brand-gold"
          >
            <span className="inline-flex items-center gap-3 font-medium text-brand-navy">
              <Building2 className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              {isArabic ? `فنادق ${name}` : `Stays in ${name}`}
            </span>
            <DirectionalArrow className="h-4 w-4 text-brand-gold" aria-hidden="true" />
          </Link>

          <Link
            href={`/${locale}/experiences`}
            className="flex items-center justify-between rounded-lg border border-border-subtle bg-brand-white p-5 transition-colors hover:border-brand-gold"
          >
            <span className="inline-flex items-center gap-3 font-medium text-brand-navy">
              <Compass className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              {isArabic ? "الرحلات والتجارب" : "Tours & Experiences"}
            </span>
            <DirectionalArrow className="h-4 w-4 text-brand-gold" aria-hidden="true" />
          </Link>

          <Link
            href={`/${locale}/trip-builder`}
            className="flex items-center justify-between rounded-lg border border-brand-gold bg-brand-navy p-5 text-brand-white transition-colors hover:bg-brand-navy/90"
          >
            <span className="font-medium">
              {isArabic ? `صمّم رحلتك إلى ${name}` : `Build ${name} Trip`}
            </span>
            <DirectionalArrow className="h-4 w-4 text-brand-gold" aria-hidden="true" />
          </Link>
        </section>

        {/* Matching Stays */}
        {matchingStays.length > 0 ? (
          <section className="space-y-6">
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif text-2xl font-medium text-brand-navy">
                {isArabic ? "إقامات مختارة" : "Featured Stays"}
              </h2>
              <Badge variant="demo">Demo Data</Badge>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {matchingStays.map((stay) => (
                <Card key={stay.id} interactive className="overflow-hidden">
                  <div className="h-52 w-full overflow-hidden bg-brand-navy">
                    <img
                      src={stay.imageUrl}
                      alt={stay.name[locale]}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <CardContent className="space-y-3 p-6">
                    <p className="inline-flex items-center gap-1 text-xs text-brand-muted">
                      <MapPin className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                      {stay.location[locale]}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-brand-navy">
                      {stay.name[locale]}
                    </h3>
                    <div className="flex items-center justify-between border-t border-border-subtle pt-4">
                      <span className="font-semibold tabular-nums text-brand-navy">
                        {formatCurrency(stay.startingRateUsd, "USD", locale)}
                        <span className="ms-1 text-xs font-normal text-brand-muted">
                          {isArabic ? "/ ليلة" : "/ night"}
                        </span>
                      </span>
                      <Link href={`/${locale}/hotels/${stay.slug}`}>
                        <Button variant="primary" size="sm">
                          {isArabic ? "التفاصيل" : "View"}
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}