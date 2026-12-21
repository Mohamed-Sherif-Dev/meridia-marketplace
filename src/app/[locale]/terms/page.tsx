import React from "react";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";

interface TermsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function TermsPage({ params }: TermsPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  const sections = isArabic
    ? [
        {
          title: "1. نطاق المنصة والنسخة التجريبية",
          body: "منصة MERIDIA هي سوق سفر وضيافة متعدد المزودين. في هذه النسخة، تُحفظ مسودات الرحلات والملفات الشخصية فعليًا داخل قاعدة البيانات، بينما تظل بعض الكتالوجات وتكاملات الدفع والطيران موسومة بوضوح كبيانات عرض (Demo) دون إصدار تذاكر أو خصم مبالغ حقيقية.",
        },
        {
          title: "2. الحسابات والأدوار",
          body: "يتحمل المستخدم مسؤولية سرية بيانات الدخول الخاصة بحسابه. تُدار الصلاحيات الإدارية (RBAC) وحسابات المزودين من خلال الخادم فقط ولا يمكن تعديلها من واجهة المتصفح.",
        },
        {
          title: "3. المزودون والعمولات",
          body: "يخضع انضمام المزودين للمراجعة والتوثيق قبل تفعيل حساباتهم. تُدار قواعد العمولات ديناميكيًا عبر قاعدة البيانات وتُفصل محاسبيًا عن اشتراكات المزودين الاختيارية ورسوم معالجة الدفع.",
        },
        {
          title: "4. تحديث الشروط",
          body: "قد يتم تحديث هذه الشروط مع إضافة مزودي دفع وطيران حقيقيين أو التوسع إلى أسواق جديدة.",
        },
      ]
    : [
        {
          title: "1. Platform Scope & Preview Status",
          body: "MERIDIA is a multi-vendor luxury travel marketplace. User profiles, roles, and trip drafts persist live in the database, while select catalogs, payment gateways, and flight adapters are clearly labeled as demo previews with no real tickets issued or charges processed.",
        },
        {
          title: "2. Accounts & Access Control",
          body: "Users are responsible for keeping their login credentials confidential. Administrative and provider permissions (RBAC) are enforced server-side and cannot be escalated from the client.",
        },
        {
          title: "3. Providers & Commissions",
          body: "Provider onboarding requires verification prior to activation. Commission rates are managed dynamically in the database and kept strictly separate from optional provider subscriptions and payment processing fees.",
        },
        {
          title: "4. Updates",
          body: "These terms may be updated as live payment, airline, and regional market integrations are enabled.",
        },
      ];

  return (
    <div className="editorial-container max-w-4xl space-y-8 py-12 md:py-16">
      <div className="space-y-3">
        <Badge variant="navy">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          {isArabic ? "الشروط والأحكام" : "Terms of Service"}
        </Badge>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic ? "شروط استخدام منصة MERIDIA" : "MERIDIA Terms of Service"}
        </h1>
        <p className="text-sm text-brand-muted">
          {isArabic
            ? "آخر تحديث: ديسمبر 2026"
            : "Last updated: December 2026"}
        </p>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <Card key={section.title}>
            <CardContent className="space-y-2 p-6">
              <h2 className="font-serif text-xl font-semibold text-brand-navy">
                {section.title}
              </h2>
              <p className="text-sm leading-relaxed text-brand-ink">
                {section.body}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}