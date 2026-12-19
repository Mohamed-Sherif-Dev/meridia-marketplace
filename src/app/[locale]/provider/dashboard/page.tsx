import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { isValidLocale } from "@/lib/i18n/config";
import { formatCurrency } from "@/lib/currency/config";

interface ProviderDashboardPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ProviderDashboardPage({
  params,
}: ProviderDashboardPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";

  const kpis = [
    {
      label: isArabic ? "إجمالي قيمة الحجوزات (Gross)" : "Gross Booking Volume",
      value: formatCurrency(24800, "USD", locale),
      icon: <DollarSign className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "عمولة المنصة (12% Demo)" : "Platform Commission",
      value: formatCurrency(2976, "USD", locale),
      icon: <ShieldCheck className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "صافي مستحقات المزود (Net)" : "Provider Net Earnings",
      value: formatCurrency(21105, "USD", locale),
      icon: <Wallet className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "طلبات بانتظار الموافقة" : "Pending Requests",
      value: "4",
      icon: <Clock className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
  ];

  const recentBookings = [
    {
      ref: "MRD-2701",
      service: isArabic ? "فيلا الوادي بمسبح خاص" : "Canyon Pool Villa",
      dates: "Jan 12 – Jan 16",
      gross: 2720,
      commission: 326.4,
      net: 2314.72,
      status: isArabic ? "مؤكد" : "Confirmed",
      variant: "success" as const,
    },
    {
      ref: "MRD-2709",
      service: isArabic ? "جناح الصحراء الملكي" : "Royal Horizon Suite",
      dates: "Jan 22 – Jan 25",
      gross: 3450,
      commission: 414,
      net: 2935.95,
      status: isArabic ? "بانتظار الموافقة" : "Pending Approval",
      variant: "warning" as const,
    },
  ];

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="navy">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isArabic ? "بوابة المزودين" : "Provider Portal"}
            </Badge>
            <Badge variant="success">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isArabic ? "حالة التوثيق: معتمد (Demo)" : "Verified (Demo)"}
            </Badge>
            <Badge variant="demo">Demo Data</Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
            {isArabic
              ? "لوحة إدارة المزود والمستحقات"
              : "Provider Dashboard & Payouts"}
          </h1>
          <p className="text-sm text-brand-muted">
            {isArabic
              ? "عزل تام للبيانات: كل مزود يرى خدماته وحجوزاته ومستحقاته المالية فقط عبر RLS."
              : "Strict multi-vendor isolation: each provider accesses only their own listings, bookings, and balances via RLS."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/${locale}/provider/onboarding`}>
            <Button variant="secondary" size="sm">
              {isArabic ? "ملف التوثيق" : "Verification Profile"}
            </Button>
          </Link>
          <Button variant="gold" size="sm">
            {isArabic ? "طلب سحب مستحقات" : "Request Payout"}
          </Button>
        </div>
      </div>

      {/* Financial Separation KPIs */}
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

      {/* Bookings & Net Breakdown Table */}
      <Card elevated>
        <CardHeader>
          <CardTitle className="text-xl">
            {isArabic
              ? "أحدث الحجوزات وتفصيل العمولات"
              : "Recent Reservations & Net Breakdown"}
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-start text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs uppercase tracking-wider text-brand-muted">
                <th className="py-3 text-start">{isArabic ? "المرجع" : "Ref"}</th>
                <th className="py-3 text-start">{isArabic ? "الخدمة" : "Service"}</th>
                <th className="py-3 text-start">{isArabic ? "التواريخ" : "Dates"}</th>
                <th className="py-3 text-end">{isArabic ? "الإجمالي" : "Gross"}</th>
                <th className="py-3 text-end">{isArabic ? "العمولة" : "Commission"}</th>
                <th className="py-3 text-end">{isArabic ? "الصافي" : "Provider Net"}</th>
                <th className="py-3 text-center">{isArabic ? "الحالة" : "Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {recentBookings.map((row) => (
                <tr key={row.ref} className="hover:bg-brand-ivory/50">
                  <td className="py-4 font-semibold tabular-nums text-brand-navy">
                    {row.ref}
                  </td>
                  <td className="py-4 text-brand-ink">{row.service}</td>
                  <td className="py-4 tabular-nums text-brand-muted">
                    {row.dates}
                  </td>
                  <td className="py-4 text-end tabular-nums text-brand-ink">
                    {formatCurrency(row.gross, "USD", locale)}
                  </td>
                  <td className="py-4 text-end tabular-nums text-status-danger">
                    -{formatCurrency(row.commission, "USD", locale)}
                  </td>
                  <td className="py-4 text-end font-semibold tabular-nums text-status-success">
                    {formatCurrency(row.net, "USD", locale)}
                  </td>
                  <td className="py-4 text-center">
                    <Badge variant={row.variant}>{row.status}</Badge>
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