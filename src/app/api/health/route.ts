import { NextResponse } from "next/server";

export async function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const paymentProvider = process.env.PAYMENT_PROVIDER ?? "demo";
  const flightProvider = process.env.FLIGHT_PROVIDER ?? "demo";

  return NextResponse.json(
    {
      status: "ok",
      service: "meridia-marketplace",
      timestamp: new Date().toISOString(),
      environment: process.env.NEXT_PUBLIC_APP_ENV ?? "development",
      integrations: {
        supabaseConfigured,
        paymentProvider,
        flightProvider,
      },
    },
    { status: 200 }
  );
}