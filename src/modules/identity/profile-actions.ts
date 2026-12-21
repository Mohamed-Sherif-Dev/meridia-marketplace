"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const UpdateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  phone: z.string().trim().max(30).optional(),
  preferredLocale: z.enum(["ar", "en"]),
  preferredCurrency: z.enum(["USD", "EUR", "GBP", "AED", "SAR", "EGP"]),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

export async function updateMyProfileAction(rawInput: UpdateProfileInput): Promise<{
  ok: boolean;
  error?: string;
}> {
  const parsed = UpdateProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid profile data.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone ? parsed.data.phone : null,
      preferred_locale: parsed.data.preferredLocale,
      preferred_currency: parsed.data.preferredCurrency,
    })
    .eq("id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/ar/account");
  revalidatePath("/en/account");
  revalidatePath("/ar/account/trips");
  revalidatePath("/en/account/trips");

  return { ok: true };
}