import React from "react";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { TripBuilderClient } from "@/components/features/TripBuilderClient";
import { isValidLocale } from "@/lib/i18n/config";

interface TripBuilderPageProps {
  params: Promise<{ locale: string }>;
}

export default async function TripBuilderPage({
  params,
}: TripBuilderPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
            {isArabic ? "مصمم الرحلات" : "Bespoke Itinerary"}
          </p>
          <Badge variant="demo">
            {isArabic ? "وضع العرض — Demo" : "Demo Preview"}
          </Badge>
        </div>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic
            ? "صمّم رحلتك المتكاملة في خطوة واحدة"
            : "Build Your Multi-Service Trip"}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-brand-muted md:text-base">
          {isArabic
            ? "اجمع الإقامة، السيارة، والتجارب من مزودين مختلفين في مخطط واحد واحسب التكلفة التقديرية فورًا."
            : "Combine stays, vehicles, and curated experiences across providers in one itinerary with live cost estimates."}
        </p>
      </div>

      <TripBuilderClient locale={locale} />
    </div>
  );
}