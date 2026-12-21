import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Globe,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";

interface ConciergePageProps {
  params: Promise<{ locale: string }>;
}

export default async function ConciergePage({ params }: ConciergePageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const DirectionalArrow = isArabic ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      icon: <Compass className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "تصميم رحلات مخصصة" : "Bespoke Itinerary Design",
      desc: isArabic
        ? "تنسيق الإقامات، التنقلات الخاصة، والتجارب المحلية في مسار واحد متكامل."
        : "Coordinated stays, private transfers, and curated local experiences in one plan.",
    },
    {
      icon: <Globe className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "تغطية الأسواق الرئيسية" : "Multi-Market Coverage",
      desc: isArabic
        ? "دعم للأسواق المفعّلة حاليًا: الإمارات، السعودية، مصر، إيطاليا، وسويسرا."
        : "Focused coverage across active launch markets: UAE, Saudi Arabia, Egypt, Italy, and Switzerland.",
    },
    {
      icon: (
        <ShieldCheck className="h-5 w-5 text-brand-gold" aria-hidden="true" />
      ),
      title: isArabic ? "شفافية كاملة" : "Transparent Planning",
      desc: isArabic
        ? "كل الرحلات في هذه النسخة التجريبية تُحفظ كمسودات حقيقية داخل حسابك دون أي رسوم وهمية."
        : "Trips in this preview are saved as real drafts in your account with no fake charges or tickets.",
    },
  ];

  return (
    <div className="editorial-container space-y-12 py-12 md:py-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="gold">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {isArabic ? "خدمة الكونسيرج" : "Private Concierge"}
        </Badge>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-5xl">
          {isArabic
            ? "تخطيط سفر خاص على مقاسك"
            : "Tailored Travel Advisory"}
        </h1>
        <p className="text-base leading-relaxed text-brand-muted">
          {isArabic
            ? "استخدم مُصمم الرحلات التفاعلي لبناء مسارك وحفظه مباشرة في حسابك، أو استكشف الباقات والوجهات المفعّلة."
            : "Use the interactive trip builder to craft and save your itinerary directly to your account, or explore active destinations and curated packages."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {pillars.map((item) => (
          <Card key={item.title}>
            <CardContent className="space-y-3 p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand-navy">
                {item.icon}
              </div>
              <h2 className="font-serif text-xl font-semibold text-brand-navy">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-brand-muted">
                {item.desc}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card elevated className="bg-brand-navy text-brand-white">
        <CardContent className="flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-medium">
              {isArabic
                ? "جاهز تبدأ تخطيط رحلتك؟"
                : "Ready to shape your next journey?"}
            </h2>
            <p className="text-sm text-brand-white/80">
              {isArabic
                ? "أضف الإقامات والتجارب واحفظها في مسودة حقيقية داخل Supabase."
                : "Combine stays and experiences and save them as a live draft in Supabase."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={`/${locale}/trip-builder`}>
              <Button variant="gold" size="sm">
                {isArabic ? "ابدأ تصميم الرحلة" : "Open Trip Builder"}
                <DirectionalArrow className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href={`/${locale}/packages`}>
              <Button
                variant="secondary"
                size="sm"
                className="border-brand-white/30 bg-transparent text-brand-white hover:border-brand-gold hover:text-brand-gold"
              >
                {isArabic ? "تصفّح الباقات" : "Browse Packages"}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}