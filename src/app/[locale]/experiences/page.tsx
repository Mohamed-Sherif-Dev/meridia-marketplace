import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/FeedbackStates";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";
import type { LocalizedText } from "@/types/domain.types";

interface DemoExperience {
  id: string;
  title: LocalizedText;
  location: LocalizedText;
  category: "private" | "desert" | "yacht" | "cultural";
  categoryLabel: LocalizedText;
  durationHours: number;
  maxParticipants: number;
  pricePerPersonUsd: number;
  imageUrl: string;
}

const DEMO_EXPERIENCES: readonly DemoExperience[] = [
  {
    id: "exp-alula-stargazing",
    title: {
      ar: "سفاري العلا وتأمل النجوم مع عشاء خاص",
      en: "AlUla Private Desert Safari & Stargazing",
    },
    location: { ar: "العلا، السعودية", en: "AlUla, Saudi Arabia" },
    category: "desert",
    categoryLabel: { ar: "سفاري صحراوي", en: "Desert Safari" },
    durationHours: 5,
    maxParticipants: 6,
    pricePerPersonUsd: 260,
    imageUrl:
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "exp-dubai-yacht",
    title: {
      ar: "رحلة يخت خاص عند الغروب في دبي مارينا",
      en: "Private Sunset Yacht Charter — Dubai Marina",
    },
    location: { ar: "دبي، الإمارات", en: "Dubai, UAE" },
    category: "yacht",
    categoryLabel: { ar: "يخوت ورحلات بحرية", en: "Yacht Experience" },
    durationHours: 3,
    maxParticipants: 10,
    pricePerPersonUsd: 190,
    imageUrl:
      "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: "exp-cairo-heritage",
    title: {
      ar: "جولة تاريخية خاصة: الأهرامات والمتحف المصري الكبير",
      en: "Private Pyramids & Grand Egyptian Museum Tour",
    },
    location: { ar: "الجيزة، مصر", en: "Giza, Egypt" },
    category: "cultural",
    categoryLabel: { ar: "تجربة ثقافية", en: "Cultural Tour" },
    durationHours: 6,
    maxParticipants: 4,
    pricePerPersonUsd: 145,
    imageUrl:
      "https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1000&q=80",
  },
];

interface ExperiencesPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}

export default async function ExperiencesPage({
  params,
  searchParams,
}: ExperiencesPageProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const resolvedSearch = await searchParams;
  const activeCategory = resolvedSearch.category?.trim() ?? "";

  const filtered = activeCategory
    ? DEMO_EXPERIENCES.filter((e) => e.category === activeCategory)
    : DEMO_EXPERIENCES;

  const filters = [
    { key: "", label: isArabic ? "الكل" : "All" },
    { key: "desert", label: isArabic ? "سفاري صحراوي" : "Desert Safari" },
    { key: "yacht", label: isArabic ? "يخوت" : "Yachts" },
    { key: "cultural", label: isArabic ? "ثقافية وتاريخية" : "Cultural" },
    { key: "private", label: isArabic ? "خاصة" : "Private" },
  ];

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {isArabic ? "الرحلات والتجارب" : "Tours & Experiences"}
            </p>
            <Badge variant="demo">
              {isArabic ? "بيانات عرض — Demo" : "Demo Experiences"}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
            {isArabic
              ? "تجارب مختارة تُصمّم حول شغفك"
              : "Curated Moments & Private Tours"}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const isSelected = activeCategory === f.key;
            return (
              <Link
                key={f.key || "all"}
                href={`/${locale}/experiences${f.key ? `?category=${f.key}` : ""}`}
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
              ? "لا توجد تجارب ضمن هذا التصنيف حاليًا"
              : "No experiences found in this category"
          }
          description={
            isArabic
              ? "جرّب عرض جميع التصنيفات لاستكشاف التجارب المتاحة في بيئة العرض."
              : "Switch to All to explore available curated experiences in demo mode."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {filtered.map((exp) => (
            <Card key={exp.id} interactive className="flex flex-col overflow-hidden">
              <div className="relative h-56 w-full overflow-hidden bg-brand-navy">
                <img
                  src={exp.imageUrl}
                  alt={exp.title[locale]}
                  className="h-full w-full object-cover"
                />
                <div className="absolute start-4 top-4">
                  <Badge variant="navy">{exp.categoryLabel[locale]}</Badge>
                </div>
              </div>

              <CardContent className="flex flex-1 flex-col justify-between gap-4 p-6">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted">
                    <MapPin className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                    {exp.location[locale]}
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-brand-navy leading-snug">
                    {exp.title[locale]}
                  </h2>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs text-brand-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                      {exp.durationHours} {isArabic ? "ساعات" : "hours"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                      {isArabic ? "حتى" : "Up to"} {exp.maxParticipants}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 border-t border-border-subtle pt-4">
                  <div className="tabular-nums">
                    <span className="text-xl font-semibold text-brand-navy">
                      {formatCurrency(exp.pricePerPersonUsd, "USD", locale)}
                    </span>
                    <span className="ms-1 text-xs text-brand-muted">
                      {isArabic ? "/ للفرد" : "/ person"}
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