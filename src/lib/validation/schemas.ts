import { z } from "zod";

export const LocaleSchema = z.enum(["ar", "en"]);

export const CurrencyCodeSchema = z.enum([
  "USD",
  "EUR",
  "GBP",
  "AED",
  "SAR",
  "EGP",
]);

export const ServiceCategorySchema = z.enum([
  "hotel",
  "flight",
  "car",
  "tour",
  "package",
]);

// -------------------------
// Authentication
// -------------------------
export const SignInSchema = z.object({
  email: z.string().trim().email("Invalid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const SignUpSchema = SignInSchema.extend({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  preferredLocale: LocaleSchema.default("ar"),
});

// -------------------------
// Search
// -------------------------
export const HotelSearchSchema = z.object({
  destination: z.string().trim().min(1).max(120),
  from: z.string().optional(),
  to: z.string().optional(),
  guests: z.coerce.number().int().min(1).max(12).default(2),
});

// -------------------------
// Provider Onboarding
// -------------------------
export const ProviderApplicationSchema = z.object({
  legalName: z.string().trim().min(2).max(160),
  displayNameEn: z.string().trim().min(2).max(120),
  displayNameAr: z.string().trim().min(2).max(120),
  providerType: z.enum([
    "hotel",
    "car_rental",
    "tour_operator",
    "travel_agency",
    "flight_api",
  ]),
  businessEmail: z.string().trim().email(),
  businessPhone: z.string().trim().min(6).max(30).optional(),
  countryCode: z.string().trim().length(2).toUpperCase(),
  city: z.string().trim().min(2).max(80),
  taxRegistrationNumber: z.string().trim().max(64).optional(),
  agreementAccepted: z.literal(true, {
    message: "You must accept the provider agreement.",
  }),
});

// -------------------------
// Bookings (No client-supplied prices or statuses trusted)
// -------------------------
export const CreateBookingRequestSchema = z.object({
  serviceCategory: ServiceCategorySchema,
  referenceServiceId: z.string().uuid(),
  quantity: z.number().int().min(1).max(20).default(1),
  startDate: z.string().min(1),
  endDate: z.string().optional(),
  currency: CurrencyCodeSchema.default("USD"),
  idempotencyKey: z.string().min(8).max(128),
  notes: z.string().max(500).optional(),
});

// -------------------------
// Reviews
// -------------------------
export const CreateReviewSchema = z.object({
  bookingId: z.string().uuid(),
  referenceServiceId: z.string().uuid(),
  serviceCategory: ServiceCategorySchema,
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters.")
    .max(1500),
});

// -------------------------
// Support Tickets
// -------------------------
export const CreateSupportTicketSchema = z.object({
  category: z.enum([
    "booking",
    "payment",
    "refund",
    "provider_issue",
    "account",
    "general",
  ]),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  bookingId: z.string().uuid().optional(),
  subject: z.string().trim().min(5).max(160),
  message: z.string().trim().min(10).max(2000),
});