import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Globe } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/FeedbackStates";
import { getActiveDestinations } from "@/modules/destinations/service";
import { isValidLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

interface DestinationsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function DestinationsPage({
  params,
}: DestinationsPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const DirectionalArrow = isArabic ? ArrowLeft : ArrowRight;
  const destinations = await getActiveDestinations(locale);

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="gold">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            {isArabic ? "متصل بقاعدة البيانات" : "Live from Supabase"}
          </Badge>
        </div>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic
            ? "الوجهات العالمية المفعّلة"
            : "Curated Global Destinations"}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-brand-muted md:text-base">
          {isArabic
            ? "تُقرأ هذه الوجهات مباشرة من قاعدة بيانات PostgreSQL مع دعم كامل للغتين العربية والإنجليزية."
            : "Loaded live from PostgreSQL with full Arabic and English localization."}
        </p>
      </div>

      {destinations.length === 0 ? (
        <EmptyState
          title={
            isArabic
              ? "لا توجد وجهات مفعّلة بعد"
              : "No active destinations found"
          }
          description={
            isArabic
              ? "تأكد من تشغيل ملفات SQL الـ 9 وملف seed/0001_demo_data.sql داخل Supabase SQL Editor."
              : "Ensure migrations 0001–0009 and seed/0001_demo_data.sql have been run in Supabase SQL Editor."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <Link
              key={dest.id}
              href={`/${locale}/hotels?destination=${encodeURIComponent(dest.slug)}`}
              className="group relative flex min-h-[300px] items-end overflow-hidden rounded-xl bg-brand-navy shadow-card transition-shadow hover:shadow-editorial"
            >
              {dest.heroImageUrl ? (
                <img
                  src={dest.heroImageUrl}
                  alt={dest.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/35 to-transparent" />
              <div className="relative z-10 w-full p-6 text-brand-white">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-gold">
                  {dest.countryCode}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <h2 className="font-serif text-2xl font-medium">
                    {dest.name}
                  </h2>
                  <DirectionalArrow
                    className="h-4 w-4 shrink-0 text-brand-gold transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                </div>
                {dest.tagline ? (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-brand-white/80">
                    {dest.tagline}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}