import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  Calendar,
  Car,
  Compass,
  Plane,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/FeedbackStates";
import { getMySavedTrips } from "@/modules/packages/trips-actions";
import { getCurrentUserProfile } from "@/modules/identity/service";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";

export const dynamic = "force-dynamic";

interface MyTripsPageProps {
  params: Promise<{ locale: string }>;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "hotel":
      return <Building2 className="h-4 w-4 text-brand-gold" aria-hidden="true" />;
    case "car":
      return <Car className="h-4 w-4 text-brand-gold" aria-hidden="true" />;
    case "flight":
      return <Plane className="h-4 w-4 text-brand-gold" aria-hidden="true" />;
    default:
      return <Compass className="h-4 w-4 text-brand-gold" aria-hidden="true" />;
  }
}

export default async function MyTripsPage({ params }: MyTripsPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const profile = await getCurrentUserProfile();
  const trips = profile ? await getMySavedTrips() : [];

  const totalItems = trips.reduce((sum, trip) => sum + trip.items.length, 0);
  const totalEstimatedUsd = trips.reduce(
    (sum, trip) => sum + trip.estimatedTotalUsd,
    0
  );

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {isArabic ? "حساب العميل" : "Customer Dashboard"}
            </p>
            <Badge variant="gold">
              {isArabic ? "متصل بقاعدة البيانات" : "Live from Supabase"}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
            {isArabic ? "رحلاتي وإدارة الحجوزات" : "My Trips & Itinerary"}
          </h1>
          {profile ? (
            <p className="text-sm text-brand-muted">
              {isArabic
                ? `مرحبًا، ${profile.fullName || profile.email}`
                : `Welcome back, ${profile.fullName || profile.email}`}
            </p>
          ) : null}
        </div>

        <Link href={`/${locale}/trip-builder`}>
          <Button variant="gold" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {isArabic ? "تخطيط رحلة جديدة" : "Plan New Trip"}
          </Button>
        </Link>
      </div>

      {/* KPI Summary */}
      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-brand-muted">
              {isArabic ? "الرحلات المحفوظة" : "Saved Trips"}
            </p>
            <p className="mt-2 font-serif text-2xl font-semibold tabular-nums text-brand-navy">
              {trips.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-brand-muted">
              {isArabic ? "إجمالي الخدمات المخططة" : "Planned Services"}
            </p>
            <p className="mt-2 font-serif text-2xl font-semibold tabular-nums text-brand-navy">
              {totalItems}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-brand-muted">
              {isArabic ? "إجمالي التكلفة التقديرية" : "Estimated Value"}
            </p>
            <p className="mt-2 font-serif text-2xl font-semibold tabular-nums text-brand-navy">
              {formatCurrency(totalEstimatedUsd, "USD", locale)}
            </p>
          </CardContent>
        </Card>
      </div>

      {!profile ? (
        <EmptyState
          title={
            isArabic
              ? "سجّل الدخول لعرض رحلاتك المحفوظة"
              : "Sign in to view your saved trips"
          }
          description={
            isArabic
              ? "جميع رحلاتك ومخططاتك محمية بعزل RLS ومربوطة بحسابك الشخصي في Supabase."
              : "Your trips and itineraries are isolated via RLS and tied to your Supabase account."
          }
        />
      ) : trips.length === 0 ? (
        <EmptyState
          title={
            isArabic
              ? "لا توجد رحلات محفوظة بعد"
              : "No saved trips yet"
          }
          description={
            isArabic
              ? "استخدم أداة Trip Builder لبناء رحلتك الأولى وحفظها مباشرة هنا."
              : "Use the Trip Builder to assemble your first itinerary and save it right here."
          }
        />
      ) : (
        <div className="space-y-6">
          {trips.map((trip) => (
            <Card key={trip.id} elevated>
              <CardHeader className="flex flex-col justify-between gap-3 border-b border-border-subtle pb-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-brand-gold" aria-hidden="true" />
                    {trip.title}
                  </CardTitle>
                  <p className="text-xs text-brand-muted tabular-nums">
                    {isArabic ? "الحالة:" : "Status:"} {trip.status} ·{" "}
                    {isArabic ? "التكلفة التقديرية:" : "Est. Total:"}{" "}
                    {formatCurrency(trip.estimatedTotalUsd, "USD", locale)}
                  </p>
                </div>
                <Badge variant="demo">
                  {isArabic ? "مسودة — غير مؤكدة بعد" : "Draft — Not Booked"}
                </Badge>
              </CardHeader>

              <CardContent className="p-6">
                <ol className="relative space-y-5 border-s border-border-gold/50 ps-6">
                  {trip.items.map((item) => (
                    <li key={item.id} className="relative">
                      <span className="absolute -start-[33px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-border-gold bg-brand-navy">
                        {getCategoryIcon(item.serviceCategory)}
                      </span>
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-xs font-semibold uppercase text-brand-gold">
                            {item.serviceCategory}
                          </p>
                          <p className="text-sm font-medium text-brand-navy">
                            {item.title}
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-brand-navy">
                          {formatCurrency(
                            item.estimatedAmount,
                            item.currencyCode,
                            locale
                          )}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}