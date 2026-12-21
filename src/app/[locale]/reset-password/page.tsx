"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { MeridiaLogo } from "@/components/brand/MeridiaLoago";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

type RecoveryState = "checking" | "ready" | "missing_session" | "success";

export default function ResetPasswordPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale = params?.locale === "en" ? "en" : "ar";
  const isArabic = locale === "ar";

  const [state, setState] = useState<RecoveryState>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setState("missing_session");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    let mounted = true;

    async function verifyRecoverySession() {
      const searchParams = new URLSearchParams(window.location.search);
      const code = searchParams.get("code");

      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;
      if (session) {
        setState("ready");
      } else {
        setState("missing_session");
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (
        event === "PASSWORD_RECOVERY" ||
        (event === "SIGNED_IN" && session)
      ) {
        setState("ready");
      }
    });

    void verifyRecoverySession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError(
        isArabic
          ? "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل."
          : "Password must be at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        isArabic
          ? "كلمتا المرور غير متطابقتين."
          : "Passwords do not match."
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(
          isArabic
            ? "تعذّر تحديث كلمة المرور. تأكد أن رابط الاستعادة لم تنتهِ صلاحيته."
            : updateError.message
        );
        return;
      }

      setState("success");
      setTimeout(() => {
        router.push(`/${locale}/account`);
        router.refresh();
      }, 1500);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="editorial-container flex min-h-[75vh] items-center justify-center py-12">
      <Card elevated className="w-full max-w-md overflow-hidden">
        <div className="bg-brand-navy px-6 py-8 text-center text-brand-white">
          <div className="mb-3 flex justify-center">
            <MeridiaLogo variant="horizontal" theme="dark" size="sm" />
          </div>
          <p className="text-sm text-brand-gold">
            {isArabic ? "تعيين كلمة مرور جديدة" : "Set a New Password"}
          </p>
        </div>

        <CardContent className="p-6 md:p-8">
          {state === "checking" ? (
            <p className="py-8 text-center text-sm text-brand-muted">
              {isArabic
                ? "جارٍ التحقق من رابط الاستعادة..."
                : "Verifying your recovery link..."}
            </p>
          ) : null}

          {state === "missing_session" ? (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-navy text-brand-gold">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="font-serif text-xl font-semibold text-brand-navy">
                {isArabic
                  ? "الرابط غير صالح أو منتهي الصلاحية"
                  : "Recovery Link Expired or Missing"}
              </h1>
              <p className="text-sm text-brand-muted">
                {isArabic
                  ? "اطلب رابط إعادة تعيين جديد ثم افتحه مباشرة من بريدك الإلكتروني."
                  : "Request a new password reset link and open it directly from your email."}
              </p>
              <Link href={`/${locale}/forgot-password`} className="block pt-2">
                <Button variant="primary" className="w-full">
                  {isArabic ? "طلب رابط جديد" : "Request New Link"}
                </Button>
              </Link>
            </div>
          ) : null}

          {state === "success" ? (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-navy text-brand-gold">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="font-serif text-xl font-semibold text-brand-navy">
                {isArabic
                  ? "تم تحديث كلمة المرور بنجاح"
                  : "Password Updated Successfully"}
              </h1>
              <p className="text-sm text-brand-muted">
                {isArabic
                  ? "جارٍ تحويلك إلى حسابك..."
                  : "Redirecting you to your account..."}
              </p>
            </div>
          ) : null}

          {state === "ready" ? (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold text-brand-navy"
                >
                  {isArabic ? "كلمة المرور الجديدة" : "New Password"}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isArabic ? "8 أحرف على الأقل" : "At least 8 characters"}
                    className="h-11 w-full rounded-md border border-border-subtle bg-brand-white pe-10 ps-10 text-sm text-brand-ink outline-none transition-colors focus:border-brand-gold"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? isArabic
                          ? "إخفاء كلمة المرور"
                          : "Hide password"
                        : isArabic
                          ? "إظهار كلمة المرور"
                          : "Show password"
                    }
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-navy"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-semibold text-brand-navy"
                >
                  {isArabic ? "تأكيد كلمة المرور" : "Confirm Password"}
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isArabic ? "أعد كتابة كلمة المرور" : "Re-enter password"}
                    className="h-11 w-full rounded-md border border-border-subtle bg-brand-white pe-4 ps-10 text-sm text-brand-ink outline-none transition-colors focus:border-brand-gold"
                    dir="ltr"
                  />
                </div>
              </div>

              {error ? (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="gold"
                className="w-full"
                disabled={submitting}
              >
                {submitting
                  ? isArabic
                    ? "جارٍ التحديث..."
                    : "Updating..."
                  : isArabic
                    ? "تحديث كلمة المرور"
                    : "Update Password"}
              </Button>
            </form>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}