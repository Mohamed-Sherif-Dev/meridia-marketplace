import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BedDouble,
  Check,
  Clock,
  MapPin,
  Maximize2,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { findDemoPropertyBySlug } from "@/modules/hotels/demo-data";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";

interface HotelDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function HotelDetailPage({
  params,
}: HotelDetailPageProps) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const property = findDemoPropertyBySlug(slug);
  if (!property) {
    notFound();
  }

  const isArabic = locale === "ar";

  return (
    <div className="editorial-container py-10 md:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-brand-muted">
        <Link href={`/${locale}`} className="hover:text-brand-navy">
          {isArabic ? "الرئيسية" : "Home"}
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/${locale}/hotels`} className="hover:text-brand-navy">
          {isArabic ? "الفنادق والإقامات" : "Hotels & Stays"}
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-brand-navy">
          {property.name[locale]}
        </span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">
              <Star className="h-3.5 w-3.5 fill-brand-gold" aria-hidden="true" />
              {property.starRating.toFixed(1)}
            </Badge>
            <Badge variant="demo">
              {isArabic ? "بيانات عرض — ليس حجزًا حقيقيًا" : "Demo Listing — Not a Live Booking"}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-5xl">
            {property.name[locale]}
          </h1>
          <p className="inline-flex items-center gap-1.5 text-sm text-brand-muted">
            <MapPin className="h-4 w-4 text-brand-gold" aria-hidden="true" />
            {property.location[locale]}
          </p>
        </div>

        <div className="text-start md:text-end tabular-nums">
          <p className="text-xs text-brand-muted">
            {isArabic ? "يبدأ من" : "Starting from"}
          </p>
          <p className="text-3xl font-semibold text-brand-navy">
            {formatCurrency(property.startingRateUsd, "USD", locale)}
            <span className="ms-1 text-sm font-normal text-brand-muted">
              {isArabic ? "/ ليلة" : "/ night"}
            </span>
          </p>
        </div>
      </div>

      {/* Hero Image */}
      <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="overflow-hidden rounded-xl bg-brand-navy md:col-span-8 h-[340px] md:h-[440px]">
          <img
            src={property.imageUrl}
            alt={property.name[locale]}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 md:col-span-4 md:grid-cols-1">
          {property.gallery.slice(0, 2).map((imgUrl, index) => (
            <div
              key={`${property.id}-img-${index}`}
              className="overflow-hidden rounded-xl bg-brand-navy h-[160px] md:h-[212px]"
            >
              <img
                src={imgUrl}
                alt={`${property.name[locale]} ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Content Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          {/* Overview */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl font-medium text-brand-navy">
              {isArabic ? "نظرة عامة" : "Overview"}
            </h2>
            <p className="text-base leading-relaxed text-brand-ink">
              {property.description[locale]}
            </p>
          </section>

          {/* Amenities */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-brand-navy">
              {isArabic ? "المرافق والخدمات" : "Facilities & Amenities"}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {property.amenities.map((amenity) => (
                <div
                  key={amenity.en}
                  className="flex items-center gap-2 rounded-md border border-border-subtle bg-brand-white px-3.5 py-2.5 text-sm text-brand-ink"
                >
                  <Check className="h-4 w-4 text-brand-gold shrink-0" aria-hidden="true" />
                  <span>{amenity[locale]}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Rooms */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-brand-navy">
              {isArabic ? "الغرف والأجنحة المتاحة" : "Available Rooms & Suites"}
            </h2>
            <div className="space-y-4">
              {property.rooms.map((room) => (
                <Card key={room.id}>
                  <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-xl font-semibold text-brand-navy">
                          {room.name[locale]}
                        </h3>
                        {room.breakfastIncluded ? (
                          <Badge variant="success">
                            {isArabic ? "إفطار مشمول" : "Breakfast Included"}
                          </Badge>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs text-brand-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <BedDouble className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                          {room.bedType[locale]}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                          {room.maxAdults} {isArabic ? "بالغين" : "adults"}
                          {room.maxChildren > 0
                            ? ` + ${room.maxChildren} ${
                                isArabic ? "أطفال" : "children"
                              }`
                            : ""}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Maximize2 className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                          {room.sizeSqm} m²
                        </span>
                      </div>

                      <p className="text-xs font-medium text-status-info">
                        {isArabic
                          ? `المتاح حاليًا (عرض): ${room.availableCount} غرف`
                          : `Available (demo): ${room.availableCount} units`}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-3 sm:items-end shrink-0">
                      <div className="tabular-nums text-start sm:text-end">
                        <p className="text-2xl font-semibold text-brand-navy">
                          {formatCurrency(room.nightlyRate, room.currency, locale)}
                        </p>
                        <p className="text-xs text-brand-muted">
                          {isArabic ? "لليلة الواحدة" : "per night"}
                        </p>
                      </div>
                      <Link href={`/${locale}/trip-builder`}>
                        <Button variant="primary" size="sm">
                          {isArabic ? "إضافة إلى Trip Builder" : "Add to Trip Builder"}
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Policies Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <Card elevated>
            <CardContent className="space-y-5 p-6">
              <h3 className="font-serif text-xl font-medium text-brand-navy">
                {isArabic ? "قواعد الإقامة والإلغاء" : "Stay Rules & Policies"}
              </h3>

              <div className="space-y-3 border-b border-border-subtle pb-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-brand-muted">
                    <Clock className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                    {isArabic ? "تسجيل الدخول" : "Check-in"}
                  </span>
                  <span className="font-semibold tabular-nums text-brand-navy">
                    {property.checkInTime}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-brand-muted">
                    <Clock className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                    {isArabic ? "تسجيل المغادرة" : "Check-out"}
                  </span>
                  <span className="font-semibold tabular-nums text-brand-navy">
                    {property.checkOutTime}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-navy">
                  <ShieldCheck className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                  {isArabic ? "سياسة الإلغاء" : "Cancellation Policy"}
                </p>
                <p className="text-sm leading-relaxed text-brand-muted">
                  {property.cancellationPolicy[locale]}
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}