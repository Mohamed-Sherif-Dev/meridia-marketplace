"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Calendar,
  Car,
  Check,
  Compass,
  Info,
  MapPin,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/currency/config";
import type { Locale } from "@/lib/i18n/config";
import type { LocalizedText, ServiceCategory } from "@/types/domain.types";
import {
  saveTripDraftAction,
  type SaveTripDraftInput,
} from "@/modules/packages/trips-actions";

interface BuilderOption {
  id: string;
  category: ServiceCategory;
  title: LocalizedText;
  priceUsd: number;
  unit: "night" | "day" | "person";
}

const DESTINATIONS: Array<{ slug: string; label: LocalizedText }> = [
  { slug: "alula", label: { ar: "العلا، السعودية", en: "AlUla, Saudi Arabia" } },
  { slug: "dubai", label: { ar: "دبي، الإمارات", en: "Dubai, UAE" } },
  { slug: "amalfi", label: { ar: "ساحل أمالفي، إيطاليا", en: "Amalfi Coast, Italy" } },
  { slug: "sharm-el-sheikh", label: { ar: "شرم الشيخ، مصر", en: "Sharm El Sheikh, Egypt" } },
];

const HOTEL_OPTIONS: BuilderOption[] = [
  {
    id: "h-mirage",
    category: "hotel",
    title: { ar: "منتجع ميراج الصحراوي (فيلا بمسبح)", en: "Desert Mirage Sanctuary (Pool Villa)" },
    priceUsd: 680,
    unit: "night",
  },
  {
    id: "h-azure",
    category: "hotel",
    title: { ar: "فيلا أزور كليف (جناح بحري)", en: "Villa Azure Cliff (Sea Suite)" },
    priceUsd: 920,
    unit: "night",
  },
  {
    id: "h-redsea",
    category: "hotel",
    title: { ar: "بافيليون البحر الأحمر (جناح لاجون)", en: "Red Sea Pavilion (Lagoon Suite)" },
    priceUsd: 390,
    unit: "night",
  },
];

const CAR_OPTIONS: BuilderOption[] = [
  {
    id: "c-none",
    category: "car",
    title: { ar: "بدون سيارة حاليًا", en: "No vehicle selected" },
    priceUsd: 0,
    unit: "day",
  },
  {
    id: "c-sclass",
    category: "car",
    title: { ar: "Mercedes-Benz S-Class مع سائق", en: "Mercedes-Benz S-Class (Chauffeur)" },
    priceUsd: 420,
    unit: "day",
  },
  {
    id: "c-rangerover",
    category: "car",
    title: { ar: "Range Rover Autobiography", en: "Range Rover Autobiography" },
    priceUsd: 380,
    unit: "day",
  },
  {
    id: "c-taycan",
    category: "car",
    title: { ar: "Porsche Taycan 4S (كهربائية)", en: "Porsche Taycan 4S (Electric)" },
    priceUsd: 310,
    unit: "day",
  },
];

const TOUR_OPTIONS: BuilderOption[] = [
  {
    id: "t-safari",
    category: "tour",
    title: { ar: "سفاري صحراوي وتأمل النجوم", en: "Private Desert Safari & Stargazing" },
    priceUsd: 260,
    unit: "person",
  },
  {
    id: "t-yacht",
    category: "tour",
    title: { ar: "يخت خاص عند الغروب", en: "Private Sunset Yacht Charter" },
    priceUsd: 190,
    unit: "person",
  },
  {
    id: "t-heritage",
    category: "tour",
    title: { ar: "جولة تاريخية وثقافية خاصة", en: "Private Heritage & Cultural Tour" },
    priceUsd: 145,
    unit: "person",
  },
];

interface TripBuilderClientProps {
  locale: Locale;
}

export function TripBuilderClient({ locale }: TripBuilderClientProps) {
  const router = useRouter();
  const isArabic = locale === "ar";
  const [destination, setDestination] = useState("alula");
  const [nights, setNights] = useState(4);
  const [travelers, setTravelers] = useState(2);
  const [selectedHotelId, setSelectedHotelId] = useState("h-mirage");
  const [selectedCarId, setSelectedCarId] = useState("c-none");
  const [selectedTourIds, setSelectedTourIds] = useState<string[]>(["t-safari"]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);

  const selectedDest = DESTINATIONS.find((d) => d.slug === destination);
  const selectedHotel = HOTEL_OPTIONS.find((h) => h.id === selectedHotelId);
  const selectedCar = CAR_OPTIONS.find((c) => c.id === selectedCarId);
  const selectedTours = TOUR_OPTIONS.filter((t) => selectedTourIds.includes(t.id));

  const totals = useMemo(() => {
    const hotelCost = (selectedHotel?.priceUsd ?? 0) * nights;
    const carCost = (selectedCar?.priceUsd ?? 0) * nights;
    const toursCost = selectedTours.reduce(
      (sum, tour) => sum + tour.priceUsd * travelers,
      0
    );
    return {
      hotelCost,
      carCost,
      toursCost,
      grandTotal: hotelCost + carCost + toursCost,
    };
  }, [selectedHotel, selectedCar, selectedTours, nights, travelers]);

  function toggleTour(id: string) {
    setErrorMessage(null);
    setRequiresAuth(false);
    setSelectedTourIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSaveDraft() {
    setErrorMessage(null);
    setRequiresAuth(false);

    const items: SaveTripDraftInput["items"] = [];

    if (selectedHotel) {
      items.push({
        serviceCategory: "hotel",
        title: selectedHotel.title[locale],
        estimatedAmount: selectedHotel.priceUsd * nights,
        currencyCode: "USD",
        isDemoData: true,
      });
    }

    if (selectedCar && selectedCar.priceUsd > 0) {
      items.push({
        serviceCategory: "car",
        title: selectedCar.title[locale],
        estimatedAmount: selectedCar.priceUsd * nights,
        currencyCode: "USD",
        isDemoData: true,
      });
    }

    for (const tour of selectedTours) {
      items.push({
        serviceCategory: "tour",
        title: tour.title[locale],
        estimatedAmount: tour.priceUsd * travelers,
        currencyCode: "USD",
        isDemoData: true,
      });
    }

    const title = isArabic
      ? `رحلة ${selectedDest?.label.ar ?? destination} (${nights} ليالٍ)`
      : `${selectedDest?.label.en ?? destination} Escape (${nights} Nights)`;

    setIsSaving(true);
    try {
      const result = await saveTripDraftAction({
        title,
        destinationSlug: destination,
        nights,
        travelers,
        items,
      });

      if (!result.ok) {
        if (result.requiresAuth) {
          setRequiresAuth(true);
        }
        setErrorMessage(
          result.error ??
            (isArabic ? "تعذر حفظ المسودة." : "Failed to save itinerary.")
        );
        return;
      }

      router.push(`/${locale}/account/trips`);
      router.refresh();
    } catch {
      setErrorMessage(
        isArabic
          ? "حدث خطأ غير متوقع أثناء حفظ الرحلة."
          : "Unexpected error while saving draft."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left Builder Controls */}
      <div className="space-y-6 lg:col-span-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              {isArabic ? "1. الوجهة والمدة" : "1. Destination & Duration"}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="tb-destination"
                className="block text-xs font-semibold uppercase tracking-wider text-brand-navy"
              >
                {isArabic ? "الوجهة" : "Destination"}
              </label>
              <select
                id="tb-destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="h-11 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-sm text-brand-ink focus:border-brand-navy focus:outline-none"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.label[locale]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tb-nights"
                className="block text-xs font-semibold uppercase tracking-wider text-brand-navy"
              >
                {isArabic ? "عدد الليالي" : "Nights"}
              </label>
              <input
                id="tb-nights"
                type="number"
                min={1}
                max={30}
                value={nights}
                onChange={(e) =>
                  setNights(Math.max(1, Number(e.target.value) || 1))
                }
                className="h-11 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-sm tabular-nums text-brand-ink focus:border-brand-navy focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tb-travelers"
                className="block text-xs font-semibold uppercase tracking-wider text-brand-navy"
              >
                {isArabic ? "عدد المسافرين" : "Travelers"}
              </label>
              <input
                id="tb-travelers"
                type="number"
                min={1}
                max={12}
                value={travelers}
                onChange={(e) =>
                  setTravelers(Math.max(1, Number(e.target.value) || 1))
                }
                className="h-11 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-sm tabular-nums text-brand-ink focus:border-brand-navy focus:outline-none"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              {isArabic ? "2. اختر الإقامة" : "2. Select Accommodation"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {HOTEL_OPTIONS.map((hotel) => {
              const selected = selectedHotelId === hotel.id;
              return (
                <button
                  key={hotel.id}
                  type="button"
                  onClick={() => setSelectedHotelId(hotel.id)}
                  className={`flex w-full items-center justify-between rounded-lg border p-4 text-start transition-colors ${
                    selected
                      ? "border-brand-navy bg-brand-ivory"
                      : "border-border-subtle bg-brand-white hover:border-border-strong"
                  }`}
                >
                  <span className="text-sm font-medium text-brand-navy">
                    {hotel.title[locale]}
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-brand-navy">
                    {formatCurrency(hotel.priceUsd, "USD", locale)}{" "}
                    <span className="text-xs font-normal text-brand-muted">
                      / {isArabic ? "ليلة" : "night"}
                    </span>
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Car className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              {isArabic ? "3. اختر السيارة (اختياري)" : "3. Select Car Rental (Optional)"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {CAR_OPTIONS.map((car) => {
              const selected = selectedCarId === car.id;
              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => setSelectedCarId(car.id)}
                  className={`flex w-full items-center justify-between rounded-lg border p-4 text-start transition-colors ${
                    selected
                      ? "border-brand-navy bg-brand-ivory"
                      : "border-border-subtle bg-brand-white hover:border-border-strong"
                  }`}
                >
                  <span className="text-sm font-medium text-brand-navy">
                    {car.title[locale]}
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-brand-navy">
                    {car.priceUsd === 0
                      ? "—"
                      : `${formatCurrency(car.priceUsd, "USD", locale)} / ${
                          isArabic ? "يوم" : "day"
                        }`}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Compass className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              {isArabic ? "4. أضف التجارب والأنشطة" : "4. Add Tours & Experiences"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {TOUR_OPTIONS.map((tour) => {
              const checked = selectedTourIds.includes(tour.id);
              return (
                <button
                  key={tour.id}
                  type="button"
                  onClick={() => toggleTour(tour.id)}
                  className={`flex w-full items-center justify-between rounded-lg border p-4 text-start transition-colors ${
                    checked
                      ? "border-brand-gold bg-brand-gold/10"
                      : "border-border-subtle bg-brand-white hover:border-border-strong"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-medium text-brand-navy">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border ${
                        checked
                          ? "border-brand-navy bg-brand-navy text-brand-white"
                          : "border-border-strong bg-brand-white"
                      }`}
                    >
                      {checked ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                    </span>
                    {tour.title[locale]}
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-brand-navy">
                    {formatCurrency(tour.priceUsd, "USD", locale)}{" "}
                    <span className="text-xs font-normal text-brand-muted">
                      / {isArabic ? "فرد" : "person"}
                    </span>
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Right Summary Sidebar */}
      <aside className="lg:col-span-4">
        <div className="sticky top-28 space-y-4">
          <Card elevated>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5 text-brand-gold" aria-hidden="true" />
                  {isArabic ? "ملخص الرحلة" : "Itinerary Summary"}
                </CardTitle>
                <Badge variant="gold">Live DB</Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-3 border-b border-border-subtle pb-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-brand-muted">
                    {isArabic ? `الإقامة (${nights} ليالٍ)` : `Stay (${nights} nights)`}
                  </span>
                  <span className="font-semibold tabular-nums text-brand-navy">
                    {formatCurrency(totals.hotelCost, "USD", locale)}
                  </span>
                </div>

                {totals.carCost > 0 ? (
                  <div className="flex items-center justify-between">
                    <span className="text-brand-muted">
                      {isArabic ? `السيارة (${nights} أيام)` : `Vehicle (${nights} days)`}
                    </span>
                    <span className="font-semibold tabular-nums text-brand-navy">
                      {formatCurrency(totals.carCost, "USD", locale)}
                    </span>
                  </div>
                ) : null}

                {selectedTours.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-2">
                    <span className="truncate text-brand-muted">
                      {t.title[locale]} (×{travelers})
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 font-semibold tabular-nums text-brand-navy">
                      {formatCurrency(t.priceUsd * travelers, "USD", locale)}
                      <button
                        type="button"
                        onClick={() => toggleTour(t.id)}
                        aria-label={`Remove ${t.title.en}`}
                        className="text-brand-muted hover:text-status-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-brand-navy">
                  {isArabic ? "التكلفة التقديرية" : "Estimated Total"}
                </span>
                <span className="text-2xl font-semibold tabular-nums text-brand-navy">
                  {formatCurrency(totals.grandTotal, "USD", locale)}
                </span>
              </div>

              <div className="flex items-start gap-2 rounded-md bg-brand-ivory p-3 text-xs text-brand-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" aria-hidden="true" />
                <p>
                  {isArabic
                    ? "يتم حفظ هذه الرحلة كمسودة في حسابك داخل Supabase (ليست حجزًا مؤكدًا بعد)."
                    : "Saves this itinerary as a draft in your Supabase account (not yet a confirmed booking)."}
                </p>
              </div>

              {errorMessage ? (
                <div role="alert" className="space-y-2 rounded-md border border-status-danger/30 bg-status-danger/5 p-3 text-xs text-status-danger">
                  <p>{errorMessage}</p>
                  {requiresAuth ? (
                    <Link
                      href={`/${locale}/login`}
                      className="inline-block font-semibold text-brand-navy underline"
                    >
                      {isArabic ? "تسجيل الدخول الآن" : "Sign in now"}
                    </Link>
                  ) : null}
                </div>
              ) : null}

              <Button
                variant="gold"
                size="lg"
                fullWidth
                isLoading={isSaving}
                onClick={handleSaveDraft}
              >
                {isArabic ? "حفظ الرحلة في حسابي" : "Save Draft to My Trips"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </aside>
    </div>
  );
}