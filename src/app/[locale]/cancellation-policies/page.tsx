import React from "react";
import { notFound } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";

interface CancellationPoliciesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CancellationPoliciesPage({
  params,
}: CancellationPoliciesPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  const policies = isArabic
    ? [
        {
          title: "مسودات الرحلات الحالية",
          body: "جميع الرحلات المحفوظة في هذه النسخة هي مسودات تخطيط فقط داخل قاعدة البيانات ولا يترتب عليها أي التزام مالي أو رسوم إلغاء.",
        },
        {
          title: "سياسة الإلغاء المرنة (للفنادق والتجارب)",
          body: "عند تفعيل الحجوزات الحقيقية، تُطبَّق شروط الإلغاء المحددة لكل مزود خدمة وتظهر بوضوح قبل إتمام الدفع.",
        },
        {
          title: "تذاكر الطيران والاسترداد",
          body: "تخضع تذاكر الطيران عند ربط مزود طيران فعلي لشروط شركة الطيران وفئة التذكرة (قابلة للاسترداد أو غير قابلة للاسترداد).",
        },
        {
          title: "الاسترداد في الدفتر المالي",
          body: "يتم توثيق كل عملية استرداد بشكل منفصل في دفتر الحسابات (Ledger) للحفاظ على دقة إجمالي المبيعات، العمولات، وصافي مستحقات المزود.",
        },
      ]
    : [
        {
          title: "Current Trip Drafts",
          body: "All trips saved in this preview are planning drafts stored in Supabase and carry no payment obligation or cancellation fees.",
        },
        {
          title: "Flexible Stays & Experiences",
          body: "When live bookings are enabled, each provider's specific cancellation window and refund terms are displayed transparently prior to checkout.",
        },
        {
          title: "Flights & Airline Rules",
          body: "Once a live flight adapter is connected, ticket cancellations and refunds follow the issuing airline's fare rules.",
        },
        {
          title: "Ledger-Safe Refunds",
          body: "Refund entries are recorded separately in the financial ledger to preserve accurate Gross, Commission, and Provider Net totals.",
        },
      ];

  return (
    <div className="editorial-container max-w-4xl space-y-8 py-12 md:py-16">
      <div className="space-y-3">
        <Badge variant="navy">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {isArabic ? "سياسات الإلغاء" : "Cancellation Policies"}
        </Badge>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic
            ? "سياسات الإلغاء والاسترداد"
            : "Cancellation & Refund Policies"}
        </h1>
        <p className="text-sm text-brand-muted">
          {isArabic
            ? "آخر تحديث: ديسمبر 2026"
            : "Last updated: December 2026"}
        </p>
      </div>

      <div className="space-y-4">
        {policies.map((policy) => (
          <Card key={policy.title}>
            <CardContent className="space-y-2 p-6">
              <h2 className="font-serif text-xl font-semibold text-brand-navy">
                {policy.title}
              </h2>
              <p className="text-sm leading-relaxed text-brand-ink">
                {policy.body}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}