import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  Activity,
  BadgePercent,
  Building2,
  ClipboardCheck,
  CreditCard,
  Globe,
  Plane,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getCurrentUserProfile,
  userIsAdmin,
} from "@/modules/identity/service";
import { updateProviderStatusAction } from "@/modules/admin/actions";
import { isValidLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

interface AdminPageProps {
  params: Promise<{ locale: string }>;
}

interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  preferred_locale: string | null;
  preferred_currency: string | null;
}

interface UserRoleJoinRow {
  user_id: string;
  roles: {
    name: string;
  } | null;
}

interface ProviderRow {
  id: string;
  slug: string;
  legal_name: string;
  display_name_en: string;
  display_name_ar: string;
  provider_type: string;
  verification_status: string;
  country_code: string;
  is_active: boolean;
  created_at: string;
}

function getStatusBadgeVariant(
  status: string
): "gold" | "navy" | "default" {
  if (status === "verified") return "gold";
  if (status === "under_review" || status === "submitted") return "navy";
  return "default";
}

function getStatusLabel(status: string, isArabic: boolean): string {
  switch (status) {
    case "verified":
      return isArabic ? "معتمد" : "Verified";
    case "under_review":
      return isArabic ? "قيد المراجعة" : "Under Review";
    case "submitted":
      return isArabic ? "مُقدَّم" : "Submitted";
    case "rejected":
      return isArabic ? "مرفوض" : "Rejected";
    default:
      return isArabic ? "مسودة" : "Draft";
  }
}

export default async function AdminDashboardPage({ params }: AdminPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const currentProfile = await getCurrentUserProfile();

  if (!currentProfile) {
    redirect(`/${locale}/login`);
  }

  if (!userIsAdmin(currentProfile)) {
    return (
      <div className="editorial-container py-20">
        <Card elevated className="mx-auto max-w-lg text-center">
          <CardContent className="space-y-4 p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-navy text-brand-gold">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-2xl font-medium text-brand-navy">
              {isArabic ? "صلاحية غير مصرح بها" : "Access Denied"}
            </h1>
            <p className="text-sm text-brand-muted">
              {isArabic
                ? "لوحة التحكم المركزية متاحة فقط لحسابات الإدارة (Super Admin / Finance / Support)."
                : "The central admin console is restricted to authorized administrator roles."}
            </p>
            <Link href={`/${locale}/account`} className="inline-block pt-2">
              <Button variant="primary" size="sm">
                {isArabic ? "العودة لحسابي" : "Back to My Account"}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const admin = createSupabaseAdminClient();

  const [profilesRes, rolesRes, providersRes, tripsCountRes] =
    await Promise.all([
      admin
        .from("profiles")
        .select(
          "id, email, full_name, phone, preferred_locale, preferred_currency"
        )
        .order("email", { ascending: true }),
      admin.from("user_roles").select("user_id, roles(name)"),
      admin
        .from("providers")
        .select(
          "id, slug, legal_name, display_name_en, display_name_ar, provider_type, verification_status, country_code, is_active, created_at"
        )
        .order("created_at", { ascending: false }),
      admin.from("trips").select("id", { count: "exact", head: true }),
    ]);

  const profiles = (profilesRes.data ?? []) as ProfileRow[];
  const providers = (providersRes.data ?? []) as ProviderRow[];
  const totalTrips = tripsCountRes.count ?? 0;

  const rolesByUser = new Map<string, string[]>();
  if (Array.isArray(rolesRes.data)) {
    for (const row of rolesRes.data as unknown as UserRoleJoinRow[]) {
      const roleName = row.roles?.name;
      if (!roleName) continue;
      const existing = rolesByUser.get(row.user_id) ?? [];
      existing.push(roleName);
      rolesByUser.set(row.user_id, existing);
    }
  }

  const pendingCount = providers.filter(
    (p) =>
      p.verification_status === "draft" ||
      p.verification_status === "submitted" ||
      p.verification_status === "under_review"
  ).length;

  const kpis = [
    {
      label: isArabic ? "المستخدمون المسجلون" : "Registered Users",
      value: String(profiles.length),
      icon: <Users className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "الرحلات المحفوظة" : "Saved Trips",
      value: String(totalTrips),
      icon: (
        <ClipboardCheck
          className="h-4 w-4 text-brand-gold"
          aria-hidden="true"
        />
      ),
    },
    {
      label: isArabic ? "إجمالي المزودين" : "Total Providers",
      value: String(providers.length),
      icon: <Building2 className="h-4 w-4 text-brand-gold" aria-hidden="true" />,
    },
    {
      label: isArabic ? "بانتظار المراجعة" : "Pending Approvals",
      value: String(pendingCount),
      icon: (
        <ShieldCheck className="h-4 w-4 text-brand-gold" aria-hidden="true" />
      ),
    },
  ];

  const modules = [
    {
      icon: <Building2 className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "المزودون والتوثيق" : "Providers & Verification",
      desc: isArabic
        ? "مراجعة واعتماد أو رفض حسابات المزودين مباشرة."
        : "Review, verify, or reject vendor accounts live.",
    },
    {
      icon: <Users className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "العملاء والصلاحيات" : "Customers & RBAC",
      desc: isArabic
        ? "عرض المستخدمين المسجلين وأدوارهم الإدارية."
        : "View registered users and assigned RBAC roles.",
    },
    {
      icon: <Globe className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "الأسواق والوجهات" : "Markets & Destinations",
      desc: isArabic
        ? "الوجهات المفعّلة في قاعدة البيانات."
        : "Active launch destinations stored in PostgreSQL.",
    },
    {
      icon: (
        <BadgePercent className="h-5 w-5 text-brand-gold" aria-hidden="true" />
      ),
      title: isArabic ? "قواعد العمولات" : "Commission Rules",
      desc: isArabic
        ? "نسب ديناميكية مخزنة في جدول commission_rules."
        : "Dynamic percentages stored in commission_rules.",
    },
    {
      icon: <CreditCard className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "المدفوعات والدفتر" : "Payments & Ledger",
      desc: isArabic
        ? "فصل Gross / Commission / Net في قاعدة البيانات."
        : "Strict separation of Gross, Commission, and Net.",
    },
    {
      icon: <Plane className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "تكاملات الطيران" : "Flight Integrations",
      desc: isArabic
        ? "طبقة Adapter جاهزة للربط مع مزودي الطيران."
        : "Provider adapter ready for sandbox/production.",
    },
    {
      icon: <Activity className="h-5 w-5 text-brand-gold" aria-hidden="true" />,
      title: isArabic ? "اشتراكات المزودين" : "Provider Subscriptions",
      desc: isArabic
        ? "خطط اختيارية مستقلة عن نظام العمولات."
        : "Optional plans independent from commissions.",
    },
    {
      icon: (
        <ShieldAlert className="h-5 w-5 text-brand-gold" aria-hidden="true" />
      ),
      title: isArabic ? "سجل التدقيق (Audit Logs)" : "Audit Logs",
      desc: isArabic
        ? "حماية العمليات الحساسة على السيرفر (RBAC + RLS)."
        : "Server-side protected actions via RBAC & RLS.",
    },
  ];

  return (
    <div className="editorial-container space-y-12 py-12 md:py-16">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="navy">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            {isArabic ? "الإدارة المركزية" : "Admin Console"}
          </Badge>
          <Badge variant="gold">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            {isArabic ? "متصل بقاعدة البيانات" : "Live from Supabase"}
          </Badge>
        </div>
        <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
          {isArabic
            ? "لوحة التحكم المركزية لمنصة MERIDIA"
            : "MERIDIA Central Command"}
        </h1>
        <p className="text-sm text-brand-muted">
          {isArabic
            ? `مرحبًا ${currentProfile.fullName ?? currentProfile.email} — جميع البيانات التالية مقروءة مباشرة من Supabase.`
            : `Welcome ${currentProfile.fullName ?? currentProfile.email} — all metrics and tables below are live from Supabase.`}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <p className="font-serif text-3xl font-semibold tabular-nums text-brand-navy">
                {kpi.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Live Providers Table */}
      <Card elevated>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-xl">
            {isArabic ? "طلبات المزودين الحقيقية" : "Live Provider Applications"}
          </CardTitle>
          <Badge variant="gold">{providers.length}</Badge>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {providers.length === 0 ? (
            <div className="space-y-3 py-8 text-center">
              <p className="text-sm text-brand-muted">
                {isArabic
                  ? "لا توجد طلبات مزودين مسجلة في قاعدة البيانات بعد."
                  : "No provider applications found in Supabase yet."}
              </p>
              <Link href={`/${locale}/provider/onboarding`}>
                <Button variant="secondary" size="sm">
                  {isArabic
                    ? "افتح بوابة تسجيل المزودين"
                    : "Open Provider Onboarding"}
                </Button>
              </Link>
            </div>
          ) : (
            <table className="w-full min-w-[700px] text-start text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs uppercase tracking-wider text-brand-muted">
                  <th className="py-3 text-start">
                    {isArabic ? "المزود" : "Provider"}
                  </th>
                  <th className="py-3 text-start">
                    {isArabic ? "النوع" : "Category"}
                  </th>
                  <th className="py-3 text-start">
                    {isArabic ? "الدولة" : "Country"}
                  </th>
                  <th className="py-3 text-start">
                    {isArabic ? "الحالة" : "Status"}
                  </th>
                  <th className="py-3 text-start">
                    {isArabic ? "التاريخ" : "Submitted"}
                  </th>
                  <th className="py-3 text-end">
                    {isArabic ? "الإجراءات" : "Actions"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {providers.map((prov) => {
                  const displayName = isArabic
                    ? prov.display_name_ar || prov.display_name_en
                    : prov.display_name_en || prov.display_name_ar;
                  const submittedDate = prov.created_at.slice(0, 10);

                  return (
                    <tr key={prov.id} className="hover:bg-brand-ivory/50">
                      <td className="py-4 font-semibold text-brand-navy">
                        {displayName}
                      </td>
                      <td className="py-4 text-brand-ink">
                        {prov.provider_type}
                      </td>
                      <td className="py-4 text-brand-muted">
                        {prov.country_code}
                      </td>
                      <td className="py-4">
                        <Badge
                          variant={getStatusBadgeVariant(
                            prov.verification_status
                          )}
                        >
                          {getStatusLabel(prov.verification_status, isArabic)}
                        </Badge>
                      </td>
                      <td className="py-4 tabular-nums text-brand-muted">
                        {submittedDate}
                      </td>
                      <td className="py-4 text-end">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          <form
                            action={async () => {
                              "use server";
                              await updateProviderStatusAction(
                                prov.id,
                                "under_review"
                              );
                            }}
                          >
                            <Button type="submit" variant="secondary" size="sm">
                              {isArabic ? "مراجعة" : "Review"}
                            </Button>
                          </form>
                          <form
                            action={async () => {
                              "use server";
                              await updateProviderStatusAction(
                                prov.id,
                                "verified"
                              );
                            }}
                          >
                            <Button type="submit" variant="gold" size="sm">
                              {isArabic ? "اعتماد" : "Approve"}
                            </Button>
                          </form>
                          <form
                            action={async () => {
                              "use server";
                              await updateProviderStatusAction(
                                prov.id,
                                "rejected"
                              );
                            }}
                          >
                            <Button type="submit" variant="primary" size="sm">
                              {isArabic ? "رفض" : "Reject"}
                            </Button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Live Users & Roles Table */}
      <Card elevated>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-xl">
            {isArabic ? "المستخدمون المسجلون والأدوار" : "Users & RBAC Roles"}
          </CardTitle>
          <Badge variant="navy">{profiles.length}</Badge>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs uppercase tracking-wider text-brand-muted">
                <th className="py-3 text-start">
                  {isArabic ? "الاسم" : "Name"}
                </th>
                <th className="py-3 text-start">
                  {isArabic ? "البريد الإلكتروني" : "Email"}
                </th>
                <th className="py-3 text-start">
                  {isArabic ? "الهاتف" : "Phone"}
                </th>
                <th className="py-3 text-start">
                  {isArabic ? "الأدوار" : "Roles"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {profiles.map((prof) => {
                const userRoles = rolesByUser.get(prof.id) ?? [];
                return (
                  <tr key={prof.id} className="hover:bg-brand-ivory/50">
                    <td className="py-4 font-semibold text-brand-navy">
                      {prof.full_name?.trim() || "—"}
                    </td>
                    <td className="py-4 text-brand-ink">{prof.email}</td>
                    <td className="py-4 tabular-nums text-brand-muted">
                      {prof.phone?.trim() || "—"}
                    </td>
                    <td className="py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {userRoles.length === 0 ? (
                          <Badge variant="default">traveler</Badge>
                        ) : (
                          userRoles.map((role) => (
                            <Badge
                              key={role}
                              variant={
                                role === "super_admin" ? "gold" : "navy"
                              }
                            >
                              {role}
                            </Badge>
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Management Modules Grid */}
      <section>
        <h2 className="mb-5 font-serif text-2xl font-medium text-brand-navy">
          {isArabic ? "وحدات المنصة" : "Platform Architecture Modules"}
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
    </div>
  );
}