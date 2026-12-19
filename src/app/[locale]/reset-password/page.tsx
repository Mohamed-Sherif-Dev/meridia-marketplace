"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Lock, Mail, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { MeridiaLogo } from "@/components/brand/MeridiaLoago";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { OtpInput } from "@/components/ui/OtpInput";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

const ResetPasswordSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address."),
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit verification code."),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

function ResetPasswordForm() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = params?.locale === "en" ? "en" : "ar";
  const isArabic = locale === "ar";

  const initialEmail = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [otpError, setOtpError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setOtpError(false);

    const parsed = ResetPasswordSchema.safeParse({
      email,
      otp,
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      if (firstIssue?.path[0] === "otp") {
        setOtpError(true);
      }
      setErrorMessage(
        isArabic
          ? firstIssue?.path[0] === "otp"
            ? "يرجى إدخال رمز التحقق المكوّن من 6 أرقام كاملًا."
            : firstIssue?.path[0] === "confirmPassword"
            ? "كلمتا المرور غير متطابقتين."
            : firstIssue?.path[0] === "newPassword"
            ? "كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف."
            : "يرجى إدخال بريد إلكتروني صحيح."
          : firstIssue?.message ?? "Please check your details."
      );
      return;
    }

    if (!isSupabaseConfigured()) {
      setSuccess(true);
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();

      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: parsed.data.email,
        token: parsed.data.otp,
        type: "recovery",
      });

      if (verifyError) {
        setOtpError(true);
        setErrorMessage(verifyError.message);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: parsed.data.newPassword,
      });

      if (updateError) {
        setErrorMessage(updateError.message);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/${locale}/login`);
      }, 2000);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isArabic
          ? "تعذر تحديث كلمة المرور."
          : "Failed to reset password."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card elevated className="w-full max-w-md overflow-hidden">
      <div className="bg-brand-navy px-8 py-8 text-center text-brand-white">
        <div className="flex justify-center">
          <MeridiaLogo variant="horizontal" theme="dark" size="md" />
        </div>
        <p className="mt-3 text-xs uppercase tracking-widest text-brand-gold">
          {isArabic ? "تعيين كلمة مرور جديدة" : "Reset Password"}
        </p>
      </div>

      <CardContent className="space-y-6 p-8">
        {success ? (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-status-success/10 text-status-success">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-2xl font-semibold text-brand-navy">
              {isArabic
                ? "تم تحديث كلمة المرور بنجاح"
                : "Password updated successfully"}
            </h1>
            <p className="text-sm text-brand-muted">
              {isArabic
                ? "يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة."
                : "You can now sign in with your new password."}
            </p>
            <Link href={`/${locale}/login`} className="block pt-2">
              <Button variant="gold" size="md" fullWidth>
                {isArabic ? "الذهاب لتسجيل الدخول" : "Go to Sign In"}
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              label={isArabic ? "البريد الإلكتروني" : "Email Address"}
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              startIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              required
            />

            <div className="space-y-2">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-navy">
                <ShieldCheck className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                <span>
                  {isArabic ? "رمز التحقق (6 أرقام)" : "6-Digit Verification Code"}
                </span>
              </div>
              <OtpInput
                length={6}
                value={otp}
                error={otpError}
                autoFocus={Boolean(initialEmail)}
                onChange={(next) => {
                  setOtp(next);
                  setOtpError(false);
                }}
              />
              <p className="text-center text-[11px] text-brand-muted">
                {isArabic
                  ? "ينتقل المؤشر تلقائيًا للخانة التالية عند الكتابة، ويمكنك لصق الرمز كاملًا."
                  : "Focus advances automatically as you type, or paste the full 6-digit code."}
              </p>
            </div>

            <Input
              label={isArabic ? "كلمة المرور الجديدة" : "New Password"}
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              startIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              required
            />

            <Input
              label={isArabic ? "تأكيد كلمة المرور" : "Confirm Password"}
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              startIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              required
            />

            {errorMessage ? (
              <p role="alert" className="text-xs font-medium text-status-danger">
                {errorMessage}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="gold"
              size="lg"
              fullWidth
              isLoading={isLoading}
            >
              {isArabic ? "تحديث كلمة المرور" : "Update Password"}
            </Button>

            <p className="text-center text-xs text-brand-muted">
              <Link
                href={`/${locale}/forgot-password`}
                className="font-semibold text-brand-navy underline-offset-4 hover:text-brand-gold hover:underline"
              >
                {isArabic ? "إعادة إرسال الرمز" : "Resend verification code"}
              </Link>
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="editorial-container flex min-h-[calc(100vh-160px)] items-center justify-center py-14">
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}