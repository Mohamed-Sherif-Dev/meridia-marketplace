import React from "react";
import { notFound } from "next/navigation";
import {
  Activity,
  BadgePercent,
  Building2,
  ClipboardCheck,
  CreditCard,
  Globe,
  Plane,
  ShieldAlert,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";

interface AdminPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminDashboardPage({ params }: AdminPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  const kpis = [
    {
      label: isArabic ? "إجمالي الحجوزات" : "Total Bookings",
      value: "148",
      icon: <ClipboardCheck className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "إجمالي حجم التعاملات (Gross)" : "Gross Volume",
      value: formatCurrency(184500, "USD", locale),
      icon: <CreditCard className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "عمولات المنصة (Revenue)" : "Platform Commission",
      value: formatCurrency(22140, "USD", locale),
      icon: <BadgePercent className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "مزودون بانتظار الاعتماد" : "Pending Approvals",
      value: "3",
      icon: <Building2 className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
  ];

  const modules = [
    {
      icon: <Building2 className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "المزودون والتوثيق" : "Providers & Verification",
      desc: isArabic
        ? "مراجعة المستندات واعتماد أو تعليق الحسابات."
        : "Review documents, approve or suspend vendors.",
    },
    {
      icon: <BadgePercent className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "قواعد العمولات" : "Commission Rules",
      desc: isArabic
        ? "تخصيص النسب حسب المزود، الخدمة، أو قيمة الحجز."
        : "Dynamic rules per vendor, category, or tier.",
    },
    {
      icon: <CreditCard className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "المدفوعات والاسترداد" : "Payments & Ledger",
      desc: isArabic
        ? "مراجعة Webhooks، الـ Refunds، وطلبات الصرف."
        : "Webhooks, refunds, payouts, and ledger entries.",
    },
    {
      icon: <Plane className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "تكاملات الطيران" : "Flight Integrations",
      desc: isArabic
        ? "حالة الربط في بيئتي Sandbox وProduction."
        : "API adapter status, sandbox/production modes.",
    },
    {
      icon: <Globe className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "الأسواق والعملات" : "Markets & Currencies",
      desc: isArabic
        ? "تفعيل أو تعطيل الدول والوجهات وأسعار الصرف."
        : "Enable launch countries, destinations, and FX.",
    },
    {
      icon: <Users className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "العملاء والصلاحيات" : "Customers & RBAC",
      desc: isArabic
        ? "إدارة حسابات العملاء والأدوار الإدارية."
        : "Manage traveler accounts and system roles.",
    },
    {
      icon: <Activity className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "اشتراكات المزودين" : "Provider Subscriptions",
      desc: isArabic
        ? "خطط اختيارية مستقلة عن نظام العمولات."
        : "Optional vendor plans independent from commissions.",
    },
    {
      icon: <ShieldAlert className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "سجل التدقيق (Audit Logs)" : "Audit Logs",
      desc: isArabic
        ? "تتبع غير قابل للتعديل لكل العمليات الحساسة."
        : "Immutable trail of sensitive admin actions.",
    },
  ];

  const pendingProviders = [
    {
      name: isArabic ? "مجموعة واحات الضيافة" : "Oasis Hospitality Group",
      type: isArabic ? "فنادق ومنتجعات" : "Hotel Provider",
      country: isArabic ? "السعودية (SA)" : "Saudi Arabia (SA)",
      submitted: "2026-12-15",
    },
    {
      name: isArabic ? "إيليت لتأجير السيارات" : "Elite Mobility Fleet",
      type: isArabic ? "تأجير سيارات" : "Car Rental",
      country: isArabic ? "الإمارات (AE)" : "UAE (AE)",
      submitted: "2026-12-16",
    },
    {
      name: isArabic ? "نيل هيريتج تورز" : "Nile Heritage Tours",
      type: isArabic ? "منظم رحلات" : "Tour Operator",
      country: isArabic ? "مصر (EG)" : "Egypt (EG)",
      submitted: "2026-12-16",
    },
  ];

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="navy">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            {isArabic ? "الإدارة المركزية" : "Super Admin"}
          </Badge>
          <Badge variant="demo">
            {isArabic ? "بيانات عرض — Demo" : "Demo Preview"}
          </Badge>
        </div>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic
            ? "لوحة التحكم المركزية لمنصة MERIDIA"
            : "MERIDIA Central Command"}
        </h1>
        <p className="text-sm text-brand-muted">
          {isArabic
            ? "جميع العمليات الحساسة محمية بالصلاحيات على الخادم (RBAC + RLS) وموثقة في سجل Audit Logs."
            : "All sensitive operations are protected server-side via RBAC & RLS and recorded in immutable Audit Logs."}
        </p>
      </div>

      {/* KPIs */}
      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="space-y-3 p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-brand-muted">
                  {kpi.label}
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-navy">
                  {kpi.icon}
                </span>
              </div>
              <p className="font-serif text-2xl font-semibold tabular-nums text-brand-navy">
                {kpi.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Management Modules Grid */}
      <section className="mb-12">
        <h2 className="mb-5 font-serif text-2xl font-medium text-brand-navy">
          {isArabic ? "وحدات الإدارة" : "Management Modules"}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((mod) => (
            <Card key={mod.title} interactive>
              <CardContent className="space-y-3 p-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand-navy">
                  {mod.icon}
                </div>
                <h3 className="font-serif text-lg font-semibold text-brand-navy">
                  {mod.title}
                </h3>
                <p className="text-xs leading-relaxed text-brand-muted">
                  {mod.desc}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Pending Provider Approvals Table */}
      <Card elevated>
        <CardHeader>
          <CardTitle className="text-xl">
            {isArabic
              ? "طلبات انضمام المزودين بانتظار المراجعة"
              : "Pending Provider Approvals"}
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs uppercase tracking-wider text-brand-muted">
                <th className="py-3 text-start">{isArabic ? "المزود" : "Provider"}</th>
                <th className="py-3 text-start">{isArabic ? "النوع" : "Category"}</th>
                <th className="py-3 text-start">{isArabic ? "السوق" : "Market"}</th>
                <th className="py-3 text-start">{isArabic ? "تاريخ التقديم" : "Submitted"}</th>
                <th className="py-3 text-end">{isArabic ? "الإجراء" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {pendingProviders.map((prov) => (
                <tr key={prov.name} className="hover:bg-brand-ivory/50">
                  <td className="py-4 font-semibold text-brand-navy">
                    {prov.name}
                  </td>
                  <td className="py-4 text-brand-ink">{prov.type}</td>
                  <td className="py-4 text-brand-muted">{prov.country}</td>
                  <td className="py-4 tabular-nums text-brand-muted">
                    {prov.submitted}
                  </td>
                  <td className="py-4 text-end">
                    <div className="inline-flex gap-2">
                      <Button variant="secondary" size="sm" disabled>
                        {isArabic ? "مراجعة" : "Review"}
                      </Button>
                      <Button variant="gold" size="sm" disabled>
                        {isArabic ? "اعتماد" : "Approve"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}