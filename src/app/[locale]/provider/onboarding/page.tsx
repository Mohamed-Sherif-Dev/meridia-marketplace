import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  Check,
  FileText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";

interface ProviderOnboardingPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ProviderOnboardingPage({
  params,
}: ProviderOnboardingPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  const steps = [
    {
      num: "01",
      icon: <Building2 className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "إنشاء حساب المزود" : "Business Profile",
      desc: isArabic
        ? "تحديد نوع النشاط (فندق، سيارات، جولات، وكالة سفر) والسوق المستهدف."
        : "Select provider type (hotel, car rental, tours, agency) and launch market.",
    },
    {
      num: "02",
      icon: <FileText className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "رفع مستندات التوثيق" : "Document Verification",
      desc: isArabic
        ? "السجل التجاري، البطاقة الضريبية، وترخيص النشاط السياحي."
        : "Commercial registration, tax card, and tourism license.",
    },
    {
      num: "03",
      icon: <ShieldCheck className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "مراجعة واعتماد الإدارة" : "Admin Approval",
      desc: isArabic
        ? "لا تظهر أي خدمة للعملاء قبل اعتماد المزود وتوقيع الاتفاقية."
        : "Listings stay hidden until verified and approved by platform admins.",
    },
  ];

  const plans = [
    {
      code: "starter",
      name: isArabic ? "الباقة الأساسية" : "Starter",
      price: 0,
      features: isArabic
        ? ["حتى 5 خدمات منشورة", "لوحة تحكم أساسية", "دعم فني عبر التذاكر"]
        : ["Up to 5 active listings", "Standard dashboard", "Ticket support"],
      highlighted: false,
    },
    {
      code: "pro",
      name: isArabic ? "باقة النمو الاحترافية" : "Growth Pro",
      price: 79,
      features: isArabic
        ? [
            "حتى 50 خدمة منشورة",
            "ظهور مميز في نتائج البحث",
            "تحليلات أداء متقدمة",
            "إدارة فريق عمل المزود",
          ]
        : [
            "Up to 50 active listings",
            "Featured search boost",
            "Advanced performance analytics",
            "Provider team management",
          ],
      highlighted: true,
    },
    {
      code: "enterprise",
      name: isArabic ? "باقة المؤسسات" : "Editorial Enterprise",
      price: 249,
      features: isArabic
        ? [
            "عدد خدمات غير محدود",
            "أولوية في الحملات التسويقية",
            "مدير حساب مخصص",
            "تقارير مالية وتكاملات متقدمة",
          ]
        : [
            "Unlimited listings",
            "Priority marketing campaigns",
            "Dedicated account manager",
            "Advanced financial reports",
          ],
      highlighted: false,
    },
  ];

  return (
    <div className="editorial-container py-12 md:py-16">
      {/* Header */}
      <div className="mb-12 max-w-3xl space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {isArabic ? "انضم كمزود خدمة" : "Partner Onboarding"}
          </Badge>
          <Badge variant="demo">Demo Preview</Badge>
        </div>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-5xl">
          {isArabic
            ? "وسّع نطاق أعمالك ضمن شبكة MERIDIA العالمية"
            : "Grow your hospitality business with MERIDIA"}
        </h1>
        <p className="text-base leading-relaxed text-brand-muted">
          {isArabic
            ? "لوحة تحكم مستقلة بالكامل مع عزل تام للبيانات، إدارة مرنة للأسعار والتوافر، ونظام مالي واضح يفصل بين قيمة الحجز والعمولة وصافي مستحقاتك."
            : "A dedicated multi-vendor portal with strict data isolation, flexible rate management, and transparent gross/commission/net accounting."}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href={`/${locale}/provider/dashboard`}>
            <Button variant="primary" size="lg">
              {isArabic ? "معاينة لوحة المزود (Demo)" : "Preview Provider Portal"}
            </Button>
          </Link>
        </div>
      </div>

      {/* Onboarding Steps */}
      <section className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-3">
        {steps.map((step) => (
          <Card key={step.num}>
            <CardContent className="space-y-3 p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-navy">
                  {step.icon}
                </div>
                <span className="font-serif text-2xl font-semibold text-brand-gold/60 tabular-nums">
                  {step.num}
                </span>
              </div>
              <h2 className="font-serif text-xl font-semibold text-brand-navy">
                {step.title}
              </h2>
              <p className="text-sm leading-relaxed text-brand-muted">
                {step.desc}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Independent Optional Subscriptions */}
      <section className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
            {isArabic ? "اشتراكات اختيارية" : "Optional Plans"}
          </p>
          <h2 className="font-serif text-3xl font-medium text-brand-navy">
            {isArabic
              ? "خطط اشتراك مستقلة عن نظام العمولات"
              : "Subscription plans independent from commissions"}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.code}
              elevated={plan.highlighted}
              className={plan.highlighted ? "border-brand-gold" : undefined}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  {plan.highlighted ? (
                    <Badge variant="gold">
                      {isArabic ? "الأكثر اختيارًا" : "Popular"}
                    </Badge>
                  ) : null}
                </div>
                <div className="pt-2 tabular-nums">
                  <span className="text-3xl font-semibold text-brand-navy">
                    {formatCurrency(plan.price, "USD", locale)}
                  </span>
                  <span className="ms-1 text-xs text-brand-muted">
                    {isArabic ? "/ شهريًا" : "/ month"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <ul className="space-y-2.5 text-sm text-brand-ink">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check
                        className="h-4 w-4 shrink-0 text-brand-gold"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/${locale}/provider/dashboard`} className="block">
                  <Button
                    variant={plan.highlighted ? "gold" : "secondary"}
                    size="md"
                    fullWidth
                  >
                    {isArabic ? "اختر الخطة (Demo)" : "Select Plan (Demo)"}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}