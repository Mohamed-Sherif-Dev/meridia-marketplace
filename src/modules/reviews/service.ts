import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreateReviewSchema } from "@/lib/validation/schemas";
import type { ServiceCategory } from "@/types/domain.types";

export interface ReviewItem {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  providerResponse: string | null;
  isDemoReview: boolean;
  createdAt: string;
}

export async function getApprovedReviewsForService(
  serviceCategory: ServiceCategory,
  referenceServiceId: string
): Promise<ReviewItem[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, title, comment, provider_response, is_demo_review, created_at"
    )
    .eq("service_category", serviceCategory)
    .eq("reference_service_id", referenceServiceId)
    .eq("moderation_status", "approved")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    rating: row.rating,
    title: row.title,
    comment: row.comment,
    providerResponse: row.provider_response,
    isDemoReview: row.is_demo_review,
    createdAt: row.created_at,
  }));
}

export async function submitVerifiedReview(rawInput: unknown): Promise<{
  ok: boolean;
  error?: string;
}> {
  const parsed = CreateReviewSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid review input.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required." };
  }

  const input = parsed.data;

  // Verify user owns a confirmed booking containing this service
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, user_id, status")
    .eq("id", input.bookingId)
    .eq("user_id", user.id)
    .eq("status", "confirmed")
    .maybeSingle();

  if (!booking) {
    return {
      ok: false,
      error: "Only confirmed bookings owned by you are eligible for review.",
    };
  }

  const { data: item } = await supabase
    .from("booking_items")
    .select("provider_id")
    .eq("booking_id", booking.id)
    .eq("reference_service_id", input.referenceServiceId)
    .maybeSingle();

  if (!item) {
    return {
      ok: false,
      error: "This service does not belong to the specified booking.",
    };
  }

  const { error: insertError } = await supabase.from("reviews").insert({
    booking_id: input.bookingId,
    user_id: user.id,
    provider_id: item.provider_id,
    service_category: input.serviceCategory,
    reference_service_id: input.referenceServiceId,
    rating: input.rating,
    title: input.title ?? null,
    comment: input.comment,
    moderation_status: "pending",
    is_demo_review: false,
  });

  if (insertError) {
    return { ok: false, error: "Failed to submit review." };
  }

  return { ok: true };
}