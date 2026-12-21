import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  Calendar,
  Car,
  Compass,
  Plane,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";
import type { LocalizedText } from "@/types/domain.types";

interface DemoPackage {
  id: string;
  slug: string;
  title: LocalizedText;
  destination: LocalizedText;
  description: LocalizedText;
  durationDays: number;
  startingPriceUsd: number;
  includes: Array<{
    type: "flight" | "hotel" | "car" | "tour";
    label: LocalizedText;
  }>;
  imageUrl: string;
}

const DEMO_PACKAGES: readonly DemoPackage[] = [
  {
    id: "pkg-alula-winter",
    slug: "alula-desert-escape",
    title: {
      ar: "باقة العلا الصحراوية الفاخرة",
      en: "AlUla Architectural Desert Escape",
    },
    destination: { ar: "العلا، السعودية", en: "AlUla, Saudi Arabia" },
    description: {
      ar: "4 أيام تجمع بين الإقامة في فيلا بمسبح خاص، سفاري صحراوي مع تأمل النجوم، وتوصيل بسيارة دفع رباعي فاخرة.",
      en: "Four days uniting a private pool villa, stargazing desert safari, and luxury SUV transfers.",
    },
    durationDays: 4,
    startingPriceUsd: 3450,
    includes: [
      { type: "flight", label: { ar: "توصيل المطار", en: "Airport Transfer" } },
      { type: "hotel", label: { ar: "فيلا بمسبح خاص", en: "Private Pool Villa" } },
      { type: "car", label: { ar: "Range Rover", en: "Range Rover SUV" } },
      { type: "tour", label: { ar: "سفاري ونجوم", en: "Safari & Stargazing" } },
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "pkg-amalfi-coast",
    slug: "amalfi-mediterranean-week",
    title: {
      ar: "أسبوع ساحل أمالفي المتوسطي",
      en: "Amalfi Coast Mediterranean Week",
    },
    destination: { ar: "ساحل أمالفي، إيطاليا", en: "Amalfi Coast, Italy" },
    description: {
      ar: "5 أيام من الهدوء والإطلالات البحرية في فيلا بوتيك، مع رحلة يخت خاصة وتجربة طهي إيطالية أصيلة.",
      en: "Five serene days in a cliffside boutique villa with a private coastal boat charter and curated dining.",
    },
    durationDays: 5,
    startingPriceUsd: 4890,
    includes: [
      { type: "hotel", label: { ar: "فيلا ساحلية", en: "Cliffside Villa" } },
      { type: "car", label: { ar: "سائق خاص", en: "Private Chauffeur" } },
      { type: "tour", label: { ar: "يخت خاص", en: "Private Yacht" } },
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "pkg-dubai-signature",
    slug: "dubai-signature-retreat",
    title: {
      ar: "تجربة دبي المتكاملة",
      en: "Dubai Signature City & Sea",
    },
    destination: { ar: "دبي، الإمارات", en: "Dubai, UAE" },
    description: {
      ar: "3 ليالٍ تجمع بين الفخامة الحضرية، سيارة Mercedes S-Class مع سائق، ورحلة يخت خاص عند الغروب.",
      en: "Three nights pairing urban elegance, Mercedes S-Class chauffeur service, and a sunset yacht charter.",
    },
    durationDays: 4,
    startingPriceUsd: 2980,
    includes: [
      { type: "flight", label: { ar: "استقبال VIP", en: "VIP Meet & Greet" } },
      { type: "hotel", label: { ar: "جناح 5 نجوم", en: "5-Star Suite" } },
      { type: "car", label: { ar: "S-Class بسائق", en: "S-Class Chauffeur" } },
      { type: "tour", label: { ar: "يخت عند الغروب", en: "Sunset Yacht" } },
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
  },
];

function getIncludeIcon(type: "flight" | "hotel" | "car" | "tour") {
  switch (type) {
    case "flight":
      return <Plane className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />;
    case "hotel":
      return <Building2 className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />;
    case "car":
      return <Car className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />;
    case "tour":
      return <Compass className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />;
  }
}

interface PackagesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function PackagesPage({ params }: PackagesPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isArabic ? "الباقات المتكاملة" : "Curated Packages"}
            </Badge>
            <Badge variant="demo">
              {isArabic ? "بيانات عرض — Demo" : "Demo Packages"}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
            {isArabic
              ? "باقات سفر مصممة بعناية"
              : "Curated Multi-Service Travel Packages"}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-brand-muted md:text-base">
            {isArabic
              ? "اجمع الإقامة والتنقل والتجارب في باقة واحدة متوازنة، أو خصّصها بالكامل عبر Trip Builder."
              : "Seamless itineraries combining stays, vehicles, and private experiences — ready to customize in Trip Builder."}
          </p>
        </div>

        <Link href={`/${locale}/trip-builder`}>
          <Button variant="primary" size="md">
            {isArabic ? "صمّم باقتك الخاصة" : "Build Custom Trip"}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {DEMO_PACKAGES.map((pkg) => (
          <Card key={pkg.id} interactive className="flex flex-col overflow-hidden">
            <div className="relative h-56 w-full overflow-hidden bg-brand-navy">
              <img
                src={pkg.imageUrl}
                alt={pkg.title[locale]}
                className="h-full w-full object-cover"
              />
              <div className="absolute start-4 top-4">
                <Badge variant="navy" className="tabular-nums">
                  <Calendar className="h-3 w-3 text-brand-gold" aria-hidden="true" />
                  {pkg.durationDays} {isArabic ? "أيام" : "days"}
                </Badge>
              </div>
            </div>

            <CardContent className="flex flex-1 flex-col justify-between gap-5 p-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
                  {pkg.destination[locale]}
                </p>
                <h2 className="font-serif text-2xl font-medium text-brand-navy">
                  {pkg.title[locale]}
                </h2>
                <p className="text-sm leading-relaxed text-brand-muted">
                  {pkg.description[locale]}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {pkg.includes.map((inc) => (
                    <span
                      key={inc.label.en}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-brand-ivory px-2.5 py-1 text-[11px] font-medium text-brand-ink"
                    >
                      {getIncludeIcon(inc.type)}
                      {inc.label[locale]}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-border-subtle pt-4">
                <div className="tabular-nums">
                  <p className="text-[11px] text-brand-muted">
                    {isArabic ? "تبدأ من" : "Starting from"}
                  </p>
                  <p className="text-2xl font-semibold text-brand-navy">
                    {formatCurrency(pkg.startingPriceUsd, "USD", locale)}
                  </p>
                </div>
                <Link href={`/${locale}/trip-builder`} className="block">
                  <Button variant="gold" size="md" fullWidth>
                    {isArabic ? "تخصيص وحفظ في Trip Builder" : "Customize in Trip Builder"}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}