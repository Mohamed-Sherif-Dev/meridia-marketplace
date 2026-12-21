"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CurrencyCode } from "@/lib/currency/config";
import type { ServiceCategory } from "@/types/domain.types";

const SaveTripDraftSchema = z.object({
  title: z.string().trim().min(2).max(120),
  destinationSlug: z.string().trim().min(1).max(80),
  nights: z.number().int().min(1).max(30),
  travelers: z.number().int().min(1).max(12),
  items: z
    .array(
      z.object({
        serviceCategory: z.enum(["hotel", "flight", "car", "tour", "transfer", "package"]),
        title: z.string().trim().min(2).max(160),
        estimatedAmount: z.number().min(0),
        currencyCode: z.enum(["USD", "EUR", "GBP", "AED", "SAR", "EGP"]),
        isDemoData: z.boolean().default(true),
      })
    )
    .min(1),
});

export type SaveTripDraftInput = z.infer<typeof SaveTripDraftSchema>;

export interface UserTripItemRecord {
  id: string;
  serviceCategory: ServiceCategory | "transfer";
  title: string;
  estimatedAmount: number;
  currencyCode: CurrencyCode;
  isBooked: boolean;
  isDemoData: boolean;
}

export interface UserTripRecord {
  id: string;
  title: string;
  status: string;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  items: UserTripItemRecord[];
  estimatedTotalUsd: number;
}

async function ensureUserProfileExists(
  userId: string,
  email: string | undefined,
  fullName: string | null
): Promise<void> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY ||
    !email
  ) {
    return;
  }

  const admin = createSupabaseAdminClient();
  await admin.from("profiles").upsert(
    {
      id: userId,
      email,
      full_name: fullName ?? "",
    },
    { onConflict: "id", ignoreDuplicates: true }
  );
}

export async function saveTripDraftAction(rawInput: SaveTripDraftInput): Promise<{
  ok: boolean;
  tripId?: string;
  error?: string;
  requiresAuth?: boolean;
}> {
  const parsed = SaveTripDraftSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid trip draft data.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      requiresAuth: true,
      error: "Please sign in to save this itinerary to My Trips.",
    };
  }

  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  await ensureUserProfileExists(user.id, user.email, metaName);

  const input = parsed.data;

  const { data: destination } = await supabase
    .from("destinations")
    .select("id")
    .eq("slug", input.destinationSlug)
    .maybeSingle();

  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .insert({
      user_id: user.id,
      destination_id: destination?.id ?? null,
      title: input.title,
      status: "planning",
      notes: `${input.nights} nights · ${input.travelers} travelers`,
    })
    .select("id")
    .single();

  if (tripError || !trip) {
    return {
      ok: false,
      error: tripError?.message ?? "Failed to save trip draft.",
    };
  }

  const itemRows = input.items.map((item, idx) => ({
    trip_id: trip.id,
    service_category: item.serviceCategory,
    title: item.title,
    estimated_amount: item.estimatedAmount,
    currency_code: item.currencyCode,
    is_booked: false,
    is_demo_data: item.isDemoData,
    sort_order: idx + 1,
  }));

  const { error: itemsError } = await supabase
    .from("trip_items")
    .insert(itemRows);

  if (itemsError) {
    return { ok: false, error: itemsError.message };
  }

  revalidatePath("/ar/account/trips");
  revalidatePath("/en/account/trips");

  return { ok: true, tripId: trip.id };
}

export async function getMySavedTrips(): Promise<UserTripRecord[]> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("trips")
    .select(
      "id, title, status, start_date, end_date, created_at, trip_items(id, service_category, title, estimated_amount, currency_code, is_booked, is_demo_data, sort_order)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => {
    const rawItems = Array.isArray(row.trip_items) ? row.trip_items : [];
    const items: UserTripItemRecord[] = rawItems.map((item) => ({
      id: String(item.id),
      serviceCategory: item.service_category as ServiceCategory | "transfer",
      title: String(item.title),
      estimatedAmount: Number(item.estimated_amount ?? 0),
      currencyCode: (item.currency_code ?? "USD") as CurrencyCode,
      isBooked: Boolean(item.is_booked),
      isDemoData: Boolean(item.is_demo_data),
    }));

    const estimatedTotalUsd = items.reduce(
      (sum, item) => sum + item.estimatedAmount,
      0
    );

    return {
      id: String(row.id),
      title: String(row.title),
      status: String(row.status),
      startDate: row.start_date ? String(row.start_date) : null,
      endDate: row.end_date ? String(row.end_date) : null,
      createdAt: String(row.created_at),
      items,
      estimatedTotalUsd,
    };
  });
}