import React from "react";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";

interface PrivacyPageProps {
  params: Promise<{ locale: string }>;
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  const sections = isArabic
    ? [
        {
          title: "1. البيانات التي يتم جمعها",
          body: "نحتفظ بالبيانات الأساسية لحسابك فقط مثل البريد الإلكتروني، الاسم، رقم الهاتف الاختياري، اللغة والعملة المفضلتين، بالإضافة إلى مسودات الرحلات التي تنشئها داخل المنصة.",
        },
        {
          title: "2. حماية البيانات والصلاحيات",
          body: "تعتمد المنصة على Supabase Auth وRow Level Security (RLS) لضمان عدم وصول أي مستخدم لبيانات مستخدم آخر. العمليات الإدارية الحساسة مقصورة على الأدوار المصرح بها على الخادم.",
        },
        {
          title: "3. بيانات الدفع",
          body: "لا تُخزّن أي بيانات بطاقات ائتمان أو دفع على خوادم MERIDIA. عند تفعيل الدفع الحقيقي لاحقًا تتم المعالجة عبر مزود دفع معتمد فقط.",
        },
        {
          title: "4. التحكم في بياناتك",
          body: "يمكنك تحديث بيانات ملفك الشخصي واللغة والعملة في أي وقت من خلال صفحة حسابك.",
        },
      ]
    : [
        {
          title: "1. Information We Collect",
          body: "We store only essential account information such as your email address, full name, optional phone number, preferred language and currency, and the trip drafts you save on the platform.",
        },
        {
          title: "2. Security & Access Control",
          body: "Authentication and data isolation are powered by Supabase Auth and PostgreSQL Row Level Security (RLS). Sensitive administrative queries are restricted to authorized server-side roles.",
        },
        {
          title: "3. Payment Information",
          body: "MERIDIA does not store raw payment card details. Any future live checkout is processed solely through certified payment gateway adapters.",
        },
        {
          title: "4. Your Controls",
          body: "You can review and update your profile details, preferred locale, and display currency at any time from your account page.",
        },
      ];

  return (
    <div className="editorial-container max-w-4xl space-y-8 py-12 md:py-16">
      <div className="space-y-3">
        <Badge variant="navy">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {isArabic ? "الخصوصية" : "Privacy Policy"}
        </Badge>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic ? "سياسة الخصوصية وحماية البيانات" : "MERIDIA Privacy Policy"}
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