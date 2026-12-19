import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const WebhookPayloadSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  gateway: z.enum(["demo", "stripe", "other"]).default("demo"),
  data: z.object({
    externalPaymentId: z.string().min(1),
    bookingId: z.string().uuid().optional(),
    status: z.enum([
      "unpaid",
      "requires_action",
      "processing",
      "succeeded",
      "failed",
      "partially_refunded",
      "refunded",
    ]),
  }),
});

export async function POST(request: Request) {
  const gatewayCode = request.headers.get("x-payment-gateway") ?? "demo";
  const signatureHeader =
    request.headers.get("stripe-signature") ??
    request.headers.get("x-webhook-signature");

  if (!signatureHeader) {
    return NextResponse.json(
      { error: "Missing webhook signature header." },
      { status: 400 }
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { error: "Unable to read request body." },
      { status: 400 }
    );
  }

  // Live Stripe verification must be wired via Stripe SDK using STRIPE_WEBHOOK_SECRET.
  // Never treat unverified production payloads as trusted payment confirmations.
  if (gatewayCode === "stripe" && !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured on the server." },
      { status: 503 }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const validation = WebhookPayloadSchema.safeParse(parsedJson);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Invalid webhook payload structure." },
      { status: 422 }
    );
  }

  const event = validation.data;

  // Fail safely if Supabase admin credentials are not configured yet.
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return NextResponse.json(
      {
        status: "received_unpersisted",
        message:
          "Supabase admin credentials are not configured yet; webhook event was validated but not persisted.",
        externalEventId: event.id,
      },
      { status: 202 }
    );
  }

  const supabase = createSupabaseAdminClient();

  // Idempotency check: ignore already-recorded events
  const { data: existingEvent } = await supabase
    .from("payment_webhook_events")
    .select("id, processing_status")
    .eq("gateway_code", event.gateway)
    .eq("external_event_id", event.id)
    .maybeSingle();

  if (existingEvent) {
    return NextResponse.json(
      {
        status: "duplicate_ignored",
        externalEventId: event.id,
      },
      { status: 200 }
    );
  }

  const { error: insertError } = await supabase
    .from("payment_webhook_events")
    .insert({
      gateway_code: event.gateway,
      external_event_id: event.id,
      event_type: event.type,
      signature_verified: event.gateway === "demo",
      processing_status: "received",
      payload: event,
    });

  if (insertError) {
    return NextResponse.json(
      { error: "Failed to persist webhook event." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      status: "accepted",
      externalEventId: event.id,
    },
    { status: 200 }
  );
}