"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Globe, LogOut, Menu, User, X } from "lucide-react";
import { MeridiaLogo } from "@/components/brand/MeridiaLoago";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  CURRENCY_META,
  SUPPORTED_CURRENCIES,
  type CurrencyCode,
} from "@/lib/currency/config";

interface SiteHeaderProps {
  locale: Locale;
  dictionary: Dictionary;
  selectedCurrency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
}

interface SessionUser {
  email: string;
  fullName: string | null;
}

export function SiteHeader({
  locale,
  dictionary,
  selectedCurrency = "USD",
  onCurrencyChange,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>(selectedCurrency);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);

  const isArabic = locale === "ar";
  const alternateLocale: Locale = isArabic ? "en" : "ar";

  const switchLocaleHref = pathname
    ? pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${alternateLocale}`)
    : `/${alternateLocale}`;

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createSupabaseBrowserClient();
    let mounted = true;

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!mounted) return;
      if (user?.email) {
        const metaName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : null;
        setSessionUser({ email: user.email, fullName: metaName });
      } else {
        setSessionUser(null);
      }
    }

    void loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (user?.email) {
        const metaName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : null;
        setSessionUser({ email: user.email, fullName: metaName });
      } else {
        setSessionUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    if (!isSupabaseConfigured()) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setSessionUser(null);
    setMobileMenuOpen(false);
    router.push(`/${locale}`);
    router.refresh();
  }

  const navItems = [
    { label: dictionary.nav.hotels, href: `/${locale}/hotels` },
    { label: dictionary.nav.flights, href: `/${locale}/flights` },
    { label: dictionary.nav.cars, href: `/${locale}/cars` },
    { label: dictionary.nav.experiences, href: `/${locale}/experiences` },
    { label: dictionary.nav.packages, href: `/${locale}/packages` },
    { label: dictionary.nav.tripBuilder, href: `/${locale}/trip-builder` },
  ];

  function handleCurrencyChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextCurrency = event.target.value as CurrencyCode;
    setCurrency(nextCurrency);
    onCurrencyChange?.(nextCurrency);
  }

  const displayName = sessionUser
    ? sessionUser.fullName?.trim() || sessionUser.email.split("@")[0] || sessionUser.email
    : "";

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/80 bg-brand-navy text-brand-white">
      <div className="editorial-container">
        <div className="flex h-20 items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href={`/${locale}`}
            className="shrink-0 focus-visible:rounded-sm"
            aria-label={dictionary.brand.name}
          >
            <MeridiaLogo variant="horizontal" theme="dark" size="sm" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 lg:flex"
          >
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-1 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "text-brand-gold"
                      : "text-brand-white/85 hover:text-brand-gold"
                  )}
                >
                  {item.label}
                  {isActive ? (
                    <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-brand-gold" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Controls */}
          <div className="hidden items-center gap-3 lg:flex">
            <label className="sr-only" htmlFor="header-currency-select">
              Currency
            </label>
            <select
              id="header-currency-select"
              value={currency}
              onChange={handleCurrencyChange}
              className="h-9 rounded-sm border border-brand-white/20 bg-brand-navy px-2.5 text-xs font-medium text-brand-white transition-colors hover:border-brand-gold focus:border-brand-gold focus:outline-none"
            >
              {SUPPORTED_CURRENCIES.map((code) => (
                <option key={code} value={code} className="bg-brand-navy">
                  {CURRENCY_META[code].code} ({CURRENCY_META[code].symbol})
                </option>
              ))}
            </select>

            <Link
              href={switchLocaleHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-brand-white/20 px-3 text-xs font-medium text-brand-white transition-colors hover:border-brand-gold hover:text-brand-gold"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{alternateLocale === "ar" ? "العربية" : "EN"}</span>
            </Link>

            <Link
              href={`/${locale}/provider/onboarding`}
              className="text-xs font-medium text-brand-white/80 transition-colors hover:text-brand-gold"
            >
              {dictionary.nav.partnerPortal}
            </Link>

            {sessionUser ? (
              <div className="flex items-center gap-2">
                <Link href={`/${locale}/account/trips`}>
                  <Button variant="gold" size="sm">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="max-w-[120px] truncate">{displayName}</span>
                  </Button>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  aria-label={isArabic ? "تسجيل الخروج" : "Sign out"}
                  title={isArabic ? "تسجيل الخروج" : "Sign out"}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-brand-white/20 text-brand-white/85 transition-colors hover:border-brand-gold hover:text-brand-gold"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link href={`/${locale}/login`}>
                <Button variant="gold" size="sm">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  {dictionary.nav.signIn}
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-brand-white/20 text-brand-white transition-colors hover:border-brand-gold hover:text-brand-gold lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-brand-white/10 bg-brand-navy lg:hidden">
          <div className="editorial-container space-y-5 py-6">
            <nav aria-label="Mobile" className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium text-brand-white/90 transition-colors hover:text-brand-gold"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={`/${locale}/account/trips`}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-sm font-medium text-brand-white/90 transition-colors hover:text-brand-gold"
              >
                {dictionary.nav.myTrips}
              </Link>
              <Link
                href={`/${locale}/provider/onboarding`}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-sm font-medium text-brand-gold"
              >
                {dictionary.nav.partnerPortal}
              </Link>
            </nav>

            <div className="flex flex-wrap items-center gap-3 border-t border-brand-white/10 pt-4">
              <select
                aria-label="Currency"
                value={currency}
                onChange={handleCurrencyChange}
                className="h-9 rounded-sm border border-brand-white/20 bg-brand-navy px-2.5 text-xs font-medium text-brand-white"
              >
                {SUPPORTED_CURRENCIES.map((code) => (
                  <option key={code} value={code} className="bg-brand-navy">
                    {CURRENCY_META[code].code} ({CURRENCY_META[code].symbol})
                  </option>
                ))}
              </select>

              <Link
                href={switchLocaleHref}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-brand-white/20 px-3 text-xs font-medium text-brand-white"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{alternateLocale === "ar" ? "العربية" : "English"}</span>
              </Link>

              {sessionUser ? (
                <div className="ms-auto flex items-center gap-2">
                  <Link
                    href={`/${locale}/account/trips`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button variant="gold" size="sm">
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                      {displayName}
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleSignOut()}
                    className="border-brand-white/20 bg-transparent text-brand-white"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ) : (
                <Link
                  href={`/${locale}/login`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="ms-auto"
                >
                  <Button variant="gold" size="sm">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    {dictionary.nav.signIn}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}