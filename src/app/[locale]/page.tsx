import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Car,
  Compass,
  Plane,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HeroSearch } from "@/components/features/HeroSearch";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatCurrency } from "@/lib/currency/config";
import { notFound } from "next/navigation";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

interface FeaturedDestination {
  slug: string;
  name: Record<Locale, string>;
  country: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  imageUrl: string;
  featured: boolean;
}

interface ShowcaseStay {
  slug: string;
  name: Record<Locale, string>;
  location: Record<Locale, string>;
  category: Record<Locale, string>;
  nightlyRateUsd: number;
  imageUrl: string;
}

const FEATURED_DESTINATIONS: FeaturedDestination[] = [
  {
    slug: "alula",
    name: { ar: "العلا", en: "AlUla" },
    country: { ar: "المملكة العربية السعودية", en: "Saudi Arabia" },
    subtitle: {
      ar: "منتجعات صحراوية منحوتة بين الجبال وتراث عريق.",
      en: "Sculpted desert sanctuaries amidst ancient sandstone canyons.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?auto=format&fit=crop&w=1400&q=80",
    featured: true,
  },
  {
    slug: "dubai",
    name: { ar: "دبي", en: "Dubai" },
    country: { ar: "الإمارات العربية المتحدة", en: "United Arab Emirates" },
    subtitle: {
      ar: "ضيافة استثنائية، يخوت خاصة، وتجارب عصرية.",
      en: "Architectural luxury, private yachts, and desert elegance.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80",
    featured: false,
  },
  {
    slug: "amalfi",
    name: { ar: "ساحل أمالفي", en: "Amalfi Coast" },
    country: { ar: "إيطاليا", en: "Italy" },
    subtitle: {
      ar: "إطلالات متوسطية خلابة وفنادق بوتيك ساحلية.",
      en: "Cliffside boutique villas overlooking the Tyrrhenian Sea.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80",
    featured: false,
  },
  {
    slug: "zermatt",
    name: { ar: "زيرمات", en: "Zermatt" },
    country: { ar: "سويسرا", en: "Switzerland" },
    subtitle: {
      ar: "شاليهات جبلية فاخرة وإطلالات مباشرة على جبال الألب.",
      en: "Alpine chalets and curated mountain escapes all year.",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80",
    featured: false,
  },
];

const DEMO_LUXURY_STAYS: ShowcaseStay[] = [
  {
    slug: "desert-mirage-resort",
    name: { ar: "منتجع ميراج الصحراوي", en: "Desert Mirage Sanctuary" },
    location: { ar: "العلا، السعودية", en: "AlUla, Saudi Arabia" },
    category: { ar: "منتجع فاخر", en: "Luxury Resort" },
    nightlyRateUsd: 680,
    imageUrl:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "azure-cliff-villa",
    name: { ar: "فيلا أزور كليف", en: "Villa Azure Cliff" },
    location: { ar: "أمالفي، إيطاليا", en: "Amalfi, Italy" },
    category: { ar: "فيلا خاصة", en: "Private Villa" },
    nightlyRateUsd: 920,
    imageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80",
  },
  {
    slug: "red-sea-pavilion",
    name: { ar: "بافيليون البحر الأحمر", en: "Red Sea Pavilion Suites" },
    location: { ar: "شرم الشيخ، مصر", en: "Sharm El Sheikh, Egypt" },
    category: { ar: "أجنحة شاطئية", en: "Beachfront Suites" },
    nightlyRateUsd: 390,
    imageUrl:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80",
  },
];

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const isArabic = locale === "ar";
  const DirectionalArrow = isArabic ? ArrowLeft : ArrowRight;

  const primaryDestination = FEATURED_DESTINATIONS[0];
  const secondaryDestinations = FEATURED_DESTINATIONS.slice(1);

  return (
    <div className="bg-brand-ivory">
      {/* 1. Cinematic Hero Section with Unified Booking Search */}
      <section className="relative overflow-hidden bg-brand-navy text-brand-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=80')",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-brand-navy/80 via-brand-navy/65 to-brand-navy"
        />

        <div className="editorial-container relative z-10 pb-20 pt-16 md:pb-28 md:pt-24">
          <div className="max-w-3xl space-y-5">
            <Badge variant="gold" className="border-brand-gold/60 text-brand-gold bg-brand-navy/60">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {dictionary.hero.eyebrow}
            </Badge>

            <h1 className="font-serif text-4xl font-medium leading-tight tracking-tight text-brand-white md:text-6xl">
              {dictionary.hero.title}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-brand-white/80 md:text-lg">
              {dictionary.hero.subtitle}
            </p>
          </div>

          <div className="mt-10 md:mt-14">
            <HeroSearch locale={locale} dictionary={dictionary} />
          </div>
        </div>
      </section>

      {/* 2. Featured Destinations — Asymmetric Editorial Layout */}
      <section className="editorial-container py-20 md:py-24">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {isArabic ? "وجهات مختارة" : "Curated Horizons"}
            </p>
            <h2 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
              {isArabic ? "الوجهات الأبرز لهذا الموسم" : "Featured Destinations"}
            </h2>
          </div>
          <Link href={`/${locale}/destinations`}>
            <Button variant="secondary" size="sm">
              {isArabic ? "عرض جميع الوجهات" : "Explore All Destinations"}
              <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {primaryDestination ? (
            <Link
              href={`/${locale}/destinations/${primaryDestination.slug}`}
              className="group relative min-h-[380px] overflow-hidden rounded-xl bg-brand-navy lg:col-span-7 lg:min-h-[480px]"
            >
              <img
                src={primaryDestination.imageUrl}
                alt={primaryDestination.name[locale]}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8 text-brand-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
                  {primaryDestination.country[locale]}
                </p>
                <h3 className="mt-1 font-serif text-3xl font-medium md:text-4xl">
                  {primaryDestination.name[locale]}
                </h3>
                <p className="mt-2 max-w-md text-sm text-brand-white/80">
                  {primaryDestination.subtitle[locale]}
                </p>
              </div>
            </Link>
          ) : null}

          <div className="grid grid-cols-1 gap-6 lg:col-span-5">
            {secondaryDestinations.map((dest) => (
              <Link
                key={dest.slug}
                href={`/${locale}/destinations/${dest.slug}`}
                className="group relative flex min-h-[144px] items-end overflow-hidden rounded-xl bg-brand-navy"
              >
                <img
                  src={dest.imageUrl}
                  alt={dest.name[locale]}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/40 to-transparent" />
                <div className="relative z-10 p-5 text-brand-white">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-gold">
                    {dest.country[locale]}
                  </p>
                  <h3 className="font-serif text-2xl font-medium">
                    {dest.name[locale]}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Luxury Stays Showcase (Clearly Labeled Demo Data) */}
      <section className="border-y border-border-subtle bg-brand-white py-20 md:py-24">
        <div className="editorial-container">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
                  {isArabic ? "إقامات مختارة" : "Signature Stays"}
                </p>
                <Badge variant="demo">
                  {isArabic ? "بيانات عرض" : "Demo Data"}
                </Badge>
              </div>
              <h2 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
                {isArabic
                  ? "فنادق ومنتجعات استثنائية"
                  : "Curated Hotels & Resorts"}
              </h2>
            </div>

            <Link href={`/${locale}/hotels`}>
              <Button variant="secondary" size="sm">
                {isArabic ? "تصفح الفنادق" : "View All Stays"}
                <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {DEMO_LUXURY_STAYS.map((stay) => (
              <Card key={stay.slug} interactive className="overflow-hidden">
                <div className="relative h-60 w-full overflow-hidden bg-brand-navy">
                  <img
                    src={stay.imageUrl}
                    alt={stay.name[locale]}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute start-4 top-4">
                    <Badge variant="navy">{stay.category[locale]}</Badge>
                  </div>
                </div>
                <CardContent className="space-y-3 p-6">
                  <p className="text-xs font-medium text-brand-muted">
                    {stay.location[locale]}
                  </p>
                  <h3 className="font-serif text-2xl font-medium text-brand-navy">
                    {stay.name[locale]}
                  </h3>
                  <div className="flex items-center justify-between border-t border-border-subtle pt-4">
                    <div className="tabular-nums">
                      <span className="text-lg font-semibold text-brand-navy">
                        {formatCurrency(stay.nightlyRateUsd, "USD", locale)}
                      </span>
                      <span className="ms-1 text-xs text-brand-muted">
                        {isArabic ? "/ ليلة" : "/ night"}
                      </span>
                    </div>
                    <Link
                      href={`/${locale}/hotels/${stay.slug}`}
                      className="text-xs font-semibold text-brand-navy underline-offset-4 hover:text-brand-gold hover:underline"
                    >
                      {isArabic ? "التفاصيل" : "View Details"}
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Multi-Service Marketplace Strip */}
      <section className="editorial-container py-20">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <Building2 className="h-5 w-5 text-brand-gold" />,
              title: dictionary.nav.hotels,
              desc: isArabic
                ? "فنادق، منتجعات، وفيلات من مزودين معتمدين."
                : "Hotels, resorts, and villas from verified partners.",
              href: `/${locale}/hotels`,
            },
            {
              icon: <Plane className="h-5 w-5 text-brand-gold" />,
              title: dictionary.nav.flights,
              desc: isArabic
                ? "طبقة ربط خارجية مرنة لمزودي الطيران العالميين."
                : "Extensible airline API integration layer.",
              href: `/${locale}/flights`,
            },
            {
              icon: <Car className="h-5 w-5 text-brand-gold" />,
              title: dictionary.nav.cars,
              desc: isArabic
                ? "سيارات اقتصادية، فاخرة، وخدمات سائق خاص."
                : "Economy fleets, luxury SUVs, and chauffeur service.",
              href: `/${locale}/cars`,
            },
            {
              icon: <Compass className="h-5 w-5 text-brand-gold" />,
              title: dictionary.nav.experiences,
              desc: isArabic
                ? "سفاري، يخوت خاصة، وجولات ثقافية وتاريخية."
                : "Desert safaris, yachts, and private cultural tours.",
              href: `/${locale}/experiences`,
            },
          ].map((pillar) => (
            <Link
              key={pillar.href}
              href={pillar.href}
              className="group rounded-lg border border-border-subtle bg-brand-white p-6 transition-all hover:border-brand-gold hover:shadow-card"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-md bg-brand-navy">
                {pillar.icon}
              </div>
              <h3 className="font-serif text-xl font-medium text-brand-navy group-hover:text-brand-gold">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                {pillar.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Trip Builder & Concierge Editorial Banner */}
      <section className="editorial-container pb-24">
        <div className="grid grid-cols-1 items-center gap-10 overflow-hidden rounded-2xl bg-brand-navy p-8 text-brand-white md:p-14 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <Badge
              variant="gold"
              className="border-brand-gold/50 bg-brand-white/10 text-brand-gold"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {isArabic ? "تجربة سفر متكاملة" : "Complete Trip Management"}
            </Badge>
            <h2 className="font-serif text-3xl font-medium leading-snug md:text-4xl">
              {isArabic
                ? "ابنِ جدول رحلتك بالكامل، أو دع فريقنا ينضم كمزود معتمد."
                : "Design your full itinerary, or join as a verified partner."}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-brand-white/75 md:text-base">
              {isArabic
                ? "اجمع الإقامة والتنقل والتجارب في جدول زمني واحد عبر Trip Builder، وتابع كل حجوزاتك ومدفوعاتك من خلال لوحة My Trips الموحدة."
                : "Combine stays, transfers, and experiences into one timeline with Trip Builder, and manage every booking from a unified My Trips dashboard."}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col">
            <Link href={`/${locale}/trip-builder`} className="w-full">
              <Button variant="gold" size="lg" fullWidth>
                {dictionary.nav.tripBuilder}
              </Button>
            </Link>
            <Link href={`/${locale}/provider/onboarding`} className="w-full">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                className="border-brand-white/25 bg-transparent text-brand-white hover:border-brand-gold hover:bg-brand-white/10 hover:text-brand-gold"
              >
                {dictionary.footer.becomePartner}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}