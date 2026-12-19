import React from "react";
import Link from "next/link";
import { MeridiaLogo } from "@/components/brand/MeridiaLoago";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SiteFooterProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function SiteFooter({ locale, dictionary }: SiteFooterProps) {
  return (
    <footer className="border-t border-brand-gold/25 bg-brand-navy text-brand-white">
      <div className="editorial-container py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-5">
            <MeridiaLogo
              variant="horizontal"
              theme="dark"
              size="md"
              showTagline
            />
            <p className="max-w-xs text-sm leading-relaxed text-brand-white/70">
              {dictionary.footer.description}
            </p>
          </div>

          {/* Explore Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {dictionary.footer.exploreTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-brand-white/80">
              <li>
                <Link
                  href={`/${locale}/destinations`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.nav.destinations}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/hotels`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.nav.hotels}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/flights`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.nav.flights}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/cars`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.nav.cars}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/experiences`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.nav.experiences}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/packages`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.nav.packages}
                </Link>
              </li>
            </ul>
          </div>

          {/* Partners Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {dictionary.footer.partnersTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-brand-white/80">
              <li>
                <Link
                  href={`/${locale}/provider/onboarding`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.footer.becomePartner}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/provider/dashboard`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.footer.providerLogin}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/concierge`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.footer.concierge}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/trip-builder`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.nav.tripBuilder}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
              {dictionary.footer.legalTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-brand-white/80">
              <li>
                <Link
                  href={`/${locale}/terms`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.footer.terms}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/privacy`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.footer.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/cancellation-policies`}
                  className="transition-colors hover:text-brand-gold"
                >
                  {dictionary.footer.cancellation}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-brand-white/10 pt-8 text-xs text-brand-white/60 sm:flex-row">
          <p>{dictionary.footer.copyright}</p>
          <p>{dictionary.hero.demoNotice}</p>
        </div>
      </div>
    </footer>
  );
}