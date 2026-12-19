"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Info, Lock, Mail } from "lucide-react";
import { MeridiaLogo } from "@/components/brand/MeridiaLoago";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { SignInSchema } from "@/lib/validation/schemas";

export default function LoginPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale = params?.locale === "en" ? "en" : "ar";
  const isArabic = locale === "ar";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const supabaseReady = isSupabaseConfigured();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const parsed = SignInSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMessage(
        isArabic
          ? "يرجى إدخال بريد إلكتروني صحيح وكلمة مرور من 8 أحرف على الأقل."
          : parsed.error.issues[0]?.message ?? "Invalid credentials."
      );
      return;
    }

    if (!supabaseReady) {
      setStatusMessage(
        isArabic
          ? "وضع العرض المحلي: اربط متغيرات Supabase في .env.local لتفعيل تسجيل الدخول الحقيقي."
          : "Local demo mode: configure Supabase keys in .env.local to enable live authentication."
      );
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.push(`/${locale}/account/trips`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Authentication failed."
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
            {isArabic ? "تسجيل الدخول إلى حسابك" : "Sign in to your account"}
          </p>
        </div>

        <CardContent className="space-y-6 p-8">
          {!supabaseReady ? (
            <div className="flex items-start gap-2.5 rounded-md border border-border-gold/60 bg-brand-ivory p-3.5 text-xs text-brand-muted">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold"
                aria-hidden="true"
              />
              <p>
                {isArabic
                  ? "Supabase غير مربوط بعد في .env.local — الصفحة تعمل حاليًا في وضع المعاينة."
                  : "Supabase is not configured in .env.local yet — preview mode is active."}
              </p>
            </div>
          ) : null}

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

            <div className="space-y-1.5">
              <Input
                label={isArabic ? "كلمة المرور" : "Password"}
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                startIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                required
              />
              <div className="flex justify-end">
                <Link
                  href={`/${locale}/forgot-password`}
                  className="text-xs font-medium text-brand-muted transition-colors hover:text-brand-gold"
                >
                  {isArabic ? "نسيت كلمة المرور؟" : "Forgot password?"}
                </Link>
              </div>
            </div>

            {errorMessage ? (
              <p role="alert" className="text-xs font-medium text-status-danger">
                {errorMessage}
              </p>
            ) : null}

            {statusMessage ? (
              <p
                role="status"
                className="text-xs font-medium text-status-success"
              >
                {statusMessage}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isLoading}
            >
              {isArabic ? "دخول" : "Sign In"}
            </Button>
          </form>

          <p className="text-center text-xs text-brand-muted">
            {isArabic ? "ليس لديك حساب؟" : "Don't have an account?"}{" "}
            <Link
              href={`/${locale}/register`}
              className="font-semibold text-brand-navy underline-offset-4 hover:text-brand-gold hover:underline"
            >
              {isArabic ? "إنشاء حساب جديد" : "Create Account"}
            </Link>
          </p>

          <div className="flex justify-center pt-1">
            <Badge variant="demo">
              {isArabic
                ? "محمي عبر Supabase Auth وRLS"
                : "Secured by Supabase Auth & RLS"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}