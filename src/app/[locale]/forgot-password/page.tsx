"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, KeyRound, Mail } from "lucide-react";
import { z } from "zod";
import { MeridiaLogo } from "@/components/brand/MeridiaLoago";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

const ForgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export default function ForgotPasswordPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale = params?.locale === "en" ? "en" : "ar";
  const isArabic = locale === "ar";
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;

  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const parsed = ForgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMessage(
        isArabic
          ? "يرجى إدخال بريد إلكتروني صحيح."
          : parsed.error.issues[0]?.message ?? "Invalid email address."
      );
      return;
    }

    if (!isSupabaseConfigured()) {
      router.push(
        `/${locale}/reset-password?email=${encodeURIComponent(parsed.data.email)}`
      );
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/${locale}/reset-password`
          : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        redirectTo ? { redirectTo } : undefined
      );

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.push(
        `/${locale}/reset-password?email=${encodeURIComponent(parsed.data.email)}`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isArabic
          ? "تعذر إرسال رمز الاستعادة."
          : "Failed to send recovery code."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="editorial-container flex min-h-[calc(100vh-160px)] items-center justify-center py-14">
      <Card elevated className="w-full max-w-md overflow-hidden">
        <div className="bg-brand-navy px-8 py-8 text-center text-brand-white">
          <div className="flex justify-center">
            <MeridiaLogo variant="horizontal" theme="dark" size="md" />
          </div>
          <p className="mt-3 text-xs uppercase tracking-widest text-brand-gold">
            {isArabic ? "استعادة كلمة المرور" : "Password Recovery"}
          </p>
        </div>

        <CardContent className="space-y-6 p-8">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-ivory text-brand-navy">
              <KeyRound className="h-5 w-5 text-brand-gold" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h1 className="font-serif text-xl font-semibold text-brand-navy">
                {isArabic ? "هل نسيت كلمة المرور؟" : "Forgot your password?"}
              </h1>
              <p className="text-xs leading-relaxed text-brand-muted">
                {isArabic
                  ? "أدخل بريدك الإلكتروني وسنرسل لك رمز تحقق مكونًا من 6 أرقام أو رابط إعادة تعيين آمن."
                  : "Enter your email address and we will send you a 6-digit verification code or recovery link."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label={isArabic ? "البريد الإلكتروني" : "Email Address"}
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              startIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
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
              {isArabic ? "إرسال رمز التحقق" : "Send Verification Code"}
            </Button>
          </form>

          <Link
            href={`/${locale}/login`}
            className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-brand-muted transition-colors hover:text-brand-navy"
          >
            <BackArrow className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isArabic ? "العودة لتسجيل الدخول" : "Back to Sign In"}</span>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}