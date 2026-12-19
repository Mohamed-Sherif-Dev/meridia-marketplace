import type { CurrencyCode } from "@/lib/currency/config";
import type { LocalizedText } from "@/types/domain.types";

export type TourCategory =
  | "city_tour"
  | "private_tour"
  | "desert_safari"
  | "boat_trip"
  | "yacht"
  | "adventure"
  | "cultural"
  | "family"
  | "historical"
  | "food"
  | "premium";

export interface TourScheduleSlot {
  id: string;
  tourId: string;
  departureAt: string;
  capacity: number;
  availableSeats: number;
  priceOverride: number | null;
  isCancelled: boolean;
}

export interface TourSummary {
  id: string;
  providerId: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  category: TourCategory;
  durationMinutes: number;
  meetingPoint: string | null;
  maxParticipants: number;
  pricePerPerson: number;
  currency: CurrencyCode;
  includedServices: string[];
  excludedServices: string[];
  isPublished: boolean;
  isDemoData: boolean;
}