"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Calendar,
  Car,
  Compass,
  MapPin,
  Plane,
  Search,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type SearchTab = "hotels" | "flights" | "cars" | "experiences";

interface HeroSearchProps {
  locale: Locale;
  dictionary: Dictionary;
}

export function HeroSearch({ locale, dictionary }: HeroSearchProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SearchTab>("hotels");
  const [destination, setDestination] = useState("");
  const [origin, setOrigin] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [category, setCategory] = useState("private");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tabs: Array<{
    id: SearchTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "hotels",
      label: dictionary.search.tabs.hotels,
      icon: <Building2 className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "flights",
      label: dictionary.search.tabs.flights,
      icon: <Plane className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "cars",
      label: dictionary.search.tabs.cars,
      icon: <Car className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "experiences",
      label: dictionary.search.tabs.experiences,
      icon: <Compass className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!destination.trim()) {
      setErrorMessage(
        locale === "ar"
          ? "يرجى إدخال الوجهة للمتابعة."
          : "Please enter a destination to continue."
      );
      return;
    }

    if (checkIn && checkOut && checkOut < checkIn) {
      setErrorMessage(
        locale === "ar"
          ? "تاريخ المغادرة يجب أن يكون بعد تاريخ الوصول."
          : "Return or check-out date must be after the start date."
      );
      return;
    }

    setIsSubmitting(true);

    const params = new URLSearchParams();
    params.set("destination", destination.trim());
    if (checkIn) params.set("from", checkIn);
    if (checkOut) params.set("to", checkOut);

    if (activeTab === "flights") {
      if (origin.trim()) params.set("origin", origin.trim());
      params.set("passengers", guests);
    } else if (activeTab === "hotels") {
      params.set("guests", guests);
    } else if (activeTab === "experiences") {
      params.set("category", category);
      params.set("participants", guests);
    }

    router.push(`/${locale}/${activeTab}?${params.toString()}`);
  }

  return (
    <div className="w-full rounded-xl border border-border-subtle bg-brand-white p-4 shadow-elevated sm:p-6">
      {/* Service Tabs */}
      <div
        role="tablist"
        aria-label="Search service categories"
        className="mb-5 flex flex-wrap gap-2 border-b border-border-subtle pb-4"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActiveTab(tab.id);
                setErrorMessage(null);
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-150 sm:text-sm",
                isSelected
                  ? "bg-brand-navy text-brand-white"
                  : "bg-brand-ivory text-brand-ink hover:bg-surface-subtle"
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {activeTab === "flights" ? (
            <Input
              label={dictionary.search.origin}
              placeholder="CAI, DXB, LHR..."
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              startIcon={<Plane className="h-4 w-4" aria-hidden="true" />}
            />
          ) : null}

          <div className={cn(activeTab === "flights" ? "" : "lg:col-span-2")}>
            <Input
              label={
                activeTab === "cars"
                  ? dictionary.search.pickupLocation
                  : dictionary.search.destinationLabel
              }
              placeholder={dictionary.search.destinationPlaceholder}
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              startIcon={<MapPin className="h-4 w-4" aria-hidden="true" />}
              required
            />
          </div>

          <Input
            label={dictionary.search.checkIn}
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            startIcon={<Calendar className="h-4 w-4" aria-hidden="true" />}
          />

          <Input
            label={dictionary.search.checkOut}
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            startIcon={<Calendar className="h-4 w-4" aria-hidden="true" />}
          />

          {activeTab === "experiences" ? (
            <div className="w-full space-y-1.5">
              <label
                htmlFor="hero-experience-category"
                className="block text-xs font-semibold uppercase tracking-wider text-brand-navy"
              >
                {dictionary.search.activityCategory}
              </label>
              <select
                id="hero-experience-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-md border border-border-subtle bg-brand-white px-3.5 text-sm text-brand-ink transition-colors hover:border-border-strong focus:border-brand-navy focus:outline-none"
              >
                <option value="private">
                  {locale === "ar" ? "جولات خاصة" : "Private Tours"}
                </option>
                <option value="desert">
                  {locale === "ar" ? "سفاري صحراوي" : "Desert Safari"}
                </option>
                <option value="yacht">
                  {locale === "ar" ? "رحلات بحرية ويخوت" : "Yacht Experiences"}
                </option>
                <option value="cultural">
                  {locale === "ar" ? "تجارب ثقافية" : "Cultural Experiences"}
                </option>
              </select>
            </div>
          ) : activeTab !== "cars" ? (
            <Input
              label={dictionary.search.guests}
              type="number"
              min={1}
              max={12}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              startIcon={<Users className="h-4 w-4" aria-hidden="true" />}
            />
          ) : null}
        </div>

        <div className="flex flex-col items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <div className="min-h-5">
            {errorMessage ? (
              <p role="alert" className="text-xs font-medium text-status-danger">
                {errorMessage}
              </p>
            ) : (
              <p className="text-xs text-brand-muted">
                {dictionary.hero.demoNotice}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full sm:w-auto"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            {dictionary.search.searchButton}
          </Button>
        </div>
      </form>
    </div>
  );
}