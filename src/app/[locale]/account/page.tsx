import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  Calendar,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/FeedbackStates";
import { ProfileFormClient } from "@/components/features/ProfileFormClient";
import { getCurrentUserProfile, userIsAdmin } from "@/modules/identity/service";
import { isValidLocale } from "@/lib/i18n/config";
import type { UserRole } from "@/types/domain.types";

export const dynamic = "force-dynamic";

interface AccountPageProps {
  params: Promise<{ locale: string }>;
}

const ROLE_LABELS: Record<UserRole, { ar: string; en: string }> = {
  traveler: { ar: "مسافر (Traveler)", en: "Traveler" },
  provider_owner: { ar: "مالك مزود خدمة", en: "Provider Owner" },
  provider_staff: { ar: "موظف مزود خدمة", en: "Provider Staff" },
  support_agent: { ar: "دعم فني", en: "Support Agent" },
  finance_admin: { ar: "مسؤول مالي", en: "Finance Admin" },
  super_admin: { ar: "سوبر أدمن (Super Admin)", en: "Super Admin" },
};

export default async function AccountProfilePage({ params }: AccountPageProps) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const isArabic = locale === "ar";
  const profile = await getCurrentUserProfile();
  const isAdmin = userIsAdmin(profile);

  return (
    <div className="editorial-container py-12 md:py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="gold">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              {isArabic ? "الملف الشخصي" : "My Profile"}
            </Badge>
            <Badge variant="success">
              {isArabic ? "متصل بقاعدة البيانات" : "Live from Supabase"}
            </Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-brand-navy md:text-4xl">
            {profile?.fullName?.trim() ||
              (isArabic ? "إعدادات الحساب والملف الشخصي" : "Account & Profile")}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/${locale}/account/trips`}>
            <Button variant="secondary" size="sm">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {isArabic ? "رحلاتي المحفوظة" : "My Trips"}
            </Button>
          </Link>
          {isAdmin ? (
            <Link href={`/${locale}/admin`}>
              <Button variant="primary" size="sm">
                <ShieldAlert className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                {isArabic ? "لوحة الإدارة (Admin)" : "Admin Dashboard"}
              </Button>
            </Link>
          ) : null}
        </div>
      </div>

      {!profile ? (
        <EmptyState
          title={isArabic ? "سجّل الدخول لعرض ملفك الشخصي" : "Sign in to view your profile"}
          description={
            isArabic
              ? "حسابك محمي بسياسات RLS في Supabase. سجّل دخولك لمراجعة بياناتك وصلاحياتك."
              : "Your profile is protected by Supabase RLS. Sign in to view your details and roles."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Editable Profile Details */}
          <div className="lg:col-span-8">
            <Card elevated>
              <CardHeader>
                <CardTitle>
                  {isArabic ? "البيانات الشخصية والتفضيلات" : "Personal Information & Preferences"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ProfileFormClient
                  locale={locale}
                  email={profile.email}
                  initialFullName={profile.fullName ?? ""}
                  initialPhone={profile.phone ?? ""}
                  initialLocale={profile.preferredLocale}
                  initialCurrency={profile.preferredCurrency}
                />
              </CardContent>
            </Card>
          </div>

          {/* Roles & Quick Access */}
          <aside className="space-y-6 lg:col-span-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ShieldCheck className="h-5 w-5 text-brand-gold" aria-hidden="true" />
                  {isArabic ? "الأدوار والصلاحيات" : "Account Roles"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.roles.length === 0 ? (
                  <p className="text-xs text-brand-muted">
                    {isArabic
                      ? "لا توجد أدوار مسجلة في user_roles بعد."
                      : "No roles assigned in user_roles yet."}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile.roles.map((role) => (
                      <Badge
                        key={role}
                        variant={role === "super_admin" ? "navy" : "gold"}
                      >
                        {ROLE_LABELS[role][locale]}
                      </Badge>
                    ))}
                  </div>
                )}

                <p className="text-xs leading-relaxed text-brand-muted">
                  {isAdmin
                    ? isArabic
                      ? "تم التحقق: حسابك يمتلك صلاحيات الإدارة المركزية."
                      : "Verified: your account has administrative privileges."
                    : isArabic
                    ? "هذه الصلاحيات تُقرأ مباشرة من جدول user_roles في Supabase."
                    : "These permissions are read live from user_roles in Supabase."}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {isArabic ? "روابط سريعة" : "Quick Links"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <Link href={`/${locale}/account/trips`} className="block">
                  <Button variant="secondary" size="sm" fullWidth>
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {isArabic ? "رحلاتي وإدارة الحجوزات" : "My Trips & Itineraries"}
                  </Button>
                </Link>
                <Link href={`/${locale}/provider/dashboard`} className="block">
                  <Button variant="secondary" size="sm" fullWidth>
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                    {isArabic ? "بوابة المزودين" : "Provider Portal"}
                  </Button>
                </Link>
                {isAdmin ? (
                  <Link href={`/${locale}/admin`} className="block">
                    <Button variant="gold" size="sm" fullWidth>
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      {isArabic ? "الدخول إلى Super Admin" : "Open Super Admin"}
                    </Button>
                  </Link>
                ) : null}
              </CardContent>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}