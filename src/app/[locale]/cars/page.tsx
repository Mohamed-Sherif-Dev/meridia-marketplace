import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Briefcase, Fuel, Gauge, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/FeedbackStates";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";
import type { LocalizedText } from "@/types/domain.types";

interface DemoVehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: "economy" | "suv" | "luxury" | "electric" | "chauffeur";
  categoryLabel: LocalizedText;
  transmission: LocalizedText;
  fuelType: LocalizedText;
  seats: number;
  luggage: number;
  dailyRateUsd: number;
  depositUsd: number;
  location: LocalizedText;
  imageUrl: string;
}

const DEMO_VEHICLES: readonly DemoVehicle[] = [
  {
    id: "car-s-class",
    brand: "Mercedes-Benz",
    model: "S-Class S580",
    year: 2025,
    category: "chauffeur",
    categoryLabel: { ar: "خدمة سائق خاص", en: "Chauffeur Service" },
    transmission: { ar: "أوتوماتيك", en: "Automatic" },
    fuelType: { ar: "هجين", en: "Hybrid" },
    seats: 4,
    luggage: 3,
    dailyRateUsd: 420,
    depositUsd: 500,
    location: { ar: "دبي، الإمارات", en: "Dubai, UAE" },
    imageUrl:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "car-range-rover",
    brand: "Range Rover",
    model: "Autobiography LWB",
    year: 2025,
    category: "suv",
    categoryLabel: { ar: "دفع رباعي فاخر", en: "Premium SUV" },
    transmission: { ar: "أوتوماتيك", en: "Automatic" },
    fuelType: { ar: "بنزين", en: "Petrol" },
    seats: 5,
    luggage: 5,
    dailyRateUsd: 380,
    depositUsd: 800,
    location: { ar: "العلا، السعودية", en: "AlUla, Saudi Arabia" },
    imageUrl:
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "car-taycan",
    brand: "Porsche",
    model: "Taycan 4S",
    year: 2025,
    category: "electric",
    categoryLabel: { ar: "كهربائية فاخرة", en: "Electric Luxury" },
    transmission: { ar: "أوتوماتيك", en: "Automatic" },
    fuelType: { ar: "كهرباء", en: "Electric" },
    seats: 4,
    luggage: 2,
    dailyRateUsd: 310,
    depositUsd: 700,
    location: { ar: "زيرمات، سويسرا", en: "Zermatt, Switzerland" },
    imageUrl:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",
  },
];

interface CarsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}

export default async function CarsPage({ params, searchParams }: CarsPageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const resolvedSearch = await searchParams;
  const activeCategory = resolvedSearch.category?.trim() ?? "";

  const filtered = activeCategory
    ? DEMO_VEHICLES.filter((v) => v.category === activeCategory)
    : DEMO_VEHICLES;

  const filters = [
    { key: "", label: isArabic ? "الكل" : "All" },
    { key: "chauffeur", label: isArabic ? "سائق خاص" : "Chauffeur" },
    { key: "suv", label: isArabic ? "دفع رباعي" : "SUV" },
    { key: "electric", label: isArabic ? "كهربائية" : "Electric" },
    { key: "economy", label: isArabic ? "اقتصادية" : "Economy" },
  ];

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {isArabic ? "التنقل والسيارات" : "Car Rentals & Chauffeur"}
            </p>
            <Badge variant="demo">
              {isArabic ? "بيانات عرض — Demo" : "Demo Fleet"}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
            {isArabic
              ? "أسطول مختار لكل أنواع الرحلات"
              : "Curated Vehicles for Every Journey"}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const isSelected = activeCategory === f.key;
            return (
              <Link
                key={f.key || "all"}
                href={`/${locale}/cars${f.key ? `?category=${f.key}` : ""}`}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-brand-navy bg-brand-navy text-brand-white"
                    : "border-border-strong bg-brand-white text-brand-ink hover:border-brand-gold"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={
            isArabic
              ? "لا توجد سيارات ضمن هذه الفئة حاليًا"
              : "No vehicles in this category yet"
          }
          description={
            isArabic
              ? "سيتم إضافة سيارات اقتصادية وفاخرة إضافية بعد ربط مزودي التأجير في لوحة المزودين."
              : "Additional fleet categories will appear once rental providers are connected in the Provider Portal."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {filtered.map((vehicle) => (
            <Card key={vehicle.id} interactive className="overflow-hidden">
              <div className="relative h-52 w-full overflow-hidden bg-brand-navy">
                <img
                  src={vehicle.imageUrl}
                  alt={`${vehicle.brand} ${vehicle.model}`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute start-4 top-4">
                  <Badge variant="navy">{vehicle.categoryLabel[locale]}</Badge>
                </div>
              </div>

              <CardContent className="space-y-4 p-6">
                <div>
                  <p className="text-xs font-medium text-brand-muted">
                    {vehicle.location[locale]} · {vehicle.year}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-brand-navy">
                    {vehicle.brand} {vehicle.model}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs text-brand-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                    {vehicle.transmission[locale]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Fuel className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                    {vehicle.fuelType[locale]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                    {vehicle.seats} {isArabic ? "ركاب" : "seats"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                    {vehicle.luggage} {isArabic ? "حقائب" : "bags"}
                  </span>
                </div>

                <div className="space-y-3 border-t border-border-subtle pt-4">
                  <div className="flex items-baseline justify-between tabular-nums">
                    <div>
                      <span className="text-xl font-semibold text-brand-navy">
                        {formatCurrency(vehicle.dailyRateUsd, "USD", locale)}
                      </span>
                      <span className="ms-1 text-xs text-brand-muted">
                        {isArabic ? "/ يوم" : "/ day"}
                      </span>
                    </div>
                    <span className="text-[11px] text-brand-muted">
                      {isArabic ? "التأمين:" : "Deposit:"}{" "}
                      {formatCurrency(vehicle.depositUsd, "USD", locale)}
                    </span>
                  </div>

                  <Link href={`/${locale}/trip-builder`} className="block">
                    <Button variant="primary" size="md" fullWidth>
                      {isArabic ? "إضافة إلى Trip Builder" : "Add to Trip Builder"}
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