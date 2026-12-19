import type { CurrencyCode } from "@/lib/currency/config";

export type UserRole =
  | "traveler"
  | "provider_owner"
  | "provider_staff"
  | "support_agent"
  | "finance_admin"
  | "super_admin";

export type ProviderType =
  | "hotel"
  | "car_rental"
  | "tour_operator"
  | "travel_agency"
  | "flight_api";

export type ProviderVerificationStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "suspended";

export type ServiceCategory =
  | "hotel"
  | "flight"
  | "car"
  | "tour"
  | "package";

export type ConfirmationStrategy =
  | "instant"
  | "request_provider_approval";

export type BookingStatus =
  | "draft"
  | "pending_availability"
  | "pending_provider_confirmation"
  | "awaiting_payment"
  | "payment_processing"
  | "confirmed"
  | "rejected"
  | "cancellation_requested"
  | "cancelled"
  | "refund_pending"
  | "partially_refunded"
  | "refunded"
  | "expired"
  | "failed";

export type PaymentStatus =
  | "unpaid"
  | "requires_action"
  | "processing"
  | "succeeded"
  | "failed"
  | "partially_refunded"
  | "refunded";

export type CommissionRuleScope =
  | "provider_agreement"
  | "service_category"
  | "booking_value_tier"
  | "platform_default";

export type CommissionType = "percentage" | "fixed";

export interface FinancialSnapshot {
  grossAmount: number;
  platformCommission: number;
  paymentProcessingFee: number;
  providerNetAmount: number;
  refundAmount: number;
  currency: CurrencyCode;
  exchangeRateToUsd: number;
}

export interface PayoutStatus {
  status: "pending" | "approved" | "processing" | "paid" | "rejected";
}

export interface MoneyAmount {
  amount: number;
  currency: CurrencyCode;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface TripBuilderItem {
  id: string;
  category: ServiceCategory;
  serviceId: string;
  providerId: string;
  title: LocalizedText;
  startDate: string;
  endDate?: string;
  estimatedPrice: MoneyAmount;
  isDemoData: boolean;
}