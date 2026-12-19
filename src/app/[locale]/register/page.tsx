"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Info, Lock, Mail, User } from "lucide-react";
import { MeridiaLogo } from "@/components/brand/MeridiaLoago";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { SignUpSchema } from "@/lib/validation/schemas";

export default function RegisterPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale === "en" ? "en" : "ar";
  const isArabic = locale === "ar";

  const [fullName, setFullName] = useState("");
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

    const parsed = SignUpSchema.safeParse({
      fullName,
      email,
      password,
      preferredLocale: locale,
    });

    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ??
          (isArabic ? "يرجى مراجعة البيانات المدخلة." : "Please check your details.")
      );
      return;
    }

    if (!supabaseReady) {
      setStatusMessage(
        isArabic
          ? "تم التحقق من صحة البيانات بنجاح. اربط مفاتيح Supabase في .env.local لتفعيل إنشاء الحسابات الفعلية."
          : "Details validated. Configure Supabase credentials in .env.local to create live accounts."
      );
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.fullName,
            preferred_locale: parsed.data.preferredLocale,
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setStatusMessage(
        isArabic
          ? "تم إنشاء حسابك بنجاح. راجع بريدك الإلكتروني لتأكيد الحساب قبل تسجيل الدخول."
          : "Account created successfully. Please check your email to verify your address before signing in."
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to create account."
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
            {isArabic ? "إنشاء حساب مسافر جديد" : "Create your traveler account"}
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
              label={isArabic ? "الاسم الكامل" : "Full Name"}
              placeholder={isArabic ? "أحمد محمد" : "Alex Mercer"}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              startIcon={<User className="h-4 w-4" aria-hidden="true" />}
              required
            />

            <Input
              label={isArabic ? "البريد الإلكتروني" : "Email Address"}
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              startIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              required
            />

            <Input
              label={isArabic ? "كلمة المرور" : "Password"}
              type="password"
              placeholder="••••••••"
              hint={
                isArabic
                  ? "8 أحرف على الأقل."
                  : "Must be at least 8 characters."
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              startIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              required
            />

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
              variant="gold"
              size="lg"
              fullWidth
              isLoading={isLoading}
            >
              {isArabic ? "إنشاء الحساب" : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-xs text-brand-muted">
            {isArabic ? "لديك حساب بالفعل؟" : "Already have an account?"}{" "}
            <Link
              href={`/${locale}/login`}
              className="font-semibold text-brand-navy underline-offset-4 hover:text-brand-gold hover:underline"
            >
              {isArabic ? "تسجيل الدخول" : "Sign In"}
            </Link>
          </p>

          <div className="flex justify-center">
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