import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProviderApplicationSchema } from "@/lib/validation/schemas";
import type {
  ProviderType,
  ProviderVerificationStatus,
} from "@/types/domain.types";

export interface ProviderSummary {
  id: string;
  slug: string;
  legalName: string;
  displayNameEn: string;
  displayNameAr: string;
  providerType: ProviderType;
  verificationStatus: ProviderVerificationStatus;
  countryCode: string;
  isActive: boolean;
}

export async function getMyProviders(): Promise<ProviderSummary[]> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("providers")
    .select(
      "id, slug, legal_name, display_name_en, display_name_ar, provider_type, verification_status, country_code, is_active"
    )
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    legalName: row.legal_name,
    displayNameEn: row.display_name_en,
    displayNameAr: row.display_name_ar,
    providerType: row.provider_type as ProviderType,
    verificationStatus: row.verification_status as ProviderVerificationStatus,
    countryCode: row.country_code,
    isActive: row.is_active,
  }));
}

export async function createProviderApplication(rawInput: unknown): Promise<{
  ok: boolean;
  providerId?: string;
  error?: string;
}> {
  const parsed = ProviderApplicationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid provider application.",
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
  const slugBase = input.displayNameEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const slug = `${slugBase}-${Date.now().toString(36)}`;

  const { data, error } = await supabase
    .from("providers")
    .insert({
      owner_user_id: user.id,
      slug,
      legal_name: input.legalName,
      display_name_en: input.displayNameEn,
      display_name_ar: input.displayNameAr,
      provider_type: input.providerType,
      business_email: input.businessEmail,
      business_phone: input.businessPhone ?? null,
      country_code: input.countryCode,
      city: input.city,
      tax_registration_number: input.taxRegistrationNumber ?? null,
      agreement_accepted_at: new Date().toISOString(),
      verification_status: "draft",
      is_active: false,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: "Failed to submit provider application." };
  }

  return { ok: true, providerId: data.id };
}