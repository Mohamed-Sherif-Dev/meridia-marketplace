import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/FeedbackStates";
import { DEMO_PROPERTIES } from "@/modules/hotels/demo-data";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";

interface HotelsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    destination?: string;
    category?: string;
  }>;
}

export default async function HotelsPage({
  params,
  searchParams,
}: HotelsPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const resolvedSearch = await searchParams;
  const destinationQuery = resolvedSearch.destination?.trim().toLowerCase() ?? "";
  const categoryFilter = resolvedSearch.category?.trim() ?? "";

  const filtered = DEMO_PROPERTIES.filter((property) => {
    const matchesDestination =
      !destinationQuery ||
      property.name.en.toLowerCase().includes(destinationQuery) ||
      property.name.ar.toLowerCase().includes(destinationQuery) ||
      property.location.en.toLowerCase().includes(destinationQuery) ||
      property.location.ar.toLowerCase().includes(destinationQuery) ||
      property.destinationSlug.toLowerCase().includes(destinationQuery);

    const matchesCategory =
      !categoryFilter || property.category === categoryFilter;

    return matchesDestination && matchesCategory;
  });

  const categories = [
    { key: "", label: isArabic ? "الكل" : "All" },
    { key: "luxury_resort", label: isArabic ? "منتجعات فاخرة" : "Luxury Resorts" },
    { key: "villa", label: isArabic ? "فيلات خاصة" : "Villas" },
    { key: "suite", label: isArabic ? "أجنحة" : "Suites" },
  ];

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {isArabic ? "الإقامات الفاخرة" : "Hotels & Stays"}
            </p>
            <Badge variant="demo">
              {isArabic ? "بيانات عرض — Demo" : "Demo Listings"}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
            {destinationQuery
              ? isArabic
                ? `نتائج الإقامة في: ${resolvedSearch.destination}`
                : `Stays matching: ${resolvedSearch.destination}`
              : isArabic
              ? "اكتشف الفنادق والمنتجعات المختارة"
              : "Explore Curated Hotels & Resorts"}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isSelected = categoryFilter === cat.key;
            const query = new URLSearchParams();
            if (resolvedSearch.destination) {
              query.set("destination", resolvedSearch.destination);
            }
            if (cat.key) {
              query.set("category", cat.key);
            }
            const qs = query.toString();

            return (
              <Link
                key={cat.key || "all"}
                href={`/${locale}/hotels${qs ? `?${qs}` : ""}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-brand-navy bg-brand-navy text-brand-white"
                    : "border-border-strong bg-brand-white text-brand-ink hover:border-brand-gold"
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={
            isArabic
              ? "لا توجد إقامات مطابقة حاليًا"
              : "No matching stays found"
          }
          description={
            isArabic
              ? "جرّب تعديل كلمة البحث أو تصفية الفئة لعرض الخيارات المتاحة في بيانات العرض."
              : "Try clearing the destination query or switching the category filter to view available listings."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => (
            <Card key={property.id} interactive className="flex flex-col overflow-hidden">
              <div className="relative h-56 w-full overflow-hidden bg-brand-navy">
                <img
                  src={property.imageUrl}
                  alt={property.name[locale]}
                  className="h-full w-full object-cover"
                />
                <div className="absolute start-4 top-4 flex items-center gap-1 rounded-full bg-brand-navy/85 px-2.5 py-1 text-xs font-medium text-brand-gold">
                  <Star className="h-3.5 w-3.5 fill-brand-gold" aria-hidden="true" />
                  <span className="tabular-nums">{property.starRating.toFixed(1)}</span>
                </div>
              </div>

              <CardContent className="flex flex-1 flex-col justify-between gap-4 p-6">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted">
                    <MapPin className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                    {property.location[locale]}
                  </p>
                  <h2 className="font-serif text-2xl font-medium text-brand-navy">
                    {property.name[locale]}
                  </h2>
                  <p className="line-clamp-2 text-sm leading-relaxed text-brand-muted">
                    {property.description[locale]}
                  </p>
                </div>

                <div className="space-y-4 border-t border-border-subtle pt-4">
                  <div className="flex items-baseline justify-between">
                    <div className="tabular-nums">
                      <span className="text-xl font-semibold text-brand-navy">
                        {formatCurrency(property.startingRateUsd, "USD", locale)}
                      </span>
                      <span className="ms-1 text-xs text-brand-muted">
                        {isArabic ? "/ ليلة" : "/ night"}
                      </span>
                    </div>
                    <span className="text-xs text-brand-muted">
                      {property.rooms.length}{" "}
                      {isArabic ? "فئات غرف" : "room types"}
                    </span>
                  </div>

                  <Link href={`/${locale}/hotels/${property.slug}`} className="block">
                    <Button variant="primary" size="md" fullWidth>
                      {isArabic ? "عرض الغرف والتفاصيل" : "View Rooms & Details"}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}