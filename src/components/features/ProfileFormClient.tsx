"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Mail, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  CURRENCY_META,
  SUPPORTED_CURRENCIES,
  type CurrencyCode,
} from "@/lib/currency/config";
import type { Locale } from "@/lib/i18n/config";
import { updateMyProfileAction } from "@/modules/identity/profile-actions";

interface ProfileFormClientProps {
  locale: Locale;
  email: string;
  initialFullName: string;
  initialPhone: string;
  initialLocale: Locale;
  initialCurrency: CurrencyCode;
}

export function ProfileFormClient({
  locale,
  email,
  initialFullName,
  initialPhone,
  initialLocale,
  initialCurrency,
}: ProfileFormClientProps) {
  const router = useRouter();
  const isArabic = locale === "ar";

  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [preferredLocale, setPreferredLocale] = useState<Locale>(initialLocale);
  const [preferredCurrency, setPreferredCurrency] =
    useState<CurrencyCode>(initialCurrency);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSaved(false);
    setIsSaving(true);

    try {
      const result = await updateMyProfileAction({
        fullName,
        phone,
        preferredLocale,
        preferredCurrency,
      });

      if (!result.ok) {
        setErrorMessage(
          result.error ??
            (isArabic ? "تعذر حفظ البيانات." : "Failed to update profile.")
        );
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setErrorMessage(
        isArabic
          ? "حدث خطأ غير متوقع أثناء التحديث."
          : "Unexpected error while saving profile."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label={isArabic ? "البريد الإلكتروني" : "Email Address"}
        type="email"
        value={email}
        disabled
        hint={
          isArabic
            ? "البريد الإلكتروني مرتبط بحساب المصادقة ولا يمكن تعديله من هنا."
            : "Your email is tied to authentication and cannot be edited here."
        }
        startIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
      />

      <Input
        label={isArabic ? "الاسم الكامل" : "Full Name"}
        value={fullName}
        onChange={(e) => {
          setFullName(e.target.value);
          setSaved(false);
        }}
        startIcon={<User className="h-4 w-4" aria-hidden="true" />}
        required
      />

      <Input
        label={isArabic ? "رقم الهاتف" : "Phone Number"}
        type="tel"
        placeholder="+20 100 000 0000"
        value={phone}
        onChange={(e) => {
          setPhone(e.target.value);
          setSaved(false);
        }}
        startIcon={<Phone className="h-4 w-4" aria-hidden="true" />}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="profile-locale"
            className="block text-xs font-semibold uppercase tracking-wider text-brand-navy"
          >
            {isArabic ? "اللغة المفضلة" : "Preferred Language"}
          </label>
          <select
            id="profile-locale"
            value={preferredLocale}
            onChange={(e) => {
              setPreferredLocale(e.target.value as Locale);
              setSaved(false);
            }}
            className="h-11 w-full rounded-md border border-border-subtle bg-brand-white px-3.5 text-sm text-brand-ink focus:border-brand-navy focus:outline-none"
          >
            <option value="ar">العربية (Arabic)</option>
            <option value="en">English (الإنجليزية)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="profile-currency"
            className="block text-xs font-semibold uppercase tracking-wider text-brand-navy"
          >
            {isArabic ? "العملة المفضلة" : "Preferred Currency"}
          </label>
          <select
            id="profile-currency"
            value={preferredCurrency}
            onChange={(e) => {
              setPreferredCurrency(e.target.value as CurrencyCode);
              setSaved(false);
            }}
            className="h-11 w-full rounded-md border border-border-subtle bg-brand-white px-3.5 text-sm text-brand-ink focus:border-brand-navy focus:outline-none"
          >
            {SUPPORTED_CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {CURRENCY_META[code].code} ({CURRENCY_META[code].symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMessage ? (
        <p role="alert" className="text-xs font-medium text-status-danger">
          {errorMessage}
        </p>
      ) : null}

      {saved ? (
        <p
          role="status"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-status-success"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {isArabic
            ? "تم حفظ بيانات ملفك الشخصي بنجاح."
            : "Your profile has been updated successfully."}
        </p>
      ) : null}

      <div className="pt-2">
        <Button type="submit" variant="gold" size="lg" isLoading={isSaving}>
          {isArabic ? "حفظ التعديلات" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}