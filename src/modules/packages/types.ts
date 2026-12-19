import type { CurrencyCode } from "@/lib/currency/config";
import type { LocalizedText } from "@/types/domain.types";

export type PackageComponentCategory =
  | "hotel"
  | "flight"
  | "car"
  | "tour"
  | "transfer";

export interface TravelPackageItem {
  id: string;
  packageId: string;
  serviceCategory: PackageComponentCategory;
  dayNumber: number;
  providerId: string | null;
  referenceServiceId: string | null;
  title: LocalizedText;
  notes: string | null;
  sortOrder: number;
}

export interface TravelPackageSummary {
  id: string;
  destinationId: string | null;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  durationDays: number;
  startingPrice: number;
  currency: CurrencyCode;
  coverImageUrl: string | null;
  items: TravelPackageItem[];
  isPublished: boolean;
  isDemoData: boolean;
}