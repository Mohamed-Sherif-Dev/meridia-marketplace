import React from "react";
import { notFound } from "next/navigation";
import { Clock, Info, Luggage, Plane } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";
import type { NormalizedFlightOffer } from "@/modules/flights/types";

const DEMO_FLIGHT_OFFERS: readonly NormalizedFlightOffer[] = [
  {
    supplierCode: "demo",
    externalOfferId: "DEMO-FL-101",
    airlineCode: "EK",
    airlineName: "Emirates (Demo Sample)",
    stopsCount: 0,
    durationMinutes: 225,
    totalPrice: 485,
    currency: "USD",
    baggageAllowance: { cabinBags: 1, checkedBags: 1, weightKg: 30 },
    segments: [
      {
        segmentOrder: 1,
        originIata: "CAI",
        destinationIata: "DXB",
        flightNumber: "EK 924",
        carrierCode: "EK",
        departureAt: "2027-01-12T10:30:00Z",
        arrivalAt: "2027-01-12T16:15:00Z",
        cabinClass: "economy",
      },
    ],
    isDemoData: true,
  },
  {
    supplierCode: "demo",
    externalOfferId: "DEMO-FL-204",
    airlineCode: "SV",
    airlineName: "Saudia (Demo Sample)",
    stopsCount: 0,
    durationMinutes: 135,
    totalPrice: 360,
    currency: "USD",
    baggageAllowance: { cabinBags: 1, checkedBags: 1, weightKg: 23 },
    segments: [
      {
        segmentOrder: 1,
        originIata: "CAI",
        destinationIata: "ULH",
        flightNumber: "SV 388",
        carrierCode: "SV",
        departureAt: "2027-01-15T08:00:00Z",
        arrivalAt: "2027-01-15T11:15:00Z",
        cabinClass: "economy",
      },
    ],
    isDemoData: true,
  },
];

interface FlightsPageProps {
  params: Promise<{ locale: string }>;
}

function formatDuration(minutes: number, isArabic: boolean): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return isArabic ? `${h} س ${m} د` : `${h}h ${m}m`;
}

export default async function FlightsPage({ params }: FlightsPageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
            {isArabic ? "الرحلات الجوية" : "Flights Booking"}
          </p>
          <Badge variant="demo">
            {isArabic ? "Adapter: Demo Mode" : "Adapter: Demo Mode"}
          </Badge>
        </div>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic
            ? "نتائج البحث عن الرحلات الجوية"
            : "Flight Search & Provider Offers"}
        </h1>
      </div>

      {/* Honest Integration Notice */}
      <div className="mb-10 flex items-start gap-3 rounded-lg border border-border-gold/60 bg-brand-white p-5 shadow-card">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold" aria-hidden="true" />
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-brand-navy">
            {isArabic
              ? "ملاحظة شفافية تكامل الطيران"
              : "Flight API Integration Notice"}
          </p>
          <p className="text-brand-muted leading-relaxed">
            {isArabic
              ? "النتائج المعروضة هنا بيانات تجريبية (Demo) لاختبار واجهة العرض وطبقة التوحيد (FlightProviderAdapter) فقط، ولا تمثل تذاكر طيران فعلية أو أسعار حجز مباشر. إصدار التذاكر الحقيقي يتطلب ربط مزود طيران معتمد (مثل Amadeus أو Sabre) عبر مفاتيح بيئة الإنتاج."
              : "Offers shown below are sample demo records validating the normalized FlightProviderAdapter interface. They are not live fares or issued airline tickets. Live ticketing requires configuring an accredited airline API supplier."}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {DEMO_FLIGHT_OFFERS.map((offer) => {
          const segment = offer.segments[0];
          if (!segment) return null;

          return (
            <Card key={offer.externalOfferId} elevated>
              <CardContent className="flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-brand-navy font-semibold text-brand-gold">
                    {offer.airlineCode}
                  </div>
                  <div>
                    <p className="font-serif text-lg font-semibold text-brand-navy">
                      {offer.airlineName}
                    </p>
                    <p className="text-xs text-brand-muted">
                      {segment.flightNumber} ·{" "}
                      {offer.stopsCount === 0
                        ? isArabic
                          ? "رحلة مباشرة"
                          : "Direct flight"
                        : `${offer.stopsCount} ${isArabic ? "توقف" : "stops"}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-lg font-semibold text-brand-navy">
                      {segment.originIata}
                    </span>
                    <Plane className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                    <span className="text-lg font-semibold text-brand-navy">
                      {segment.destinationIata}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs text-brand-muted">
                    <Clock className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                    {formatDuration(offer.durationMinutes, isArabic)}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-xs text-brand-muted">
                    <Luggage className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                    {offer.baggageAllowance.checkedBags} ×{" "}
                    {offer.baggageAllowance.weightKg ?? 23} kg
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border-subtle pt-4 md:flex-col md:items-end md:border-t-0 md:pt-0">
                  <div className="tabular-nums text-start md:text-end">
                    <p className="text-2xl font-semibold text-brand-navy">
                      {formatCurrency(offer.totalPrice, offer.currency, locale)}
                    </p>
                    <p className="text-[11px] text-brand-muted">
                      {isArabic ? "سعر عرض تجريبي" : "Sample demo fare"}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" disabled>
                    {isArabic ? "يتطلب ربط API" : "Requires Live API"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}